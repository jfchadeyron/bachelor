@@ fin b.1

:::capture pve-sauvegarde.png | Fenêtre Sauvegarde : stockage pbs-etu9, mode Instantané, notes | La sauvegarde : le mode s'appelle **Instantané** dans l'interface française. Attention, ce n'est pas un snapshot : les données partent bien sur un autre serveur.
:::

:::ecran journal de la tâche | première sauvegarde d'une VM de 10 Go, lab 9 (extraits)
INFO: backup mode: snapshot
INFO: scsi0: dirty-bitmap status: created new   <<1>>
INFO:   4% (460.0 MiB of 10.0 GiB) in 3s, read: 153.3 MiB/s, write: 144.0 MiB/s
INFO:  11% (1.1 GiB of 10.0 GiB) in 9s, read: 132.0 MiB/s, write: 112.0 MiB/s
INFO: 100% (10.0 GiB of 10.0 GiB) in 15s, read: 1.5 GiB/s, write: 23.3 MiB/s
INFO: backup is sparse: 8.80 GiB (88%) total zero data   <<2>>
INFO: backup was done incrementally, reused 8.80 GiB (88%)   <<3>>
INFO: Finished Backup of VM 920 (00:00:17)
---
1. Proxmox crée une **carte des blocs modifiés**. À partir de maintenant, il sait quels blocs changent.
2. 88 % du disque est vide : rien à envoyer pour ces blocs-là.
3. Seuls 1,2 Go sur 10 ont voyagé. Chez vous, les durées seront plus longues : le réseau et les disques sont partagés à cinq.
:::

@@ fin b.2

:::ecran journal de la tâche | deuxième sauvegarde, une minute plus tard, lab 9
INFO: scsi0: dirty-bitmap status: OK (drive clean)   <<1>>
INFO: using fast incremental mode (dirty-bitmap), 0.0 B dirty of 10.0 GiB total
INFO: backup was done incrementally, reused 10.00 GiB (100%)
INFO: Finished Backup of VM 920 (00:00:01)   <<2>>
---
1. Aucun bloc modifié entre les deux. Chez vous, l'installation de `tree` en a modifié quelques-uns : vous lirez `OK (… of 10.0 GiB dirty)`.
2. **17 secondes, puis 1 seconde**, et pourtant les deux sauvegardes sont complètes et restaurables séparément.
:::

:::comprendre Pourquoi la deuxième est-elle « complète » si elle n'a presque rien envoyé ?
Imaginez un livre découpé en pages. La première sauvegarde envoie toutes les pages et un **sommaire** qui dit dans quel ordre les lire. La deuxième n'envoie que les pages changées et un **nouveau sommaire**, qui pointe vers les anciennes pages restées identiques.

Chaque sauvegarde a donc son sommaire complet. Supprimer la première n'abîme pas la seconde : Proxmox Backup Server ne jette une page que lorsque plus aucun sommaire n'en parle.
:::

@@ fin b.3

:::capture pbs-liste.png | Liste des sauvegardes dans le stockage pbs-etu9 | Le stockage des sauvegardes.
1. Une ligne par sauvegarde. Le nom contient la date en heure **universelle** (`T20:50:15Z` = 21 h 50 à Paris en hiver) ; la colonne *Date*, elle, est en heure locale.
2. **Restaurer** : la VM entière (partie F.3).
3. **Restauration de fichiers** : un fichier précis (partie F.1).
:::

@@ code 1

:::comprendre Le script ligne par ligne, et ce qui se passe quand ça échoue
| Ligne | Ce qu'elle évite |
|---|---|
| `set -euo pipefail` | `-e` : s'arrêter à la première erreur ; `-u` : refuser une variable oubliée ; `pipefail` : si `mariadb-dump` échoue, toute la ligne échoue, même si `gzip` réussit |
| `… > "$FICHIER.partiel"` | qu'un export interrompu porte le nom d'un export valable |
| `gzip -t` | de garder une archive illisible |
| `mv … "$FICHIER"` | tout ou rien : le bon nom n'apparaît que si tout a réussi |
| `find … -mtime +2 -delete` | de remplir le disque. Placé **après** le succès : on ne supprime jamais l'ancien avant d'avoir le nouveau |
| `touch "$ETAT"` | le silence : la date de ce fichier dit quand la **dernière réussite** a eu lieu |

Sans `pipefail`, une base arrêtée donnerait chaque heure un joli fichier `.gz`… vide, et personne ne s'en apercevrait avant le jour de la restauration.

