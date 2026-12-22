@@ code 0

:::ecran sup-lnx-01 | les deux dernières commandes, lab 9
$ curl -s http://10.20.9.20/sante.php
BASE-OK expeditions=8
$ getent hosts intranet.hexalog.local
10.20.9.20      srv-lnx-01.hexalog.local intranet.hexalog.local
---
:::

@@ code 2

:::ecran sup-lnx-01 | quatre des neuf tests, lab 9
$ ./check_ping -H 10.20.9.20 -w 100,20% -c 500,60% ; echo "code $?"
PING OK - Packet loss = 0%, RTA = 0.10 ms|rta=0.097000ms;100.000000;500.000000;0.000000 pl=0%;20;60;0;   <<1>>
code 0   <<2>>
$ ./check_tcp -H 10.20.9.20 -p 3306 ; echo "code $?"
connect to address 10.20.9.20 and port 3306: Connexion refusée   <<3>>
code 2
$ ./check_http -I 10.20.9.20 -u /sante.php -s TOTO ; echo "code $?"
HTTP CRITICAL: HTTP/1.1 200 OK - string 'TOTO' not found on 'http://10.20.9.20:80/sante.php' - 178 bytes in 0,001 second response time   <<4>>
code 2
$ ./check_dns -H intranet.hexalog.local -s 10.20.9.10 -a 10.20.9.20 ; echo "code $?"
DNS OK: 0,016 seconds response time. intranet.hexalog.local returns 10.20.9.20|time=0,016113s;;;0,000000
code 0
---
1. À gauche de la barre `|`, la phrase pour l'humain. À droite, les **données de performance** pour les graphiques.
2. Le code retour. **C'est lui, et lui seul, que l'outil de supervision regarde.**
3. « Refusée » veut dire : la machine a répondu « personne n'écoute ici ». Une machine éteinte ou un pare-feu donnent un délai dépassé.
4. Le serveur répond `200 OK`, et pourtant le test échoue : la page ne contient pas le texte attendu.
:::

:::comprendre Lire une commande check_… sans la documentation
Tous les plugins partagent les mêmes options. Apprenez-les une fois :

| Option | Sens | Exemple |
|---|---|---|
| `-H` | hôte visé (*host*) | `-H 10.20.N.20` |
| `-w` | seuil d'avertissement (*warning*) | `-w 100,20%` : 100 ms **ou** 20 % de pertes |
| `-c` | seuil critique | `-c 500,60%` |
| `-p` | port (ou point de montage pour `check_disk`) | `-p 80`, `-p /` |
| `-u` | chemin de la page (*URL*) | `-u /sante.php` |
| `-s` | texte attendu (*string*) ; pour `check_dns`, le serveur interrogé | `-s BASE-OK` |

`echo "code $?"` affiche le code retour de la commande **qui vient de finir**. Une autre commande entre les deux, et vous lisez le mauvais code. Pour l'aide complète : `./check_http --help | less`.
:::

@@ code 3

:::ecran sup-lnx-01 | lab 9
$ ./check_ping -H 10.20.9.20 -w 0.1,20% -c 500,60% ; echo "code $?"
PING WARNING - Packet loss = 0%, RTA = 0.11 ms|rta=0.107000ms;0.100000;500.000000;0.000000 pl=0%;20;60;0;
code 1
$ ./check_disk -w 20% -c 10% -p / ; echo "code $?"
DISK OK - free space: / 59256MiB (79,8% inode=98%);| /=15742271488B;216442024755;243497277849;0;270552530944   <<1>>
code 0
$ ./check_procs -C apache2 -c 1: ; echo "code $?"
PROCS CRITICAL: 0 processes with command name 'apache2' | procs=0;;1:;0;   <<2>>
code 2
---
1. Les nombres après la barre se lisent toujours dans le même ordre : **valeur ; avertissement ; critique ; minimum ; maximum**. Ici en octets.
2. `1:` veut dire « au moins 1 ». Zéro processus est hors de cette plage, donc CRITIQUE.
:::

:::comprendre Les plages de seuils, avec des exemples
Un plugin alerte quand la valeur sort de la plage. On lit `début:fin`.

| Écriture | Alerte si… | Usage |
|---|---|---|
| `10` | la valeur est plus grande que 10 (ou négative) | temps de réponse, charge |
| `10:` | la valeur est plus petite que 10 | nombre de processus, espace libre |
| `10:20` | la valeur n'est pas entre 10 et 20 | température d'une salle |
| `@10:20` | la valeur **est** entre 10 et 20 (le `@` inverse) | rare |

