@@ fin contexte

:::info Comment lire cette fiche
- **Bloc gris « Machine : … »** : des commandes à taper, sur la machine indiquée. Regardez toujours le nom de la machine avant de coller.
- **Bloc à bord vert « Ce que vous devez voir »** : la réponse obtenue sur le lab 9. Comparez avec la vôtre, ne la recopiez pas.
- **Volet « Comprendre »** : l'explication morceau par morceau. Ouvrez-le dès qu'une commande vous paraît magique.
- **Pastille rouge** sur une capture : le champ ou le bouton dont on parle.

Réglez votre numéro dans l'encadré « Mon numéro », sous le sommaire : les adresses et les ports s'affichent alors avec vos valeurs.
:::

@@ fin a.1

:::capture pve-connexion.png | Fenêtre de connexion de Proxmox VE en français | La fenêtre de connexion.
1. Votre prénom, en minuscules et sans accent.
2. Le mot de passe donné par M. CHADEYRON.
3. Le domaine (« Royaume » dans la version française) : **Proxmox VE authentication server**. Avec *Linux PAM*, la connexion échoue : ce domaine-là ne contient que `root`.
:::

@@ fin a.2

:::capture pve-accueil.png | Interface de Proxmox VE : arborescence, bouton Créer une VM, stockages, journal des tâches | Les quatre zones à connaître.
1. L'**arborescence** : le nœud, vos VM (avec leur numéro), les stockages, votre pool.
2. Le bouton **Créer une VM**.
3. Le stockage `local`, qui contient les images ISO.
4. Le **journal des tâches** : chaque action y laisse une ligne. En cas d'échec, double-cliquez sur la ligne rouge pour lire le message.
:::

:::capture pve-iso.png | Contenu Images ISO du stockage local | Stockage `local` → **Images ISO** : les trois images du TP.
:::

@@ fin b.1

:::captures
pve-win-1-general.png | Assistant, onglet Général : ID 910, nom srv-win-01, pool prof | **Général** : le numéro (N10), le nom, votre pool. Pool oublié = VM invisible pour vous.
pve-win-2-os.png | Assistant, onglet Système d'exploitation avec deux images ISO | **Système d'exploitation** : l'ISO de Windows à gauche, celle des pilotes VirtIO à droite.
pve-win-3-systeme.png | Assistant, onglet Système : agent QEMU, stockages EFI et TPM | **Système** : cochez *Agent QEMU*, choisissez votre stockage pour EFI **et** TPM.
pve-win-4-disques.png | Assistant, onglet Disques : 40 Gio, case Abandonner cochée | **Disques** : *Abandonner* est la traduction de *Discard*.
pve-win-7-reseau.png | Assistant, onglet Réseau : pont hexa9, modèle VirtIO, pare-feu décoché | **Réseau** : votre pont, VirtIO, pare-feu décoché.
pve-win-8-confirmation.png | Assistant, onglet Confirmation : récapitulatif des réglages | **Confirmation** : relisez `name`, `net0`, `ide0`, `ide2` avant **Terminer**.
:::

:::comprendre Pourquoi chacun de ces réglages ?
| Réglage | À quoi il sert | Si on se trompe |
|---|---|---|
| ID N10 | identifie la VM ; notre convention reprend la fin de l'adresse IP | on ne s'y retrouve plus, ou le numéro est refusé |
| Pool | regroupe vos VM et porte vos droits | la création est refusée (droits), ou la VM vous échappe |
| Agent QEMU | Proxmox dialogue avec le système invité : adresse IP, arrêt propre, gel des disques | pas d'adresse dans le Résumé, sauvegardes moins sûres |
| OVMF (UEFI) et TPM 2.0 | exigés par les versions récentes de Windows | l'installeur refuse la machine |
| VirtIO SCSI, carte VirtIO | périphériques conçus pour la virtualisation, rapides | avec un disque IDE émulé, tout est beaucoup plus lent |
| Abandonner (*Discard*) | l'espace libéré dans la VM est rendu au stockage | le disque virtuel grossit et ne diminue jamais |
| Pont `hexaN` | la « prise réseau » de votre réseau isolé | la VM se retrouve chez un camarade, ou nulle part |
:::

@@ fin c.1

:::capture pve-deb-8-confirmation.png | Récapitulatif de la VM sup-lnx-01 | Le récapitulatif de sup-lnx-01 : comparez chaque ligne avec la vôtre avant de cliquer sur **Terminer**.
:::

@@ tete c.2

:::attention Ne laissez pas passer le premier menu
:::

:::captures
debian-01-menu.png | Menu de démarrage de l'installeur Debian 13 | Le menu attend quelques secondes seulement. Choisissez **Graphical install** tout de suite.
debian-02-synthese.png | Message Starting speech synthesis, no sound card detected | Trop tard : la synthèse vocale démarre. Rien de cassé, faites **Réinitialiser** et recommencez.
:::

@@ fin c.2

Les écrans où l'on se trompe le plus souvent, dans l'ordre :

