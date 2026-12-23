@@ fin partie-b

:::exemple Une procédure prête à être suivie par un inconnu
**Vider l'espace disque de srv-lnx-01** · version 1.2, 11 février 2027, N. Fournier · durée : 10 min

| | |
|---|---|
| **Quand** | alerte Zabbix *Space is low* sur srv-lnx-01 |
| **Avant** | ouvrir un ticket (catégorie *Intranet*) ; ne rien supprimer sans l'avoir listé |
| **Accès** | `ssh srv-lnx-01`, compte `sysadmin` ; mot de passe dans le coffre, entrée *srv-lnx-01* |

1. `df -h /` : noter le pourcentage. *Attendu : plus de 70 %.*
2. `sudo du -xh / --max-depth=2 2>/dev/null | sort -h | tail` : trouver le plus gros dossier.
3. Si c'est `/var/tmp` : `ls -lh /var/tmp`, puis supprimer les fichiers `export-*` de plus de 24 h.
4. Si c'est autre chose : **s'arrêter** et appeler l'exploitation (N2).
5. `df -h /` : *attendu : moins de 70 %*, et l'alerte disparaît en deux minutes.

**Terminé quand** le ticket contient les valeurs des étapes 1 et 5 et la liste de ce qui a été supprimé.

Remarquez : aucun « comme d'habitude », aucun mot de passe, un point d'arrêt clair.
:::

@@ fin partie-c

:::comprendre Ce que l'on apprend en regardant quelqu'un suivre sa procédure
| Ce qu'il fait | Ce qui manque dans votre texte |
|---|---|
| il demande « sur quelle machine ? » | la machine et le compte, à **chaque** étape |
| il relit deux fois la même phrase | la phrase est trop longue, ou contient deux actions |
| il fait une autre action qui marche aussi | le résultat attendu n'est pas écrit : il ne sait pas s'il a bon |
| il s'arrête sans rien dire | un cas d'erreur que vous n'avez pas prévu |

Taisez-vous vraiment pendant cinq minutes. C'est difficile, et c'est tout l'intérêt du test.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Relisez ce qui s'est passé pendant le test du remplaçant : quelle page a-t-il ouverte en premier ? Où s'est-il arrêté ?
2. Combien de personnes liront ce dossier en deux ans, et combien de copies en circuleront ? Pour l'accès : pensez à un coffre partagé, et à la trace de qui l'a ouvert.
3. Qui l'ouvre, à quelle occasion, et qu'est-ce qui **oblige** à le modifier ? Accrochez la mise à jour à un geste qui existe déjà (un changement, une revue mensuelle).
:::


:::defi Défi : la nuit du remplaçant (20 min)
Votre voisin joue le remplaçant. Il tire au sort **une** des trois situations : *l'intranet affiche « Base de données indisponible »* ; *un salarié a supprimé un fichier de l'intranet* ; *Zabbix signale un correctif de sécurité en attente depuis deux jours*.

Il n'a que votre dossier de MCO, pas vous. **C'est réussi si** il trouve la bonne page en moins de deux minutes et sait dire ce qu'il ferait en premier. Notez ce qu'il a cherché sans le trouver : c'est votre liste de travail.
:::