Vérifiez que vous avez compris : que faut-il écrire pour être alerté s'il y a moins de 2 ou plus de 50 processus nginx ? (Réponse : `2:50`.)
:::

@@ code 4

:::comprendre Le script, paragraphe par paragraphe
| Lignes | Ce qu'elles font |
|---|---|
| `HOTE="$1"` | `$1` est le premier mot tapé après le nom du script : l'adresse à tester |
| `if [ -z "$HOTE" ]` … `exit 3` | `-z` : « est vide ». Sans adresse, le test est impossible : UNKNOWN, pas CRITICAL |
| `RES=$(curl … -m 5 …)` | `$( )` récupère ce qu'affiche la commande. `-m 5` : abandonner après 5 secondes, sinon la supervision reste bloquée |
| `CODE=${RES% *}` et `TEMPS=${RES#* }` | `RES` vaut `200 0.0013` : le premier garde ce qui est avant l'espace, le second ce qui est après |
| `$$` dans `/tmp/sante.$$` | le numéro du processus : deux lancements en même temps n'écrivent pas dans le même fichier |
| `PERF="temps=…s;1;5;0"` | les données de performance, dans l'ordre vu plus haut |
| `"$CODE" = "000"` | curl écrit 000 quand il n'a reçu aucune réponse |
| `grep -q BASE-OK` | `-q` : ne rien afficher, donner seulement un code retour (0 si le texte est trouvé) |
| `echo "$TEMPS >= 1" \| bc` | le shell ne sait pas comparer des nombres à virgule : on demande à `bc` |

**La règle du métier** : on commence par le cas le plus grave et on sort dès qu'on a conclu. La dernière ligne n'est atteinte que si tout va bien.
:::

@@ code 5

:::ecran sup-lnx-01 | les trois essais, lab 9
$ /usr/local/lib/nagios/check_intranet 10.20.9.20 ; echo "code $?"
OK - BASE-OK expeditions=8 en 0.001302 s | temps=0.001302s;1;5;0
code 0
$ /usr/local/lib/nagios/check_intranet ; echo "code $?"
UNKNOWN - usage : /usr/local/lib/nagios/check_intranet <adresse>
code 3
$ /usr/local/lib/nagios/check_intranet 10.20.9.99 ; echo "code $?"
CRITICAL - intranet injoignable | temps=3.048765s;1;5;0
code 2
---
:::

@@ code 7

:::ecran sup-lnx-01 | MariaDB arrêtée, lab 9
$ /usr/local/lib/nagios/check_intranet 10.20.9.20 ; echo "code $?"
CRITICAL - code HTTP 500, réponse : BASE-KO | temps=0.001358s;1;5;0
code 2
---
:::

:::capture intranet-base-ko.png | Page de l'intranet avec le message Base de données indisponible | Au même moment, l'accueil de l'intranet s'affiche encore, avec un code 200. Un simple test « le site répond-il ? » n'aurait **rien vu**.
:::

@@ code 11

:::ecran srv-lnx-01 | lab 9
$ sudo ss -ulnp | grep 161
UNCONN 0      0            0.0.0.0:161        0.0.0.0:*    users:(("snmpd",pid=8671,fd=6))   <<1>>
$ sudo grep -E 'createUser|usmUser' /var/lib/snmp/snmpd.conf
usmUser 1 3 0x80001f88…00 "supervision" "supervision" NULL .1.3.6.1.6.3.10.1.1.5 0x0a18b65e03… .1.3.6.1.6.3.10.1.2.4 0xd2e70185cc… ""   <<2>>
---
1. `0.0.0.0:161` : snmpd écoute sur toutes les cartes. S'il affichait `127.0.0.1:161`, sup-lnx-01 ne pourrait pas le joindre.
2. Votre ligne `createUser` a été remplacée : il ne reste que des clés calculées, plus vos mots de passe.
:::

@@ code 13

:::ecran sup-lnx-01 | extraits, lab 9
$ snmpget -v2c -c hexalog-lecture 10.20.9.20 .1.3.6.1.2.1.1.5.0
iso.3.6.1.2.1.1.5.0 = STRING: "srv-lnx-01"
$ snmpwalk -v2c -c hexalog-lecture 10.20.9.20 .1.3.6.1.4.1.2021.10.1.3
iso.3.6.1.4.1.2021.10.1.3.1 = STRING: "1.11"
iso.3.6.1.4.1.2021.10.1.3.2 = STRING: "0.54"
iso.3.6.1.4.1.2021.10.1.3.3 = STRING: "0.22"   <<1>>
---
1. La charge sur 1, 5 et 15 minutes : les trois mêmes nombres que la commande `uptime` de srv-lnx-01. Vérifiez-le.
:::