:::captures
debian-03-dhcp-echoue.png | La configuration automatique a échoué | **C'est normal** : votre réseau n'a pas de DHCP. *Continuer*, puis *Configurer vous-même le réseau*.
debian-04-adresse.png | Saisie de l'adresse IP 10.20.9.40/24 | L'adresse **avec** `/24`. Sans lui, l'installeur demande le masque à part.
debian-05-dns.png | Saisie du serveur de noms | L'installeur propose la passerelle comme DNS : **effacez-la** et mettez DNS-SECOURS.
debian-07-root.png | Mot de passe du superutilisateur laissé vide | Les deux champs de `root` restent **vides**.
debian-08-partitions.png | Tableau des partitions proposées | Une partition pour `/`, une pour l'échange (*swap*). *Terminer le partitionnement*.
debian-09-ecrire.png | Faut-il appliquer les changements sur les disques : Oui | La réponse proposée est **Non** : choisissez **Oui**.
:::

:::capture debian-10-logiciels.png | Sélection des logiciels : serveur SSH et utilitaires usuels cochés | La sélection des logiciels : seulement **serveur SSH** et **utilitaires usuels du système**. Un serveur n'a pas besoin de bureau : moins de paquets, moins de mises à jour, moins de failles.
:::

@@ code 0

:::comprendre Ce que vérifie chaque commande
| Commande | Question posée | Bonne réponse |
|---|---|---|
| `hostname -f` | quel est mon nom complet ? | `sup-lnx-01.hexalog.local` |
| `ip -br a` | quelles sont mes adresses ? (`-br` : affichage court) | `ens18  UP  10.20.N.40/24` |
| `ip route` | par où sortent mes paquets ? | `default via 10.20.N.1` |
| `cat /etc/resolv.conf` | à qui je demande les noms ? | `nameserver` DNS-SECOURS |
| `ping -c 2 deb.debian.org` | nom **et** réseau fonctionnent-ils ? | deux réponses |
| `apt update` puis `full-upgrade` | quels paquets sont à jour ? on installe les correctifs | pas d'erreur |

Gardez cet ordre : adresse, passerelle, DNS, Internet. C'est la méthode de diagnostic réseau du BLOC 1. Si une étape échoue, inutile d'essayer la suivante.
:::

@@ fin c.3

**Retirer l'ISO, pas à pas :**

:::captures
pve-materiel.png | Onglet Matériel de la VM, ligne Lecteur CD/DVD sélectionnée | VM → **Matériel** (1) → ligne *Lecteur CD/DVD* (2) → **Éditer** (3).
pve-retirer-iso.png | Fenêtre d'édition du lecteur CD/DVD, N'utiliser aucun média | **N'utiliser aucun média** (4), puis **OK**.
:::

@@ fin f.1

:::comprendre La commande ssh-keygen, option par option
| Morceau | Sens |
|---|---|
| `-t ed25519` | le type de clé : moderne, courte et solide |
| `-f …\id_bloc2` | le nom du fichier. Sans cette option, vous écraseriez la clé `id_ed25519` du BLOC 1 |
| `-C "bloc2"` | un commentaire, écrit à la fin de la clé publique : il vous aidera à la reconnaître sur un serveur |

La clé **privée** (`id_bloc2`) prouve qui vous êtes : elle reste sur votre PC. La clé **publique** (`id_bloc2.pub`) permet de vérifier cette preuve : on la dépose sur les serveurs. Rappel en images dans le cours 10 du BLOC 1.
:::

@@ fin f.3

:::ecran PC | extrait, lab 9
$ ssh sup-lnx-01
The authenticity of host '10.20.9.40 (10.20.9.40)' can't be established.
ED25519 key fingerprint is SHA256:qcQforP/H+4w03Zut5w5/Um1GdePgw8BIIAsoqdXv+Q.   <<1>>
This key is not known by any other names.
Are you sure you want to continue connecting (yes/no/[fingerprint])? yes   <<2>>
Warning: Permanently added '10.20.9.40' (ED25519) to the list of known hosts.   <<3>>
sysadmin@10.20.9.40's password:   <<4>>
sysadmin@sup-lnx-01:~$
---
1. L'empreinte annoncée par le serveur. Comparez-la, caractère par caractère, avec celle lue dans la console Proxmox.
2. Vous ne répondez `yes` qu'après cette comparaison : c'est vous qui garantissez que c'est la bonne machine.
3. Votre PC retient cette clé dans `known_hosts`. Si elle change un jour, il vous alertera.
4. Rien ne s'affiche pendant la saisie du mot de passe : c'est normal.
:::

@@ code 4

:::comprendre Une longue commande, quatre gestes simples
`Get-Content …\id_bloc2.pub | ssh sup-lnx-01 "…"` : votre PC lit la clé publique et l'envoie, par le tuyau `|`, à la commande exécutée sur le serveur.

| Entre guillemets, sur le serveur | Effet |
|---|---|
| `mkdir -p ~/.ssh` | crée le dossier s'il n'existe pas |
| `chmod 700 ~/.ssh` | personne d'autre ne peut y entrer (sinon SSH refuse la clé) |
| `cat >> ~/.ssh/authorized_keys` | ajoute la clé reçue **à la fin** du fichier. Avec un seul `>`, on effacerait les clés déjà là |
| `chmod 600 ~/.ssh/authorized_keys` | vous seul pouvez lire et modifier la liste |

