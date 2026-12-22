@@ fin ce-qui-est-évalué

### Où vous situer : les niveaux de maîtrise

Le barème exact est sur le sujet. Ce tableau dit ce qui distingue une copie d'une autre, axe par axe. Cherchez votre niveau actuel, puis la case d'à côté : c'est votre objectif.

| Axe | Fragile | Satisfaisant | Très satisfaisant |
|---|---|---|---|
| Superviser | le service est ajouté, mais on ne teste qu'un port ou un ping | test du service rendu, seuil et durée choisis, alerte vérifiée par une panne | seuils justifiés par une mesure, une seule alerte par cause, tableau de bord lisible |
| Traiter les incidents | la panne est corrigée, sans qu'on sache comment | ticket complet, hypothèses et tests écrits, vérification côté utilisateur | cause profonde trouvée, contournement distingué de la correction, utilisateurs informés |
| Maintenir | changement fait sans préparation | demande, snapshot, maintenance déclarée, vérification | retour arrière décrit avec son critère de déclenchement, journal à jour |
| Sauvegarder et reprendre | restauration lancée, résultat non vérifié | données restaurées **et** vérifiées, durée notée | perte de données chiffrée, RTO et RPO comparés aux objectifs |
| Rendre compte | actions sans heure | chronologie horodatée, avec une preuve par ligne | faits séparés des interprétations, actions datées et attribuées |
| Exploiter une documentation | copier une phrase du texte | répondre à la question avec ses mots, juste et court | dire ce que cela implique pour Hexalog |

@@ fin conseils

## S'entraîner : une évaluation blanche

Trois exercices, sur le modèle de l'épreuve. Faites-les **sans document et en temps limité**, puis comparez. Le jour de l'évaluation, les sujets seront différents ; la méthode, la même.

### Questionnaire blanc (20 min)

:::info Documentation : les proxys de supervision (texte rédigé pour cet exercice)
Un proxy collecte les mesures à la place du serveur de supervision, puis les lui transmet. Il est utile pour un site distant relié par une liaison lente, ou pour soulager un serveur très chargé. Le proxy possède sa propre base de données, où il range les mesures en attente. Si la liaison avec le serveur est coupée, il continue de collecter et garde ses mesures pendant la durée fixée par le paramètre *ProxyOfflineBuffer* (une heure par défaut). Au retour de la liaison, il envoie les mesures en attente, dans l'ordre. Passé ce délai, les mesures les plus anciennes sont supprimées.

Le proxy ne calcule aucun déclencheur et n'envoie aucune notification : cela reste le travail du serveur. Pendant la coupure, personne n'est donc averti des pannes du site distant. Chaque agent du site doit accepter l'adresse du proxy, et non celle du serveur. En mode actif, c'est le proxy qui ouvre la connexion vers le serveur ; aucun port n'a besoin d'être ouvert dans le pare-feu du site distant.
:::

1. *(Choix unique)* La liaison d'un site distant est coupée pendant 40 minutes, avec les réglages par défaut. Que devient l'historique des mesures ? **a)** il est perdu ; **b)** il est complet après le retour de la liaison ; **c)** il ne reste que la dernière mesure ; **d)** il est reconstitué par le serveur.
2. *(Choix unique)* Quel composant envoie le courriel d'alerte ? **a)** l'agent ; **b)** le proxy ; **c)** le serveur ; **d)** la base de données du proxy.
3. Pourquoi le mode actif simplifie-t-il la sécurité du site distant ? (deux ou trois phrases)
4. La liaison de l'entrepôt d'Hexalog est coupée toute une nuit. Quelles sont les deux conséquences, et que proposez-vous ? (trois phrases)

:::exemple Correction du questionnaire blanc
1. **b.** 40 minutes, c'est moins que l'heure gardée par défaut : les mesures sont envoyées au retour de la liaison.
2. **c.** « Le proxy n'envoie aucune notification : cela reste le travail du serveur. »
3. *Réponse possible :* C'est le proxy qui ouvre la connexion vers le serveur. Le pare-feu du site distant n'a donc aucun port à ouvrir vers l'intérieur : il n'offre pas de porte d'entrée supplémentaire à un attaquant.
4. *Réponse possible :* Personne n'est averti d'une panne de l'entrepôt pendant la nuit, car le serveur ne reçoit plus rien. Les mesures de plus d'une heure sont perdues. Je propose d'augmenter `ProxyOfflineBuffer` (24 heures, par exemple) **et** d'alerter quand le proxy ne donne plus de nouvelles.

