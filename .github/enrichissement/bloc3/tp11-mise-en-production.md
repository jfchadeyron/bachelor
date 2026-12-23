@@ fin partie-a

:::exemple Trois lignes d'un plan minuté
| N° | Heure prévue | Étape | Machine | Commande ou action | Critère de réussite | Heure réelle |
|---|---|---|---|---|---|---|
| 1 | 20:00 | Page de maintenance | srv-lnx-01 | D.1 | `503` | 20:01 |
| 2 | 20:05 | Synchronisation finale | ctl-lnx-01 | D.2 | mêmes lignes, même empreinte, EXP-27-0300 présente | 20:09 |
| | **20:15** | **Point de décision** | | tous les critères ? | go / no go, décidé par : … | |

Trois qualités : chaque critère est **observable** (un nombre, un mot affiché), chaque étape a une **durée**, et le **point de décision** a une heure. Sans heure, on ne renonce jamais : on essaie « encore cinq minutes ».
:::

:::comprendre Pourquoi écrire les critères de no go **avant** ?
À 20 h 40, fatigué, avec un chef derrière vous, « ça marche presque » devient facilement « ça marche ». Un critère écrit à froid décide à votre place. Un bon critère de no go contient un chiffre et une heure : « empreintes différentes à 20 h 15 → retour arrière ».
:::

@@ code 8

:::attention `nginx -t` ne vérifie que les sites actifs
Vos deux nouveaux fichiers sont dans `sites-available`, sans lien dans `sites-enabled`. Un simple `sudo nginx -t` répond *successful*… **sans les avoir lus**. L'erreur n'apparaîtrait que pendant la fenêtre, au pire moment. D'où la boucle : elle fabrique, pour chaque fichier, une petite configuration qui ne contient que lui.
:::

:::ecran srv-lnx-01 | lab 9
$ ls -l /etc/nginx/sites-enabled/
lrwxrwxrwx 1 root root 35 … intranet -> /etc/nginx/sites-available/intranet   <<1>>
$ for s in maintenance intranet-cloud ; do … done
nginx: configuration file /tmp/essai-maintenance.conf test is successful
nginx: configuration file /tmp/essai-intranet-cloud.conf test is successful   <<2>>
---
1. Le site actif est toujours l'intranet local : rien n'a changé pour les utilisateurs.
2. Il vous faut **deux** fois *successful*.
:::

:::comprendre Basculer, c'est déplacer une flèche
```
sites-enabled/intranet ──▶ sites-available/intranet         (avant)
sites-enabled/intranet ──▶ sites-available/maintenance      (pendant)
sites-enabled/intranet ──▶ sites-available/intranet-cloud   (après)
```
`ln -sf` remplace le lien, puis `reload` fait relire la configuration sans couper les connexions en cours. Le retour arrière est le même geste, vers le premier fichier : c'est ce qui le rend si rapide.
:::

@@ code 9

:::ecran srv-lnx-01 | lab 9
$ sudo nginx -t && sudo systemctl reload nginx && sleep 1
nginx: configuration file /etc/nginx/nginx.conf test is successful
$ curl -s -o /dev/null -w "%{http_code}\n" http://localhost/
503   <<1>>
---
1. 503 veut dire « service indisponible **pour l'instant** » : les navigateurs et la supervision comprennent que c'est temporaire. Le `sleep 1` laisse à nginx le temps de remplacer ses anciens processus ; sans lui, la première réponse vient parfois encore de l'ancien site.
:::

@@ code 10

:::ecran ctl-lnx-01 | lab 9
$ ssh -t sysadmin@10.20.9.20 "sudo mariadb intranet -e \"$Q\""
|     15 | 7994a405b582830d63fd270bd4cc2600 |
$ $BASE -e "$Q"
|     15 | 7994a405b582830d63fd270bd4cc2600 |   <<1>>
---
1. Quinze, et non quatorze : la saisie EXP-27-0300 est arrivée. L'empreinte n'est plus celle de la répétition, et c'est normal, puisque les données ont changé. Ce qui compte, c'est qu'elle soit **la même des deux côtés**.
:::

@@ code 11

:::ecran srv-lnx-01 | lab 9
$ curl -s http://localhost/sante.php
BASE-OK expeditions=15
$ curl -s http://localhost/ | grep -o "Version.*"
Version 1.1, servie par AWS Paris, ECS.</p>   <<1>>
---
1. La seule preuve que la page vient bien du cloud. `BASE-OK` seul ne suffit pas : l'ancien site l'affichait aussi.
:::

@@ fin partie-f

:::comprendre Le point de non-retour
```
 maintenance      bascule      recette      RÉOUVERTURE      première saisie
 ─────●──────────────●────────────●──────────────●─────────────────●──────────▶
      │◀── retour arrière sans rien perdre ─────▶│                 │
                                                 │◀─ revenir = perdre
                                                 │   ou rapatrier des saisies
```
Avant la réouverture, revenir en arrière ne coûte rien. Après la première saisie dans le cloud, cette saisie n'existe **que** là-bas. C'est pour cela que l'on essaie le retour arrière **avant** de rouvrir, et que la recette se fait portes fermées.
:::

@@ fin partie-g

:::exemple Un message de fin de maintenance
> **Objet : l'intranet est de nouveau disponible**
>
> Bonjour,
> Le déménagement de l'intranet est terminé depuis 20 h 38. Vous y accédez comme avant, à la même adresse, et toutes vos expéditions sont là, y compris celles saisies aujourd'hui.
> Si une page ne s'affiche pas, actualisez-la une fois. Si le problème continue, ou si une expédition manque, appelez le support au poste 200 en donnant sa référence.
> Merci pour votre patience.

Aucun mot technique : ni AWS, ni base de données. L'utilisateur veut savoir si c'est fini, si ses données sont là, et qui appeler.
:::

:::astuce Tester une fiche d'exploitation
La seule vraie relecture, c'est de **regarder quelqu'un d'autre s'en servir sans parler**. Chaque fois que votre binôme lève les yeux vers vous, il manque une phrase à la fiche. Notez-la.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Vos `date +%T` sont faits pour cela. Quelle étape pourrait être préparée avant la fenêtre ?
2. Refaites le jeu du TP 1 : débranchez-le en pensée. Et que faudrait-il changer pour que les navigateurs aillent directement au répartiteur ?
3. Où a-t-elle pu être saisie ? À quelle heure, par rapport à la bascule ? Quelle base n'est plus consultée depuis ? Listez les journaux à croiser **avant** de conclure.
4. Combien de temps les deux environnements vivraient-ils côte à côte ? Et qui écrirait dans quelle base ?
5. Relisez vos notes : combien de fois votre binôme vous a-t-il posé une question ?
:::

@@ fin dépannage

:::defi Défi : la bascule racontée par ses journaux
Sans utiliser vos notes, reconstituez l'heure exacte de chaque étape à partir des seuls journaux : `/var/log/nginx/access.log` et `journalctl -u nginx` sur `srv-lnx-01`, les journaux de Docker sur `ctl-lnx-01`.

**C'est réussi si :**

- vous retrouvez l'heure du premier `503`, du premier `200` servi par le cloud et de l'essai de retour arrière ;
- l'écart avec votre plan minuté est inférieur à une minute, ou bien vous l'expliquez ;
- vous savez dire combien de requêtes ont reçu la page de maintenance (indice : `awk '$9 == 503'`).
:::