:::comprendre OID, snmpget, snmpwalk
Un **OID** est une adresse dans un arbre, comme `/etc/ssh/sshd_config` dans un disque, mais avec des numéros. `.1.3.6.1.2.1.1` est la branche « système » ; `.5.0` en dessous, le nom de la machine.

- `snmpget` lit **une** valeur, dont on connaît l'adresse exacte (souvent terminée par `.0`).
- `snmpwalk` parcourt **toute une branche** et affiche ce qu'il trouve.

Pour le calcul du disque : *utilisé ÷ taille × 100*. Les deux nombres sont en blocs, la taille du bloc s'annule : elle ne sert que si vous voulez des octets.
:::

@@ code 20

Dans une autre fenêtre, sur **sup-lnx-01**, envoyez les deux requêtes l'une après l'autre (celles de D.1 et D.3). Voici ce que l'écoute affiche :

:::ecran srv-lnx-01 | extraits, lab 9
21:08:37 IP 10.20.9.40.60456 > 10.20.9.20.161:  C="hexalog-lecture" GetRequest(28)  .1.3.6.1.2.1.1.5.0   <<1>>
21:08:37 IP 10.20.9.20.161 > 10.20.9.40.60456:  C="hexalog-lecture" GetResponse(38)  .1.3.6.1.2.1.1.5.0="srv-lnx-01"

21:08:49 IP 10.20.9.40.42491 > 10.20.9.20.161:  F=apr U="supervision" [!scoped PDU]bd_6b_71_92_43_cb_73_33_5f_73_95_23…   <<2>>
21:08:49 IP 10.20.9.20.161 > 10.20.9.40.42491:  F=ap U="supervision" [!scoped PDU]2d_d2_da_70_e0_8d_f0_84_7a_e5_67_17…
---
1. **v2c** : la communauté, la question et la réponse se lisent en clair. Quiconque écoute le réseau peut réutiliser cette communauté.
2. **v3 authPriv** : on voit seulement le nom d'utilisateur. La question et la réponse sont chiffrées. Entre les deux, deux paquets sans contenu utile : le client demande au serveur son identifiant.
:::

@@ fin partie-f

:::exemple Une ligne de matrice bien remplie, et pourquoi
| Service | Indicateur | Méthode | Avertissement | Critique | Durée | Qui, comment |
|---|---|---|---|---|---|---|
| srv-lnx-01 | espace libre sur `/` | agent NRPE, `check_disk` | moins de 20 % | moins de 10 % | 3 contrôles | astreinte, par courriel |

- **L'indicateur est mesurable** : « le disque va bien » ne l'est pas.
- **Les seuils laissent le temps d'agir** : sur ce disque de 10 Go, 20 % représentent 2 Go. À 100 Mo par jour, il reste trois semaines ; à 100 Mo par minute, vingt minutes. Écrivez ce calcul à côté du seuil.
- **La durée évite les fausses alertes** : un fichier temporaire qui disparaît ne réveille personne.
- **Quelqu'un est nommé** : une alerte sans destinataire ne sert à rien.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Sur quelle adresse MariaDB écoute-t-elle ? Vérifiez avec `sudo ss -tlnp` sur srv-lnx-01.
2. Relisez les seuils du script (1 s) et l'option `-m 5` de curl.
3. Remontez le chemin : la machine, le réseau, le pare-feu, le service, l'adresse autorisée, la communauté.
4. L'un sert à prouver qui parle, l'autre à cacher ce qui est dit.
5. Que change l'adresse écrite à la fin de la ligne ?
6. Pensez à un second regard : une autre machine, un service extérieur, un signal « je suis vivant » attendu à heure fixe.
7. Le collecteur écrit un fichier toutes les cinq minutes. Et une adresse IP désigne souvent un poste, donc une personne.
:::

@@ fin dépannage

:::defi Défi : votre second plugin (25 min)
Sans recopier `check_intranet`, écrivez `check_sauvegarde` sur sup-lnx-01. Il reçoit un chemin de fichier et répond selon l'âge de ce fichier : moins de 2 heures = OK, de 2 à 6 heures = WARNING, plus de 6 heures ou fichier absent = CRITICAL, aucun argument = UNKNOWN.

**C'est réussi si** vous montrez les quatre codes retour, par exemple avec `touch -d '-3 hours' /tmp/essai`, et si la ligne contient des données de performance (`age=…`).

*Une seule aide :* `$(( $(date +%s) - $(stat -c %Y "$1") ))` donne l'âge d'un fichier en secondes. Ce plugin vous servira vraiment à la séance 10.
:::