**Ce que l'on attend dans une réponse ouverte :** l'information du texte, dite avec vos mots, **plus** sa conséquence. Une phrase recopiée ne montre pas que vous avez compris.
:::

### Étude de cas blanche (35 min)

**Clinique vétérinaire Les Tilleuls.** Un serveur porte le logiciel des dossiers et des rendez-vous. Ouverture de 8 h à 19 h, du lundi au samedi, urgences la nuit. Douze personnes. Sans le logiciel, on note les rendez-vous sur papier, mais on n'a plus accès aux traitements en cours : un risque pour les animaux au bout de deux heures. Une sauvegarde complète part chaque nuit à 1 h vers un disque USB **toujours branché** au serveur. Personne n'a jamais testé de restauration. Le mois dernier, le disque du serveur s'est rempli un samedi : on l'a découvert le lundi.

1. Proposez la DMIA, la PDMA, puis un RTO et un RPO, et justifiez-les.
2. Citez trois faiblesses de la sauvegarde actuelle, avec une correction pour chacune.
3. Écrivez quatre lignes de matrice de supervision (indicateur, méthode, seuils, qui prévenir).
4. Rédigez, en cinq lignes, le message envoyé au personnel pendant une panne.

:::exemple Éléments de correction
**1.** DMIA : **2 heures** (au-delà, risque pour les animaux). RTO : moins que cela, par exemple **1 h 30**, détection comprise. PDMA : un traitement noté le matin doit se retrouver l'après-midi, donc **1 heure** au plus. RPO : **30 min à 1 h**, ce que la sauvegarde de nuit ne permet pas (jusqu'à 24 h de perte). D'autres valeurs sont acceptées si elles s'appuient sur l'énoncé.

**2.** Le disque est toujours branché : un rançongiciel, un vol ou un incendie détruit tout → une copie hors du site, déconnectée ou non modifiable. Une seule sauvegarde par jour → un export de la base toutes les heures. Aucun test → une restauration d'essai chaque trimestre, avec un rapport. *Aussi :* personne n'est prévenu si la sauvegarde échoue.

**3.** Par exemple : le logiciel répond et affiche un texte attendu (test web, critique après 2 échecs, astreinte par SMS) ; espace libre du disque (agent, avertissement à 20 %, critique à 10 %, prestataire) ; âge de la dernière sauvegarde (critique au-delà de 2 h) ; charge ou mémoire (avertissement après 10 minutes). La première ligne doit tester le **service**, pas le ping.

**4.** Le message dit *quoi* (« le logiciel des dossiers est indisponible depuis 9 h 10 »), *ce que l'on peut faire* (« prenez les rendez-vous sur la feuille prévue ; pour un traitement en cours, appelez le poste 12 »), *quand la prochaine nouvelle* (« point à 9 h 40 »). Aucun terme technique, aucune promesse qu'on ne peut pas tenir.
:::

### Mise en situation blanche (45 min, sur votre lab)

1. **Superviser (15 min)** : sur srv-lnx-02, GLPI doit être testé comme par un utilisateur, avec une alerte *Haut* après deux échecs, et une seule alerte si c'est MariaDB qui est arrêtée.
2. **Réparer (15 min)** : un camarade arrête un service de son choix sur srv-lnx-01. Ticket, diagnostic écrit, rétablissement, vérification.
3. **Restaurer (15 min)** : supprimez `/etc/nginx/sites-available/intranet` sur srv-lnx-01, puis récupérez-le depuis Proxmox Backup Server, avec les bons droits, sans redémarrer la machine.

:::exemple Comment vous corriger
| Exercice | Preuves à montrer | Erreur fréquente |
|---|---|---|
| Superviser | le scénario web au vert ; le journal des actions pendant une panne provoquée ; la dépendance | oublier de **provoquer** la panne : une alerte jamais testée ne compte pas |
| Réparer | le ticket, avec au moins une hypothèse **écartée** ; les heures ; `BASE-OK` à la fin | corriger d'abord, écrire ensuite : la chronologie est alors inventée |
| Restaurer | `ls -l` avant et après ; `sudo nginx -t` ; la page affichée ; la durée | restaurer le fichier avec le propriétaire `sysadmin` |

Comptez un tiers des points pour le résultat, un tiers pour la démarche, un tiers pour les preuves. Une panne non résolue mais bien diagnostiquée rapporte plus qu'une panne résolue par hasard.
:::

:::astuce La veille
Ouvrez la page [Mes compétences](../competences.html) : relisez seulement ce qui est encore à « Pas encore » ou « Avec la fiche ». Refaites un défi, pas dix.
:::
