@@ fin partie-a

:::comprendre Qui fait quoi parmi les fichiers de /etc/nagios4
| Fichier ou dossier | Rôle | On le modifie ? |
|---|---|---|
| `nagios.cfg` | le fichier principal : il dit quels autres fichiers lire | non |
| `conf.d/` | **votre** configuration ; tout fichier `.cfg` y est lu automatiquement | oui, c'est ici que l'on travaille |
| `objects/` | exemples et modèles fournis (`generic-host`, `generic-service`) | non, on s'appuie dessus |
| `cgi.cfg` | les droits de l'interface web | une seule ligne, partie B |
| `resource.cfg` | les secrets (`$USER1$`, `$USER9$`…), lisibles par Nagios seulement | parties G et H |

Ranger ses réglages dans ses propres fichiers permet de mettre à jour le paquet sans rien perdre.
:::

@@ code 3

:::comprendre Ce que veulent dire 401, 403 et 200
| Code | Sens | Ici |
|---|---|---|
| 401 | « Qui êtes-vous ? » : il faut s'identifier | **le résultat attendu** sans compte |
| 403 | « Je sais qui vous êtes, et c'est non » (ou accès interdit à tous) | droits du fichier ou règle Apache |
| 200 | la page est servie | ce que vous obtenez une fois connecté |

Si vous obtenez 200 sans compte, l'interface est encore ouverte à tous : la configuration n'a pas été rechargée.
:::

@@ code 5

:::comprendre Lire un objet Nagios, et l'héritage
Un objet, c'est `define TYPE { … }` avec une ligne par réglage : le nom à gauche, la valeur à droite.

- `use generic-service` : « reprends tous les réglages de ce modèle, puis applique les miens par-dessus ».
- `register 0` : « ceci est un modèle, ne le supervise pas ».
- `check_interval 2` : un contrôle toutes les 2 minutes quand tout va bien.
- `retry_interval 1` : toutes les minutes **dès qu'un problème apparaît**, pour confirmer plus vite.
- `max_check_attempts 3` : trois échecs de suite avant de prévenir.

**Délai maximal avant l'alerte** = `check_interval + (max_check_attempts − 1) × retry_interval` = 2 + 2 × 1 = **4 minutes**. Vous allez le vérifier avec un chronomètre dans la partie E.
:::

@@ code 6

:::comprendre De la ligne du service à la commande réellement lancée
Prenez `check_command  hx-http-page!/sante.php!BASE-OK`. Nagios découpe aux points d'exclamation :

| Morceau | Devient |
|---|---|
| `hx-http-page` | le nom de la commande à chercher |
| `/sante.php` | `$ARG1$` |
| `BASE-OK` | `$ARG2$` |
| l'adresse de l'hôte | `$HOSTADDRESS$` |
| `$USER1$` (dans `resource.cfg`) | `/usr/lib/nagios/plugins` |

Il lance donc : `/usr/lib/nagios/plugins/check_http -I 10.20.N.20 -u /sante.php -s BASE-OK`, exactement la commande que vous avez tapée au TP 2. **En cas de doute sur un service rouge, lancez cette commande à la main** : vous verrez la même erreur que Nagios.
:::

@@ code 9

:::ecran sup-lnx-01 | lab 9
$ grep -n "10.20" /etc/nagios4/conf.d/hexalog-*.cfg
/etc/nagios4/conf.d/hexalog-hotes.cfg:14:    address         10.20.9.10   <<1>>
/etc/nagios4/conf.d/hexalog-hotes.cfg:21:    address         10.20.9.20
/etc/nagios4/conf.d/hexalog-services.cfg:30:    check_command           hx-dns!intranet.hexalog.local!10.20.9.20
$ sudo nagios4 -v /etc/nagios4/nagios.cfg | grep -E "Checked [0-9]+ (hosts|services)|Total"
	Checked 14 services.
	Checked 3 hosts.   <<2>>
	Checked 3 hosts
Total Warnings: 0
Total Errors:   0   <<3>>
---
1. Plus aucun `N` : votre numéro est partout.
2. localhost, srv-win-01 et srv-lnx-01. Un hôte manque ? Son fichier n'est pas dans `conf.d`, ou il y a une faute dans son nom.
3. **Ne rechargez jamais Nagios si ce nombre n'est pas zéro** : il refuserait de redémarrer, et vous n'auriez plus de supervision du tout.
:::

@@ code 11

:::ecran sup-lnx-01 | lab 9
$ /usr/lib/nagios/plugins/check_nrpe -H 10.20.9.20
NRPE v4.1.3   <<1>>
$ for c in hx_disque_racine … ; do … ; done
DISK OK - free space: / 55261MiB (74.4% inode=97%);| …
  -> code 0
