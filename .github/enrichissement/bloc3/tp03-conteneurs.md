@@ code 4

:::ecran ctl-lnx-01 | lab 9
$ docker ps
CONTAINER ID   IMAGE        …   STATUS         PORTS                  NAMES
d7ba223b7199   nginx:1.29   …   Up 2 seconds   0.0.0.0:8085->80/tcp   essai-web   <<1>>
$ curl -s http://localhost:8085 | head -4
<!DOCTYPE html>
<html>
<head>
<title>Welcome to nginx!</title>
---
1. Se lit de gauche à droite : le port 8085 de **la machine** mène au port 80 **du conteneur**.
:::

:::comprendre `docker run -d --name essai-web -p 8085:80 nginx:1.29`, mot à mot
| Morceau | Rôle |
|---|---|
| `run` | créer un conteneur **et** le démarrer |
| `-d` | en arrière-plan (*detached*) : vous récupérez la main |
| `--name essai-web` | un nom, sinon Docker en invente un |
| `-p 8085:80` | port de la machine **:** port du conteneur |
| `nginx:1.29` | l'image et sa version. Sans version, Docker prend `latest`, qui change sans prévenir |
:::

@@ code 5

:::comprendre Un conteneur n'est pas une petite VM
`ps -ef` sur `ctl-lnx-01` montre le processus `nginx: master` : il tourne **sur votre machine**, avec **votre** noyau. Ce qui est isolé, c'est ce qu'il voit : ses fichiers, ses processus, son réseau. `docker exec … cat /etc/os-release` montre les fichiers de l'image, pas un second système démarré.

| | VM | Conteneur |
|---|---|---|
| Démarre en | une minute | une seconde |
| Noyau | le sien | celui de la machine |
| Contient | un système entier | une application et ses bibliothèques |
| Isolation | forte | plus légère |
:::

@@ code 8

:::comprendre Le Dockerfile, ligne par ligne
| Instruction | Ce qu'elle fait | Pourquoi |
|---|---|---|
| `FROM php:8.4-apache` | part d'une image existante | on ne réinstalle pas PHP et Apache |
| `RUN docker-php-ext-install mysqli` | exécute une commande **pendant la construction** | ajoute le module qui parle à MariaDB |
| `COPY --chown=root:www-data app/ …` | copie votre code | Apache pourra le lire, pas le modifier |
| `RUN chmod -R o-rwx …` | retire les droits aux autres | moindre privilège |
| `HEALTHCHECK … sante.php` | un test répété toutes les 30 s | Docker saura dire *healthy* ou *unhealthy* |

Chaque ligne crée une **couche**, gardée en cache. Si vous changez seulement le code PHP, Docker reprend au `COPY` : les lignes du dessus ne sont pas refaites. D'où l'ordre : ce qui change le moins, en haut.
:::

@@ code 10

:::ecran ctl-lnx-01 | lab 9
$ curl -s -w " (code %{http_code})\n" http://localhost:8085/sante.php
BASE-KO
 (code 500)   <<1>>
---
1. C'est le résultat **attendu** : l'application tourne, mais personne ne lui a donné de base de données.
:::

@@ code 12

:::comprendre Comment `web` trouve-t-il `base` ?
Compose crée un réseau privé pour les deux conteneurs, avec un petit serveur DNS. Chaque **nom de service** y devient un nom de machine. `DB_HOTE: base` suffit donc : l'adresse peut changer à chaque démarrage, le nom reste.

Et `${DB_MOTDEPASSE}` ? Compose le lit dans le fichier `.env` du même dossier. Le `compose.yaml` va dans Git, le `.env` jamais.
:::

@@ code 13

:::ecran ctl-lnx-01 | lab 9
$ docker compose ps
NAME                IMAGE          …   STATUS                    PORTS
conteneurs-base-1   mariadb:11     …   Up 2 minutes (healthy)    3306/tcp   <<1>>
conteneurs-web-1    intranet:1.0   …   Up 2 minutes (healthy)    0.0.0.0:8080->80/tcp
$ curl -s http://localhost:8080/sante.php
BASE-OK expeditions=8   <<2>>
---
1. La base n'a **pas** de flèche `->` : elle n'est joignable que par `web`, pas depuis la machine. C'est voulu.
2. Les huit expéditions de départ, celles de `schema.sql`.
:::

@@ code 14

:::comprendre `down`, `down -v`, `stop` : ce qui survit
| Commande | Conteneurs | Réseau | Volume (les données) |
|---|---|---|---|
| `docker compose stop` | arrêtés | gardé | gardé |
| `docker compose down` | supprimés | supprimé | **gardé** |
| `docker compose down -v` | supprimés | supprimé | **détruit** |

