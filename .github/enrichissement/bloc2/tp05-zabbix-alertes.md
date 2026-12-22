@@ tete partie-a

:::info La chaîne d'alerte a quatre maillons
**Déclencheur** (il y a un problème) → **action** (que faire ?) → **utilisateur** (qui prévenir, quand, pour quelles sévérités ?) → **média** (par quel moyen ?).

Un message qui n'arrive pas, c'est toujours un de ces quatre maillons. Vérifiez-les dans l'ordre inverse, du média au déclencheur.
:::

@@ fin a.1

:::capture zbx-media.png | Type de média Email dans Zabbix : serveur SMTP 127.0.0.1, port 25 | Le type de média **Email**. L'adresse du champ *Courriel* est celle de l'**expéditeur**.
:::

@@ fin a.2

:::capture zbx-utilisateur-media.png | Onglet Média de l'utilisateur Admin | Les lettres N I A M H D sont les sévérités : *Non classé* et *Information* sont grisés, ils n'enverront rien.
:::

:::attention N'oubliez pas le second « Actualiser »
**Ajouter** ferme la petite fenêtre, mais rien n'est enregistré tant que vous n'avez pas cliqué sur **Actualiser** en bas de la page de l'utilisateur. C'est la première cause de « je ne reçois rien ».

Et pourquoi `sysadmin@sup-lnx-01.hexalog.local` plutôt que `sysadmin@localhost`, comme avec Nagios ? Zabbix vérifie la forme de l'adresse et refuse un domaine sans point.
:::

@@ code 0

:::attention Le message de Zabbix a l'air illisible ?
Zabbix code le texte de ses courriels (en *base64*) : la commande `mail` habituelle affiche une suite de lettres et de chiffres. Lisez-les avec la version de GNU, et sa commande `decode` :

`mail.mailutils`, puis `decode 3` (3 = le numéro du message), et `q` pour quitter.
:::

:::ecran sup-lnx-01 | un message de Zabbix décodé, lab 9
From: <zabbix@sup-lnx-01.hexalog.local>
Subject: Problem: MySQL: Service is down   <<1>>
…
Problem started at 21:46:38 on 2026.12.22   <<2>>
Problem name: MySQL: Service is down
Host: SRV-LNX-01 intranet
Severity: High
Operational data: Down (0)
Original problem ID: 255
---
1. L'objet doit suffire : quelle panne ? L'hôte manque ici ; vous pourriez l'ajouter dans *Types de média → Email → Modèles de messages*.
2. L'heure de **début du problème**, pas celle de l'envoi : c'est elle qui compte dans la chronologie d'un incident.
:::

@@ fin b.1

:::captures
zbx-web-etape.png | Étape Sante du scénario web : URL, chaîne requise BASE-OK, code 200 | Une étape : son nom (1), l'adresse (2), le **texte exigé** (3) et le code exigé (4). Sans le texte, on ne verrait pas une base en panne.
zbx-web-etapes.png | Liste des deux étapes du scénario | Les deux étapes sont jouées **dans l'ordre**. Si la première échoue, la seconde n'est pas essayée.
:::

@@ code 1

:::capture zbx-web-donnees.png | Dernières données du scénario web pendant une panne de MariaDB | MariaDB arrêtée. `Failed step … : 2` : c'est la **deuxième** étape qui échoue. `Response code for step "Accueil" : 200`, `Response code for step "Sante" : 500` : l'accueil ment, la page de santé dit la vérité.
:::

@@ fin c.2

:::capture zbx-declencheur.png | Déclencheur avec expression de problème et expression de récupération | Le déclencheur de charge.
1. Un nom qui dit **quoi** et **où** : `{HOST.NAME}` sera remplacé par le nom de la machine.
2. La sévérité, celle qui décide si on réveille quelqu'un.
3. Quand le problème commence.
4. À régler **avant** le champ 5, sinon celui-ci n'apparaît pas.
5. Quand le problème finit.
:::

:::comprendre L'expression en français, et l'hystérésis en chiffres
`min(/srv-lnx-01/system.cpu.load[all,avg1],3m)>1.5` se lit : « la **plus petite** valeur des 3 dernières minutes dépasse 1,5 ». Autrement dit : la charge est restée au-dessus de 1,5 **sans interruption** pendant 3 minutes. Avec `last(…)>1.5`, un pic d'une seconde suffirait.

`max(…,3m)<0.8` : « même la **plus grande** valeur est passée sous 0,8 », donc c'est vraiment calmé.

| Heure | Charge | Avec un seul seuil (1,5) | Avec hystérésis (1,5 / 0,8) |
|---|---|---|---|
| 10:00 | 1,7 | problème | problème |
| 10:05 | 1,4 | résolu | toujours en problème |
| 10:10 | 1,6 | **nouveau** problème | toujours en problème |
| 10:15 | 1,3 | résolu | toujours en problème |
| 10:20 | 0,6 | résolu | **résolu** |

Un seul seuil : quatre messages pour une seule situation. Avec l'hystérésis : deux.
:::

@@ fin d.1

:::captures
zbx-dependances.png | Onglet Dépendances du déclencheur de l'intranet | Le déclencheur de l'intranet **dépend** de trois autres : si l'un d'eux est déjà en problème, il se tait.
zbx-problemes-apres.png | Page Problèmes : un seul problème Haut, MySQL Service is down | Résultat, MariaDB arrêtée : **une** alerte *Haut*, qui désigne la cause. (La ligne *Avertissement* vient du modèle : à trier en D.2.)
:::

@@ fin partie-e

:::capture zbx-maintenance.png | Formulaire d'une période de maintenance | Deux réglages à ne pas confondre : **Actif depuis / jusqu'à** est la fenêtre générale ; **Périodes** dit quand la maintenance a vraiment lieu à l'intérieur. Sans période, rien ne se passe.
:::

@@ fin partie-g

:::capture zbx-tableau.png | Tableau de bord Hexalog - astreinte pendant une panne | Le tableau de bord pendant une panne de MariaDB. Test utile : quelqu'un qui n'a pas suivi le cours comprend-il **en cinq secondes** qu'il y a un problème, et où ?
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Combien de serveurs utilisent ce modèle ? Et que se passe-t-il quand Zabbix le met à jour ?
2. Qui fabrique la page d'accueil, et que fait-elle quand la base ne répond pas ? Relisez le commentaire dans `index.php`.
3. Remplacez `min` et `max` par leur définition, puis comptez les minutes sur le graphique.
4. Suivez les quatre maillons de la chaîne. Puis cherchez « étapes » et « escalade » dans le cours.
5. Reprenez vos deux relevés, TP 3 partie E et TP 5 partie A.4 : des minutes et des nombres, pas des adjectifs.
:::

@@ fin dépannage

:::defi Défi : une alerte utile, de bout en bout (30 min)
Le responsable demande : « Je veux être prévenu si l'intranet devient lent aux heures de travail, mais pas pour un ralentissement de quelques secondes, et pas la nuit. »

Sans la fiche, réalisez-le : l'élément existe déjà, à vous de choisir la fonction, la durée, les deux seuils, la sévérité, et le moyen de ne rien envoyer la nuit.

**C'est réussi si :**

- vous provoquez la lenteur, par exemple avec les deux calculs de la partie C.2, et l'alerte part ;
- un ralentissement de 30 secondes ne déclenche rien ;
- vous justifiez vos seuils par une mesure : quel est le temps de réponse **normal** de votre intranet ?
:::
