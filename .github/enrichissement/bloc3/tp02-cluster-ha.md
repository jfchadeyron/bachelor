@@ code 0

:::ecran ctl-lnx-01 | lab 9
$ ssh root@10.20.9.61 pvecm status | grep -E "Quorate|Total votes|Nodes"
Nodes:            3
Quorate:          Yes
Total votes:      3
:::

@@ fin b.1

:::comprendre La ligne de `/etc/exports`
`/srv/partage  10.20.N.61(rw,sync,no_subtree_check,no_root_squash)`

| Morceau | Rôle |
|---|---|
| `/srv/partage` | le dossier offert |
| `10.20.N.61(…)` | à qui, et **sans espace** avant la parenthèse : avec un espace, les options s'appliqueraient au monde entier |
| `rw` | lecture et écriture |
| `sync` | l'écriture est confirmée une fois sur le disque, pas avant |
| `no_root_squash` | le `root` du nœud reste `root` ici. Normalement on l'évite ; Proxmox en a besoin, d'où la liste limitée à trois adresses |
:::

@@ code 4

:::captures
nfs-type.png | Assistant d'ajout de stockage, type NFS repéré | **Ajouter** ouvre d'abord la liste des types : choisissez **NFS** (1), puis **Suivant**.
nfs-general.png | Assistant d'ajout de stockage NFS rempli : ID, serveur, export, contenu | L'onglet *Général* rempli. Si la liste *Export* reste vide, le problème est sur `ctl-lnx-01` : `sudo exportfs -v`.
:::

:::comprendre Pourquoi un stockage partagé ?
Si le disque de la VM est **dans** `pve-02`, et que `pve-02` tombe, plus personne ne peut lire ce disque : la VM est perdue jusqu'à la réparation. S'il est sur un stockage que les trois nœuds voient, un autre nœud peut démarrer la VM. Même raison pour la migration à chaud : on ne déplace que la mémoire, pas le disque.
:::

@@ code 7

:::ecran pve-01 | lab 9 (extrait)
$ qm config 9000
boot: order=scsi0
ciuser: sysadmin
cpu: x86-64-v2-AES
ide2: partage:9000/vm-9000-cloudinit.qcow2,media=cdrom   <<1>>
ipconfig0: ip=dhcp
name: tpl-debian13
scsi0: partage:9000/base-9000-disk-0.raw,discard=on,size=3G   <<2>>
sshkeys: ssh-ed25519%20AAAAC3Nza…   <<3>>
template: 1   <<4>>
---
1. Le « CD » de cloud-init, avec les consignes de premier démarrage.
2. Le disque, sur `partage` et non sur `local`. Son nom a changé : `base-…`, il est maintenant en lecture seule.
3. La clé **publique** du poste de contrôle (les espaces sont écrits `%20`).
4. Ce n'est plus une VM : on ne peut plus la démarrer, seulement la cloner.
:::

@@ code 9

:::ecran ctl-lnx-01 | lab 9
$ ssh -o StrictHostKeyChecking=accept-new sysadmin@10.20.9.80 "hostname ; cloud-init status --wait ; df -h / | tail -1"
web-ha
status: done   <<1>>
/dev/sda1       2.8G  599M  2.1G  23% /
$ curl http://10.20.9.80/
Intranet de secours Hexalog
---
1. La mise à jour du premier démarrage est finie, `apt` est libre. Sans cette attente : `Could not get lock /var/lib/apt/lists/lock`.
:::

@@ code 11

:::capture migrer.png | Fenêtre Migrer de la VM 180 : nœud cible pve-02, mode en ligne | La fenêtre **Migrer** : *Mode : En ligne* veut dire que la VM continue de tourner.
:::

