@@ code 1

:::comprendre La configuration de réception, de haut en bas
| Élément | Rôle |
|---|---|
| `module(load="imtcp")` | charge la fonction « recevoir en TCP » (*input module, TCP*) |
| `$AllowedSender TCP, …` | la liste des adresses acceptées ; les autres sont ignorées |
| `template(… %HOSTNAME …)` | fabrique le nom du fichier avec le nom de la machine qui envoie |
| `secpath-replace` | remplace les `/` : une machine qui s'appellerait `../../etc` ne pourrait pas écrire ailleurs |
| `ruleset(name=…)` | un circuit à part, réservé aux messages venus du réseau |
| `prifilt("auth,authpriv.*")` | « si le message parle d'authentification » |
| `stop` | fin du circuit : le message ne continue pas dans les journaux locaux |
| `input(… port="514" ruleset=…)` | ouvre le port et branche les messages reçus sur ce circuit |

`rsyslogd -N1` relit la configuration **sans l'appliquer**. Prenez l'habitude : vérifier, puis redémarrer (`nginx -t`, `sshd -t`, `nagios4 -v`, même idée).
:::

:::ecran sup-lnx-01 | lab 9
$ sudo rsyslogd -N1
rsyslogd: version 8.2504.0, config validation run (level 1), master config /etc/rsyslog.conf
rsyslogd: End of config validation run. Bye.   <<1>>
$ sudo ss -tlnp | grep ':514'
LISTEN 0      25           0.0.0.0:514        0.0.0.0:*    users:(("rsyslogd",pid=20438,fd=7))
---
1. Aucune ligne `error` entre les deux : la configuration est valide.
:::

@@ code 4

:::ecran sup-lnx-01 | lab 9
$ sudo ls -l /var/log/hexalog/
drwxr-x--- 2 root adm 4096 22 déc.  21:36 srv-lnx-01   <<1>>
$ sudo tail -n 3 /var/log/hexalog/srv-lnx-01/auth.log
2026-12-22T21:36:53+01:00 srv-lnx-01 sudo: pam_unix(sudo:session): session closed for user root
2026-12-22T21:36:53+01:00 srv-lnx-01 sysadmin: TP7 : test d'envoi depuis srv-lnx-01   <<2>>
---
1. Le dossier a été créé tout seul, au premier message reçu.
2. Quatre informations : quand (avec le fuseau), quelle machine, quel programme, quoi. Ce sont les quatre colonnes d'une chronologie d'incident.
:::

@@ fin b.3

:::exemple Une chronologie bien présentée
| Heure | Machine | Ligne du journal (extrait) | Ce que cela veut dire |
|---|---|---|---|
| 14:02:11 | sup-lnx-01 | `Accepted publickey for sysadmin from 10.20.3.1 … SHA256:qcQf…` | connexion au point d'entrée, avec la clé `id_bloc2` |
| 14:02:12 | srv-lnx-01 | `Accepted publickey for sysadmin from 10.20.3.40 … SHA256:qcQf…` | rebond vers l'intranet, **même empreinte** : même personne |
| 14:02:30 | srv-lnx-01 | `sysadmin : … COMMAND=list` | elle a affiché ses droits `sudo` |
| 14:02:41 | srv-lnx-01 | `session closed for user sysadmin` | déconnexion |

La troisième colonne est une **preuve**, la quatrième est votre **interprétation**. Ne les mélangez jamais dans une même phrase.
:::

@@ code 8

:::ecran sup-lnx-01 | lab 9 (avant le durcissement SSH, chez vous : « publickey » seul)
intrus1@10.20.9.20: Permission denied (publickey,password).
intrus2@10.20.9.20: Permission denied (publickey,password).
…
intrus6@10.20.9.20: Permission denied (publickey,password).
---
:::

:::comprendre La clé log[], paramètre par paramètre
`log[/var/log/auth.log,"Invalid user|Failed password|authenticating user",,,skip]`

| Position | Valeur | Sens |
|---|---|---|
| 1 | `/var/log/auth.log` | le fichier à lire |
| 2 | `"Invalid user\|…"` | une expression régulière : `\|` veut dire « ou » |
| 3 | vide | encodage du fichier (par défaut) |
| 4 | vide | nombre maximal de lignes par seconde (par défaut) |
| 5 | `skip` | ignorer ce qui était déjà dans le fichier avant la création de l'élément |

Deux virgules qui se suivent = un paramètre laissé vide. En oublier une décale tout : `skip` deviendrait un encodage.

`count(…,5m)>=5` compte les lignes reçues dans les 5 dernières minutes. Une personne qui se trompe deux fois n'alerte pas ; un programme qui essaie des noms, oui.
:::

@@ code 11