LOAD OK - scaled load average: 0.55, 0.41, 0.18 - total load average: 1.09, 0.81, 0.37|…
  -> code 0
PROCS OK: 3 processes with command name 'nginx' | procs=3;;1:;0;
  -> code 0
PROCS OK: 1 process with command name 'mariadbd' | procs=1;;1:;0;
  -> code 0
$ /usr/lib/nagios/plugins/check_nrpe -H 10.20.9.20 -c commande_inconnue
NRPE: Command 'commande_inconnue' not defined   <<2>>
---
1. Le dialogue passe. Sinon, inutile de continuer : réglez d'abord `allowed_hosts` ou le service.
2. L'agent n'exécute que les commandes de sa propre liste. Même quelqu'un qui se ferait passer pour Nagios ne peut rien lui faire lancer d'autre.
:::

@@ fin partie-d

:::capture nagios-tout-ok.png | Page Services de Nagios : 3 hôtes UP, 21 services OK | Ce que vous devez obtenir : trois hôtes *Up*, tous les services *OK*. *Mises a jour* peut être en WARNING ou CRITICAL chez vous. La colonne **Attempt** `1/3` : premier essai sur trois, tout va bien.
:::

@@ code 14

:::captures
nagios-soft.png | Détail d'un service CRITICAL, tentative 1/3, SOFT state | **11 secondes après** : CRITICAL, mais `1/3 (SOFT state)`. Nagios vérifie avant de crier.
nagios-hard.png | Détail d'un service CRITICAL, tentative 3/3, HARD state | **Trois échecs** : `3/3 (HARD state)`. C'est confirmé, la notification part.
:::

:::exemple Le relevé fait sur le lab 9 (nginx arrêté à 21 h 20 min 21 s)
| Service | 1er échec, SOFT 1/3 | 2e échec, SOFT 2/3 | HARD 3/3 | Délai total |
|---|---|---|---|---|
| Intranet - accueil | 21:20:22 | 21:21:22 | 21:22:22 | **2 min 01 s** |
| Intranet - sante | 21:21:03 | 21:22:03 | 21:23:03 | **2 min 42 s** |
| Processus nginx | 21:22:08 | 21:23:08 | 21:24:08 | **3 min 47 s** |

Même panne, trois délais différents : tout dépend du moment où le contrôle suivant était prévu. Le pire cas possible est 4 minutes, le meilleur 2 minutes. Vos chiffres seront différents, mais **toujours entre ces deux bornes** : vérifiez-le.
:::

:::capture nagios-eventlog.png | Event Log de Nagios avec les alertes SOFT et HARD | *Event Log* se lit **de bas en haut**. Chaque ligne donne : hôte ; service ; état ; type (SOFT ou HARD) ; numéro d'essai ; message. Les lignes `SERVICE NOTIFICATION` n'apparaissent qu'après un HARD.
:::

@@ fin f.3

:::captures
nagios-acquitter.png | Formulaire Nagios pour acquitter un problème | **Acquitter** : un commentaire (1), puis *Commit* (2). « Je m'en occupe » : les autres savent, les rappels s'arrêtent.
nagios-downtime.png | Formulaire Nagios pour planifier un arrêt | **Planifier un arrêt** : attention, les dates sont au format américain, **mois-jour-année**.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Que se passerait-il dans l'interface si srv-win-01, qui fait le DNS, tombait ?
2. Cherchez `check_interval`, `retry_interval` et `max_check_attempts` de `generic-service` dans `/etc/nagios4/objects/templates.cfg`, puis appliquez la formule.
3. Dessinez la chaîne : page d'accueil, page de santé, processus. Lequel dépend de l'autre ? Le mot-clé est « dépendance ».
4. Imaginez qu'un attaquant contrôle sup-lnx-01 et que NRPE accepte n'importe quelle commande.
5. Combien de temps faut-il pour ne plus regarder un voyant toujours rouge ?
6. L'un se fait avant, l'autre après. Lequel empêche l'alerte de partir ?
:::

@@ fin dépannage

:::defi Défi : superviser sup-lnx-01 comme les autres (30 min)
Aujourd'hui, `localhost` a ses contrôles de base, mais personne ne vérifie que **Nagios lui-même** et **Postfix** tournent. Sans la fiche :

- ajoutez deux services à `localhost` : le processus `nagios4` et le port 25 en écoute ;
- donnez-leur votre modèle `hexalog-service` ;
- vérifiez la configuration avant de recharger.

**C'est réussi si** les deux services sont OK, si l'arrêt de Postfix fait passer le bon service en CRITICAL HARD, et si vous savez répondre à la question piège : *si c'est Postfix qui est en panne, comment serez-vous prévenu ?*

*Un indice :* `check_procs -C` et `check_tcp` existent déjà ; il vous manque peut-être une seule commande.
:::