Une lettre sépare « je redémarre proprement » de « j'ai perdu la base ». Avant tout `-v`, posez-vous la question : où est la sauvegarde ?
:::

@@ code 15

:::ecran ctl-lnx-01 | lab 9
$ curl -s http://localhost:8080/sante.php
BASE-OK expeditions=14   <<1>>
$ ssh sysadmin@10.20.9.20 "curl -s http://localhost/sante.php"
BASE-OK expeditions=14
---
1. Le même nombre des deux côtés. C'est la preuve à écrire dans votre journal, pas « l'import a marché ».
:::

:::info `grep -c "INSERT"` affiche 1 : est-ce normal ?
Oui. `mariadb-dump` écrit toutes les lignes dans **une seule** instruction `INSERT INTO … VALUES (…),(…),(…)`. Un résultat de 0, en revanche, voudrait dire que l'export est vide.
:::

@@ code 18

:::comprendre Le nom complet d'une image
`10.20.N.50:5000/hexalog/intranet:1.0`

- `10.20.N.50:5000` : **le registre**. Sans lui, Docker suppose Docker Hub, sur Internet ;
- `hexalog/intranet` : le dépôt ;
- `1.0` : l'étiquette.

`docker tag` ne copie rien : il donne un second nom à la même image. C'est ce nom qui dit à `docker push` où l'envoyer.
:::

@@ code 20

:::ecran ctl-lnx-01 | lab 9
$ docker history --no-trunc intranet:1.0 | grep -i -E "motdepasse|mariadb_" || echo "aucun secret dans l'image"
aucun secret dans l'image
$ docker inspect intranet:1.0 --format 'Utilisateur : "{{.Config.User}}"  Ports : {{.Config.ExposedPorts}}'
Utilisateur : ""  Ports : map[80/tcp:{}]   <<1>>
---
1. Aucun utilisateur n'est indiqué : le processus principal est donc `root` (`Uid: 0` à la commande suivante). Apache confie ensuite le travail à `www-data`.
:::

@@ code 21

:::ecran ctl-lnx-01 | résultat du 22 décembre 2026, le vôtre sera différent
intranet:1.0 (debian 13.7)
Total: 117 (HIGH: 115, CRITICAL: 2)   <<1>>
---
1. Presque toutes viennent de l'image de départ (`php:8.4-apache`), pas de votre code. Le détail, faille par faille, est dans `/tmp/trivy.txt`.
:::

:::comprendre 117 failles : faut-il paniquer ?
Non, mais il faut un **tri**. Pour chaque faille critique : le composant est-il utilisé par l'intranet ? Est-il joignable depuis le réseau ? Existe-t-il une version corrigée (colonne *Fixed Version*) ? La réponse habituelle tient en une commande, à refaire chaque semaine : reconstruire l'image avec une base à jour (`docker build --pull`), puis relancer l'analyse.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. `docker history intranet:1.0` : cherchez vos quatre instructions, en haut. Tout ce qui est plus bas vient d'ailleurs.
2. Combien de secondes MariaDB met-elle à accepter sa première connexion ? Que répondrait `sante.php` pendant ce temps ?
3. Trois endroits à vérifier : l'image (`docker history`), le dépôt (`git ls-files`), le disque (`ls -l .env`).
4. Quel est le nom du service dans `compose.yaml` ? Et la valeur de `DB_HOTE` ?
5. Listez ce que contient votre dossier `conteneurs/`. Que manque-t-il sur le nouveau serveur ? (Deux choses : un programme et un fichier qui n'est pas dans Git.)
6. D'où viennent les failles : de votre code ou de l'image de base ? Qui publie la correction, et comment la récupérez-vous ?
:::

@@ fin dépannage

:::defi Défi : conteneuriser une application que vous ne connaissez pas
Un collègue vous donne une page `heure.php` qui contient une seule ligne : `<?php echo gethostname().' '.date('H:i:s'); ?>`. Livrez-la en conteneur, en vingt minutes, sans relire les parties D et E.

**C'est réussi si :**

- `docker compose up -d` suffit pour la démarrer, sur le port 8095 ;
- l'image a une étiquette de version, pas `latest` ;
- un `HEALTHCHECK` la montre *healthy* ;
- l'heure affichée est celle de Paris (indice : le réglage `date.timezone` de PHP, dans un fichier de `/usr/local/etc/php/conf.d/`) ;
- tout est supprimé à la fin, et `docker ps -a` le prouve.
:::