`&&` veut dire « et seulement si la commande précédente a réussi ».
:::

@@ code 8

:::ecran PC | lab 9
$ ssh sup-lnx-01 hostname
sup-lnx-01
$ ssh -o PubkeyAuthentication=no sup-lnx-01
sysadmin@10.20.9.40: Permission denied (publickey).
---
:::

Le second message est **le résultat recherché** : sans clé, le serveur ne propose même plus de mot de passe.

@@ code 10

:::ecran sup-lnx-01 | lab 9
$ curl -s http://10.20.9.20/sante.php
BASE-OK expeditions=8   <<1>>
$ curl -s -o /dev/null -w "code %{http_code} en %{time_total} s\n" http://10.20.9.20/
code 200 en 0.001394 s   <<2>>
$ curl -s -o /dev/null -w "basic_status depuis sup-lnx-01 : code %{http_code}\n" http://10.20.9.20/basic_status
basic_status depuis sup-lnx-01 : code 403   <<3>>
---
1. L'application a lu la base : tout le trajet fonctionne (nginx, PHP, MariaDB).
2. Le code HTTP et le temps de réponse : deux mesures que vous retrouverez dans Nagios et Zabbix.
3. **403 = refusé volontairement.** Ce n'est pas une panne : la page d'état n'est lisible que depuis la machine elle-même.
:::

:::comprendre Les options de curl
`-s` : silencieux, sans barre de progression. `-o /dev/null` : jeter la page, seul le résultat nous intéresse. `-w "…"` : écrire ce que l'on veut à la fin, ici le code HTTP et la durée. `-f` (utilisée plus haut) : échouer si le serveur répond par une erreur, `-L` : suivre les redirections, `-O` : garder le nom du fichier.
:::

:::capture intranet-ok.png | Page de l'intranet d'Hexalog avec la liste des expéditions | L'intranet vu par un utilisateur, depuis votre PC.
:::

@@ code 13

:::ecran sup-lnx-01 | lab 9
$ getent hosts intranet.hexalog.local
10.20.9.20      srv-lnx-01.hexalog.local intranet.hexalog.local   <<1>>
$ getent hosts deb.debian.org
151.101.130.132 debian.map.fastlydns.net deb.debian.org   <<2>>
---
1. L'alias `intranet` mène bien à srv-lnx-01 : votre contrôleur de domaine a répondu.
2. Un nom d'Internet : votre contrôleur ne le connaît pas, il a demandé à son redirecteur. Les adresses peuvent être différentes chez vous.
:::

@@ fin partie-j

:::captures
pve-snapshot.png | Fenêtre de création d'un instantané nommé s01-lab-initial | Snapshot se dit **Instantané** dans l'interface française : VM → *Instantanés* → *Créer un instantané*.
pve-snapshots.png | Liste des instantanés de la VM | La liste : le snapshot, puis *MAINTENANT*, l'état actuel de la machine.
:::

:::attention Le nom doit commencer par une lettre
Proxmox refuse `01-lab-initial` : le champ devient rouge et le bouton reste gris. Nos snapshots commencent donc par **s**, comme *séance* : `s01-…`, `s02-…`. Pas d'espace ni d'accent dans le nom ; la description, elle, est libre.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Pensez à qui possède encore une copie de la clé, et à ce qu'on peut ouvrir avec si un des deux labs est compromis.
2. Relisez la partie B.2 : qui fournit le pilote VirtIO, et à quel moment ?
3. Il y en a un visible dans le Résumé, un quand on arrête la VM, un pendant une sauvegarde.
4. Que manque-t-il sur votre réseau pour distribuer des adresses ? Et voulez-vous qu'un serveur change d'adresse ?
5. Regardez le bloc `location = /basic_status` dans le script d'installation : qui est autorisé ?
6. Votre PC connaît-il une route vers `10.20.N.0/24` ? Quel port du serveur Proxmox avez-vous ouvert, et vers qui mène-t-il ?
7. Qui a besoin de qui pour démarrer correctement ? Commencez par la machine qui donne les noms.
:::

@@ fin dépannage

:::defi Défi : un serveur de plus, sans la fiche (30 min)
Fermez cette page. Avec l'aide-mémoire et votre journal de bord seulement, créez une VM Debian 13 `N99`, nom `test-lnx-01`, adresse `10.20.N.99`, 1 cœur, 1 Gio de mémoire, 8 Gio de disque.

**C'est réussi si :**

- son adresse apparaît dans le Résumé de Proxmox ;
- vous l'ouvrez en SSH depuis votre PC, par clé, en rebondissant par sup-lnx-01 ;
- la connexion par mot de passe est refusée ;
- elle a un snapshot, puis vous la supprimez proprement (le numéro `N99` resservira à la séance 10).

Notez combien de fois vous avez rouvert la fiche, et pour quoi : c'est exactement ce qu'il vous reste à réviser.
:::