:::ecran srv-lnx-01 | lab 9
$ apt-config dump | grep -A2 'Origins-Pattern'
Unattended-Upgrade::Origins-Pattern "";
Unattended-Upgrade::Origins-Pattern:: "origin=Debian,codename=${distro_codename}-security,label=Debian-Security";   <<1>>
Unattended-Upgrade::Automatic-Reboot "false";
$ sudo LC_ALL=C unattended-upgrade --dry-run --debug 2>&1 | grep -E 'Allowed origins|…'
Allowed origins are: origin=Debian,codename=trixie-security,label=Debian-Security
No packages found that can be upgraded unattended and no pending auto-removals   <<2>>
---
1. **Une seule** ligne : la liste de Debian a bien été vidée avant d'écrire la vôtre.
2. Rien à installer aujourd'hui. `--dry-run` simule : aucune mise à jour n'est faite.
:::

*Pourquoi `LC_ALL=C` ?* Votre Debian est en français, et ce programme aussi : il écrirait « Les origines permises sont ». Le filtre `grep` cherche le texte anglais. `LC_ALL=C` demande l'anglais pour cette seule commande : un réflexe utile chaque fois que vous filtrez une sortie ou que vous cherchez un message d'erreur sur Internet.

@@ code 12

:::ecran srv-lnx-01 | lab 9
hexalog.maj.attente                           [s|0]
hexalog.maj.securite                          [s|0]
hexalog.redemarrage                           [s|0]
---
:::

:::comprendre Créer sa propre mesure avec UserParameter
`UserParameter=hexalog.redemarrage,test -f /run/reboot-required && echo 1 || echo 0`

- Avant la première virgule : le **nom** de la clé, celui que vous écrirez dans Zabbix. Préfixez-le par le nom de l'entreprise, pour ne pas le confondre avec une clé standard.
- Après : la **commande** à lancer. Elle doit afficher une seule valeur, et rien d'autre.
- `test … && echo 1 || echo 0` : si le fichier existe, afficher 1, sinon 0.

Tout ce que vous savez obtenir en une commande peut donc devenir une mesure supervisée.
:::

@@ fin f.1

:::exemple Demande de changement : insuffisant, puis acceptable
| Rubrique | Insuffisant | Acceptable |
|---|---|---|
| Objet | « Mises à jour » | « Installer les 23 mises à jour non urgentes de srv-lnx-01 (Debian 13), redémarrer si besoin » |
| Impact | « Petit » | « Intranet coupé 2 à 3 min ; 6 planificateurs et 25 préparateurs concernés ; rien d'autre » |
| Plan de test | « Vérifier que ça marche » | « `sante.php` répond BASE-OK ; la liste des expéditions s'affiche ; scénario web vert pendant 5 min » |
| Retour arrière | « Restaurer » | « Si `sante.php` échoue 10 min après le redémarrage : retour au snapshot s07-avant-maj, durée 2 min. Décision : l'administrateur » |

La bonne question à se poser en la relisant : *quelqu'un d'autre pourrait-il la réaliser à ma place, et savoir s'il faut s'arrêter ?*
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Sans `stop`, où le message irait-il ensuite ? Cherchez `*.*` dans `/etc/rsyslog.conf`.
2. Où est partie la copie, et **quand** ? Puis : que pourrait faire l'attaquant avec le compte qui envoie les journaux ?
3. Regardez les droits de `/var/log/auth.log`. Et que contient d'autre ce groupe ?
4. Il n'y a pas une seule bonne réponse : ce qui compte est de relier la durée à un usage (enquêter, prouver, respecter la vie privée).
5. Relisez la seule origine autorisée. Qui surveille le reste : quel élément Zabbix, quel rendez-vous mensuel ?
6. Deux outils regardent la même machine : combien de personnes auraient été réveillées ?
7. Le changement est-il prévu, répété, risqué, approuvé d'avance ? Le tableau est dans le cours.
8. Par où passez-vous pour administrer ? Et après la partie I.2, les paquets de srv-win-01 arrivent-ils encore jusqu'à SSH ?
:::

@@ fin dépannage

:::defi Défi : trouver l'intrus dans les journaux (25 min)
Un camarade se connecte à votre sup-lnx-01 pendant votre pause, avec votre accord, et fait **trois** actions de son choix avec `sudo`. Il ne vous dit rien.

Avec les journaux centralisés uniquement, sans ouvrir de session sur srv-lnx-01, reconstituez : à quelle heure, d'où, avec quelle clé, quelles commandes, sur quelle machine.

**C'est réussi si** votre chronologie correspond à ses notes, à la seconde près, et si chaque ligne cite sa preuve. *Aide unique :* `grep -hE 'Accepted|COMMAND' /var/log/auth.log /var/log/hexalog/*/auth.log | sort`.
:::