**Vérifiez-le :** arrêtez MariaDB, lancez le script, puis regardez le code retour (`echo $?`), le dossier et la date du fichier témoin.
:::

@@ code 7

:::ecran sup-lnx-01 | lab 9
$ sudo ssh -i /root/.ssh/copie-srv-lnx-01 copie@10.20.9.20 id
/usr/bin/rrsync error: SSH_ORIGINAL_COMMAND does not run rsync   <<1>>
$ sudo rsync -e "ssh -i /root/.ssh/copie-srv-lnx-01" /etc/hostname copie@10.20.9.20:
/usr/bin/rrsync error: sending to read-only server is not allowed   <<2>>
rsync error: error in rsync protocol data stream (code 12) at io.c(285) [sender=3.5.0]
---
1. Impossible de lancer une commande : la clé ne sait faire que du rsync.
2. Impossible d'écrire : la clé ne sait que lire. **Ces deux refus sont vos preuves** pour le rapport.
:::

@@ code 14

:::ecran srv-lnx-01 | lab 9
$ sudo mariadb -e "SELECT COUNT(*) AS livrees_dans_l_export FROM intranet_restau.expeditions WHERE statut = 'livrée'"
+-----------------------+
| livrees_dans_l_export |
+-----------------------+
|                     2 |   <<1>>
+-----------------------+
$ sudo mariadb intranet -e "SELECT statut, COUNT(*) FROM expeditions GROUP BY statut"
+-----------------+----------+
| statut          | COUNT(*) |
+-----------------+----------+
| à planifier     |        3 |
| en préparation  |        2 |
| en transit      |        2 |
| livrée          |        2 |   <<2>>
+-----------------+----------+
---
1. On compte **avant** de réinjecter : si ce nombre est 0, l'export date d'après l'erreur. Prenez-en un plus ancien.
2. Les deux expéditions livrées sont revenues ; les autres lignes n'ont pas bougé.
:::

:::comprendre La requête de réinjection, en français
```sql
INSERT INTO intranet.expeditions
SELECT * FROM intranet_restau.expeditions r
WHERE r.statut = 'livrée'
  AND r.id NOT IN (SELECT id FROM intranet.expeditions)
```

« Prends dans la base **restaurée** les expéditions livrées dont le numéro n'existe **plus** en production, et ajoute-les. » La dernière ligne évite les doublons : on peut relancer la requête sans risque.

Réflexe à garder : remplacez d'abord `INSERT INTO … SELECT *` par `SELECT COUNT(*)`, et vérifiez que le nombre est celui que vous attendez.
:::

@@ fin f.3

:::capture pbs-restaurer.png | Fenêtre Restaurer : VM 999, Unique coché, nom srv-lnx-01-test | La restauration en test : numéro `N99`, **Unique** coché (nouvelle adresse MAC), démarrage automatique **décoché**. Dans *Écraser les paramètres*, donnez-lui un autre nom, `srv-lnx-01-test` : vous ne la confondrez pas avec la vraie au moment de la supprimer.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Comptez : le disque de la VM, PBS, les exports sur srv-lnx-01, les copies sur sup-lnx-01. Combien de bâtiments différents ?
2. Prenez une montre : quelle est l'heure du dernier export **copié ailleurs** ?
3. Que serait-il arrivé aux expéditions saisies après l'export ?
4. Deux machines, une seule adresse IP et un seul nom. Et qui aurait écrit dans quelle base ?
5. Que peut-on faire avec cette clé si on la vole ? Relisez la ligne `command=…`.
6. Reprenez les quatre dossiers du TP 8, et n'oubliez pas ce qui n'est pas un dossier.
:::

@@ fin dépannage

:::defi Défi : le collègue qui n'y croit pas (30 min)
Votre collègue affirme : « Sur srv-lnx-02, on n'a pas besoin de sauvegarder la base de GLPI, on a PBS. » Sans la fiche, montrez-lui la différence :

- mettez en place un export horaire de la base `glpi`, avec la même qualité que celui de l'intranet ;
- supprimez un ticket de test, puis récupérez-le **sans** restaurer toute la VM ;
- mesurez les deux méthodes : combien de temps, combien de données perdues ?

**C'est réussi si** le ticket est revenu, si les tickets créés entre-temps sont toujours là, et si Zabbix surveille l'âge de ce nouvel export.
:::
