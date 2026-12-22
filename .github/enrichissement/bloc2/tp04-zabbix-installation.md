@@ tete partie-b

:::info Trois morceaux, un seul Zabbix
- Le **serveur** (`zabbix-server`) interroge les agents, calcule les alertes et envoie les messages.
- La **base** (MariaDB) garde la configuration et toutes les mesures.
- L'**interface web** (Apache + PHP) lit et écrit dans la base. Elle ne parle jamais aux agents.

Conséquence pour le dépannage : une interface qui s'affiche ne prouve pas que le serveur tourne. Regardez toujours le journal `/var/log/zabbix/zabbix_server.log`.
:::

@@ code 2

:::comprendre Les cinq lignes SQL et l'import
| Ligne | Effet |
|---|---|
| `CREATE DATABASE … utf8mb4_bin` | une base vide, qui distingue majuscules et minuscules (exigé par Zabbix) |
| `CREATE USER zabbix@localhost` | un compte utilisable depuis cette machine seulement |
| `GRANT ALL … ON zabbix.*` | tous les droits, mais **sur cette base seulement** : le moindre privilège |
| `SET GLOBAL log_bin_trust_function_creators = 1` | autorise un compte ordinaire à créer les fonctions du schéma, le temps de l'import |
| `zcat … \| mariadb … -p zabbix` | décompresse le schéma et l'envoie à la base. `-p` demande le mot de passe ; `zabbix`, à la fin, est le nom de la base et **non** le mot de passe |

`time`, devant la commande, affiche sa durée à la fin. Sur le lab 9 : 203 tables créées.
:::

@@ fin partie-c

:::captures
zbx-inst-1.png | Assistant Zabbix, choix de la langue française | 1. La langue d'abord : tout l'assistant passe en français.
zbx-inst-2.png | Assistant Zabbix, vérification des prérequis | 2. Tout doit être OK. Un « Échec » est toujours un paquet ou un réglage PHP manquant.
zbx-inst-3b.png | Assistant Zabbix, connexion à la base de données | 3. Le port `0` veut dire « port par défaut ». Le mot de passe est celui du compte `zabbix` **de la base**.
zbx-inst-4b.png | Assistant Zabbix, nom du serveur et fuseau horaire | 4. Le nom s'affichera en haut à gauche. Un mauvais fuseau décalerait toutes vos alertes.
:::

@@ code 4

:::comprendre Actif ou passif : qui appelle qui ?
| Ligne du fichier | Sens |
|---|---|
| `Server=10.20.N.40` | contrôles **passifs** : le serveur appelle l'agent (port 10050). L'agent n'accepte que cette adresse |
| `ServerActive=10.20.N.40` | contrôles **actifs** : c'est l'agent qui appelle le serveur (port 10051) pour demander quoi mesurer et envoyer ses résultats |
| `Hostname=srv-lnx-01` | le nom que l'agent annonce. Il doit être **identique, à la lettre près,** au nom de l'hôte dans Zabbix |

L'erreur la plus fréquente du bloc : `Srv-Lnx-01` d'un côté, `srv-lnx-01` de l'autre. Les contrôles passifs marchent, les actifs restent muets, sans aucun message dans l'interface.
:::

:::ecran srv-lnx-01 | lab 9
$ sudo zabbix_agent2 -t agent.hostname -c /etc/zabbix/zabbix_agent2.conf
agent.hostname                                [s|srv-lnx-01]   <<1>>
$ sudo zabbix_agent2 -t 'web.page.get[localhost,basic_status,80]' -c /etc/zabbix/zabbix_agent2.conf
web.page.get[localhost,basic_status,80]       [s|HTTP/1.1 200 OK
…
Active connections: 1   <<2>>
server accepts handled requests
 5 5 5
Reading: 0 Writing: 1 Waiting: 0
]
---
1. `[s|…]` : une valeur de type texte (*string*). C'est ce que l'agent enverrait au serveur.
2. La page d'état de nginx, lisible seulement depuis la machine elle-même : voilà pourquoi il faut un agent sur place.
:::

*Pourquoi `sudo` ?* Sous Debian, `zabbix_agent2` est rangé dans `/usr/sbin`, que les comptes ordinaires n'ont pas dans leur `PATH`. Sans `sudo` : « commande introuvable ».

@@ code 6

:::ecran sup-lnx-01 | lab 9
$ zabbix_get -s 10.20.9.20 -k agent.version
7.0.22
$ zabbix_get -s 10.20.9.20 -k 'vfs.fs.size[/,pused]'
26.641760   <<1>>
$ zabbix_get -s 10.20.9.20 -k 'proc.num[nginx]'
3
---
1. Un pourcentage. La **clé** (`vfs.fs.size[/,pused]`) est le nom de la mesure ; entre crochets, ses paramètres : quel système de fichiers, quelle valeur (*percent used*).
:::

:::comprendre zabbix_get, votre premier réflexe de dépannage
Il fait exactement ce que fait le serveur, sans l'interface. Trois réponses possibles :

- **une valeur** : l'agent et le réseau vont bien ; cherchez le problème dans la configuration de l'hôte ;
- **Connection refused** : l'agent est arrêté, ou n'écoute pas sur cette adresse ;
- **rien, ou « check access restrictions »** : l'agent refuse votre adresse, revoyez `Server=`.
:::

@@ fin partie-e

:::capture zbx-hote-formulaire.png | Formulaire de création d'un hôte dans Zabbix | Le formulaire rempli.
1. **Nom de l'hôte** : identique au `Hostname=` de l'agent.
2. **Nom visible** : celui que liront les humains ; il peut être différent.
3. **Modèles** : tapez les premières lettres et choisissez dans la liste.
4. **Groupes d'hôtes** : tapez `Hexalog/Linux`, puis choisissez *(nouveau)*.
:::

:::captures
zbx-hote-macros.png | Onglet Macros de l'hôte avec les trois macros MySQL | Onglet **Macros** : pour le mot de passe, cliquez sur la petite flèche et choisissez *Texte secret*. Il ne s'affichera plus jamais.
zbx-hotes.png | Page Hôtes de Zabbix, pastilles ZBX vertes | **Surveillance → Hôtes** : la pastille **ZBX** verte. Grise : pas encore de réponse. Rouge : cliquez dessus, l'erreur est écrite.
:::

@@ fin questions

:::indices Pour vous débloquer
- Une question sur les modèles ? Comptez les éléments de `srv-lnx-01`, puis demandez-vous combien vous en avez écrit vous-même.
- Une question sur les agents ? Dessinez deux flèches entre le serveur et l'agent, une par sens, avec leur port.
- Une comparaison avec Nagios ? Revenez à vos mesures de la partie H, pas à une impression.
:::

@@ fin dépannage

:::defi Défi : diagnostiquer sans l'interface (20 min)
Demandez à un camarade de provoquer **une** panne sur votre srv-lnx-01, au choix : arrêter l'agent, changer `Server=`, changer `Hostname=`, ou bloquer le port 10050. Il ne vous dit pas laquelle.

Avec `zabbix_get`, `ss`, `systemctl`, `journalctl` et le journal de l'agent (`/var/log/zabbix/zabbix_agent2.log`), trouvez-la **sans ouvrir l'interface web**.

**C'est réussi si** vous écrivez, avant de corriger : *symptôme, hypothèse, test qui la prouve*. Puis échangez les rôles.
:::