:::ecran Journal de la migration (extrait d'un essai, vos chiffres seront différents)
starting migration of VM 180 to node 'pve-03' (10.20.9.63)
starting online/live migration on unix:/run/qemu-server/180.migrate
migration active, transferred 390.6 MiB of 768.8 MiB VM-state, 604.4 MiB/s   <<1>>
average migration speed: 384.4 MiB/s - downtime 35 ms   <<2>>
migration completed, transferred 595.0 MiB VM-state
migration finished successfully (duration 00:00:09)   <<3>>
---
1. *VM-state* : la **mémoire**. Le disque n'apparaît nulle part, il n'a pas bougé.
2. La pause réelle : 35 millisecondes. Pendant cet essai, la mesure continue a montré **une** ligne `000`.
3. La durée totale de l'opération : neuf secondes, pendant lesquelles l'intranet répondait.
:::

:::comprendre Durée et interruption ne sont pas la même chose
La mémoire est copiée pendant que la VM travaille. Les pages modifiées entre-temps sont recopiées, et ainsi de suite, jusqu'à ce qu'il en reste très peu. Alors seulement, la VM est figée, le reliquat copié, et elle repart de l'autre côté. **Durée** : neuf secondes. **Interruption** : 35 ms. C'est ce second chiffre qui intéresse la direction.
:::

@@ code 14

:::capture ha-ajouter.png | Fenêtre Ajouter une ressource HA : VM, redémarrages, déménagements, état | *Redémarrages* : combien d'essais sur le même nœud. *Déménagements* : combien d'essais sur un autre. *État de la demande* `started` : « je veux qu'elle tourne ».
:::

:::ecran ctl-lnx-01 | lab 9, une minute après
$ ssh root@10.20.9.61 "ha-manager status"
quorum OK
master pve-02 (active, …)   <<1>>
fencing armed (CRM watchdog active)
lrm pve-01 (idle, watchdog standby, …)
lrm pve-03 (active, watchdog active, …)   <<2>>
service vm:180 (pve-03, started)   <<3>>
---
1. Le nœud qui décide en ce moment. S'il tombe, un autre prend sa place.
2. Le nœud qui porte la VM est sous surveillance : s'il perd le cluster, son *watchdog* le redémarre de force.
3. Votre ressource, le nœud où elle est, son état.
:::

@@ code 16

:::ecran Chronologie d'une vraie coupure (essai du lab 9, pve-03 arrêté brutalement à 8:07:21)
8:07:15   vm:180 (pve-03, started)      mesure : 200
8:07:23                                 mesure : 000   <<1>>
8:07:46   lrm pve-03 (old timestamp - dead?)   <<2>>
8:08:29   vm:180 (pve-03, fence)   <<3>>
8:09:28   vm:180 (pve-01, starting)   <<4>>
8:09:39   vm:180 (pve-01, started)
8:10:37                                 mesure : 200   <<5>>
---
1. L'intranet ne répond plus.
2. Le nœud ne donne plus de nouvelles. Est-il mort, ou seulement débranché du réseau ?
3. Le cluster attend d'être **certain** qu'il est arrêté. C'est l'étape la plus longue.
4. Alors seulement, la VM démarre ailleurs.
5. Le temps que Debian et nginx démarrent. Coupure totale : 3 min 14 s dans cet essai (maquette lente).
:::

:::exemple Calculer la coupure sans se tromper
Le journal contient une ligne toutes les deux secondes. La coupure va du **premier** `000` au **premier** `200` qui suit :

`awk '{ if ($2 != p) { print ; p = $2 } }' ~/hexalog/docs/mesure-panne-ha.log`

Cette commande n'affiche que les lignes où le code **change** : trois lignes au lieu de deux cents.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Où sont les disques des VM ? Que se passe-t-il si vous éteignez **cette** machine ?
2. Relisez le journal : le mot *disk* y apparaît-il ? Et *VM-state* ?
3. Reprenez la chronologie : détection, certitude, redémarrage, démarrage du système. Laquelle dure le plus ?
4. La VM a-t-elle « continué » ou « redémarré » ? Que devient ce qui n'était que dans la mémoire ou à moitié tapé dans le navigateur ?
5. Imaginez que `pve-03` ne soit que **débranché du réseau**, et que la même VM tourne aux deux endroits, sur le même disque.
6. Si les deux moitiés d'un cluster coupé en deux pouvaient écrire, laquelle aurait raison à la fin ?
:::

@@ fin dépannage

:::defi Défi : la maintenance que personne ne remarque
Vous devez redémarrer **les trois nœuds**, l'un après l'autre, sans que `web-ha` ne s'arrête. Écrivez la procédure d'abord, faites-la relire, puis exécutez-la avec la mesure continue en marche.

**C'est réussi si :**

- la mesure ne montre que quelques `000` isolés, jamais deux de suite ;
- à aucun moment deux nœuds ne sont arrêtés en même temps, et vous savez dire pourquoi c'est interdit ;
- votre procédure dit comment vérifier que l'on peut passer au nœud suivant.
:::
