@@ fin ce-que-vous-construisez

:::comprendre Trois étages, à ne pas confondre
Dans ce TP, une même machine physique en contient d'autres, qui en contiennent d'autres. Quand une adresse ou un mot de passe ne marche pas, la première question est : **à quel étage suis-je ?**

| Étage | Ce que c'est | Où vous vous connectez | Qui y tourne |
|---|---|---|---|
| 1 | le serveur du lycée | `https://PROXMOX:8006`, avec votre compte | vos VM : `ctl-lnx-01`, `pve-01`, `pve-02`, `pve-03` |
| 2 | votre cluster, dans ces trois VM | `https://localhost:8061` à `8063`, compte `root` | les VM du cluster : `web-ha`, `app-01`, `app-02` (TP 2 et 5) |
| 3 | ces VM-là | `ssh sysadmin@10.20.N.8x`, depuis `ctl-lnx-01` | l'intranet |

« Arrêter `pve-02` » se fait à l'étage 1. « Migrer `web-ha` » se fait à l'étage 2.
:::

@@ fin b.2

:::comprendre Modèle, clone, cloud-init : qui fait quoi ?
- Le **modèle** est un disque déjà installé, sans nom, sans compte, sans adresse.
- Le **clone** en est une copie. Deux clones du même modèle seraient deux machines identiques, donc inutilisables ensemble.
- **cloud-init** tourne au premier démarrage et rend le clone unique. Il lit ses consignes sur un petit lecteur de CD virtuel, que Proxmox a fabriqué à partir de l'onglet *Cloud-Init*. C'est le rôle du bouton **Régénérer l'image** : sans lui, le CD contient encore les anciennes consignes.
:::

@@ code 3

:::attention Pourquoi `cloud-init status --wait` ?
Au premier démarrage, Proxmox demande aussi à cloud-init de **mettre le système à jour**. Pendant ce temps, `apt` est verrouillé. Si vous allez trop vite, vous obtenez :

```
Error: Could not get lock /var/lib/apt/lists/lock. It is held by process 703 (apt-get)
```

Ce n'est pas une panne : un autre programme installe des paquets. `cloud-init status --wait` attend qu'il ait fini (quelques minutes, une ligne de points). N'effacez jamais un fichier de verrou à la main.
:::

@@ code 7

:::comprendre Ce que ce `.gitignore` protège
| Ligne | Ce qu'elle écarte | Ce qui s'y trouverait en clair |
|---|---|---|
| `*.tfstate` | l'état d'OpenTofu (TP 5) | tous les attributs, mots de passe compris |
| `*.tfplan` | les plans enregistrés (TP 5) | les variables, **jeton d'API compris** |
| `.env` | les variables de Compose (TP 3) | le mot de passe de la base |
| `*.pem`, `secrets*` | clés et secrets | tout est dit dans le nom |

Écrivez-le **avant** le premier commit. Un secret déjà commité reste dans l'historique, même si vous supprimez le fichier ensuite : la seule vraie réparation est de **changer** le secret.
:::

@@ fin c.1

:::comprendre Pourquoi le type de processeur `host` est indispensable ici
Une VM voit normalement un processeur générique, sans les instructions qui servent à créer des VM (`vmx` chez Intel, `svm` chez AMD). Or `pve-01` est elle-même un hyperviseur. Avec `host`, elle voit le vrai processeur, avec ces instructions. C'est la **virtualisation imbriquée** ; la partie E la vérifie avec `grep -c -E 'vmx|svm' /proc/cpuinfo` (un nombre supérieur à 0).
:::

@@ fin partie-f

:::captures
cluster-vide.png | Centre de données, page Grappe de serveurs, avec les boutons Créer et Rejoindre | **Avant.** Dans l'interface en français, le cluster s'appelle « grappe de serveurs ».
cluster-creer.png | Fenêtre de création : nom hexalog-9 et réseau Link 0 | Sur `pve-01` : le nom et l'adresse du *Link 0*. Le lab 9 est pris pour exemple.
cluster-jonction.png | Fenêtre d'information de jonction avec adresse, empreinte et texte à copier | Sur `pve-01` : **Copier l'information**. Ce long texte contient l'adresse et l'empreinte du nœud, pas de mot de passe.
cluster-rejoindre.png | Fenêtre de jonction sur pve-02, avec le mot de passe et le Link 0 | Sur `pve-02` : collez, puis tapez le mot de passe `root` **de pve-01**. Dans *Link 0*, choisissez l'adresse de `pve-02`.
:::

:::capture cluster-trois-noeuds.png | Le cluster hexalog-9 avec ses trois nœuds, un vote chacun | **Après.** Trois nœuds, un vote chacun. À gauche, les trois sont visibles depuis n'importe lequel : il n'y a pas de « chef ».
:::

:::ecran ctl-lnx-01 | lab 9
$ ssh root@10.20.9.61 pvecm status
Name:             hexalog-9
…
Quorate:          Yes   <<1>>
…
Expected votes:   3
Total votes:      3
Quorum:           2     <<2>>
---
1. Le cluster a la majorité : il accepte les changements.
2. Il faut **deux** votes sur trois. On peut donc perdre un nœud, pas deux.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Que contenait `ctl-lnx-01` juste après le clonage, et qu'avez-vous trouvé en vous connectant ? Cherchez un lecteur `cloudinit` dans l'onglet *Matériel*.
2. Combien de temps a pris chaque méthode ? Laquelle pourrait-on répéter cent fois sans personne devant l'écran ?
3. Qui saisirait la phrase, à 3 h du matin, si un programme utilise la clé ? Et que donnent les droits affichés par `ls -l ~/.ssh/` ?
4. Qu'est-ce qui rend un Proxmox installé unique (nom, adresse, certificats, clés SSH) ? Que se passerait-il avec trois exemplaires ?
5. Relisez l'encadré sur le processeur `host`, puis la première ligne du dépannage sur l'installeur.
6. Débranchez chaque élément en pensée : un nœud, `ctl-lnx-01`, le commutateur, **le serveur du lycée**. Lequel arrête tout ?
:::

@@ fin dépannage

:::defi Défi : la carte de l'infrastructure, de mémoire
Fermez cette page. Sur une feuille, dessinez les trois étages, vos machines, leurs adresses, et le chemin d'une connexion depuis votre PC jusqu'à `pve-02`. Puis essayez votre carte : un camarade l'utilise, sans autre aide, pour afficher le nom de `pve-03`.

**C'est réussi si :**

- il y arrive du premier coup ;
- votre carte distingue le serveur du lycée et votre cluster ;
- vous pouvez expliquer pourquoi `https://localhost:8061` fonctionne alors que Proxmox ne tourne pas sur votre PC.
:::
