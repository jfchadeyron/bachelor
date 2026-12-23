@@ fin ce-que-vous-construisez

:::comprendre Les trois choses qu'OpenTofu compare sans arrêt
| | Où | Qui l'écrit |
|---|---|---|
| Ce que **je veux** | vos fichiers `*.tf` | vous |
| Ce que **je crois avoir** | `terraform.tfstate` (l'état) | OpenTofu |
| Ce qui **existe vraiment** | le cluster Proxmox | tout le monde, y compris le collègue pressé |

`tofu plan` lit les trois et annonce ce qu'il faut faire pour que la réalité rejoigne le code. Le reste du TP consiste à faire bouger **une** de ces trois choses à la fois, et à lire le plan :

- vous changez le code (F.1) ;
- quelqu'un change la réalité (F.2) ;
- vous perdez l'état (partie G).
:::

@@ code 4

:::ecran pve-01 | lab 9
$ pveum user token add tofu@pve opentofu --privsep 0 --comment "OpenTofu, BLOC 3"
│ full-tokenid │ tofu@pve!opentofu                    │   <<1>>
│ value        │ fcc6a148-a379-…                      │   <<2>>
---
1. L'**identité** du jeton : le compte, puis `!`, puis le nom du jeton.
2. Le **secret**, affiché une seule fois. Dans le fichier, on écrit les deux, séparés par `=`.
:::

@@ code 7

:::ecran ctl-lnx-01 | lab 9
$ curl -sk -H "Authorization: PVEAPIToken=$TF_VAR_pve_jeton" https://10.20.9.61:8006/api2/json/version ; echo
{"data":{"version":"9.3.1","repoid":"4cbab754a7da645d","release":"9.3"}}   <<1>>
$ curl -sk -o /dev/null -w "%{http_code}\n" -X POST … --data-urlencode "userid=pirate@pve" …/access/users
403   <<2>>
---
1. Le jeton est reconnu.
2. **403 est le bon résultat.** Un droit ne se prouve pas seulement par ce qu'il permet, mais par ce qu'il refuse.
:::

@@ code 11

:::comprendre `for_each`, sur un exemple plus petit
```
for_each = { "app-01" = { octet = 81 }, "app-02" = { octet = 82 } }
```

OpenTofu crée **une ressource par entrée**. À chaque tour, `each.key` vaut `"app-01"` puis `"app-02"`, et `each.value` contient le reste. `vm_id = 100 + each.value.octet` donne donc 181, puis 182.

Chaque VM est rangée sous son **nom** : `…vm.app["app-01"]`. C'est ce qui permettra, en F.4, de retirer une VM sans toucher aux autres.
:::

@@ code 14

:::ecran ctl-lnx-01 | lab 9, un plan de près de 300 lignes : que lire ?
$ tofu plan -out=plan.tfplan
  # proxmox_virtual_environment_vm.app["app-01"] will be created   <<1>>
  + resource "proxmox_virtual_environment_vm" "app" {
      + node_name                            = "pve-01"
      + mac_addresses                        = (known after apply)   <<2>>
      …
              + ipv4 {
                  + address = "10.20.9.81/24"   <<3>>
…
Plan: 2 to add, 0 to change, 0 to destroy.   <<4>>
---
1. Une ligne `#` par ressource : commencez par ne lire que celles-là (`tofu plan | grep "#"`).
2. Ce qu'OpenTofu ne connaîtra qu'une fois la VM créée.
3. Vos valeurs. Vérifiez votre numéro.
4. **La ligne la plus importante.** Lisez-la en premier : le troisième nombre doit être celui que vous attendez.
:::

:::comprendre Les symboles d'un plan
| Symbole | Sens | Réflexe |
|---|---|---|
| `+` | créer | normal au début |
| `~` | modifier sur place | un redémarrage est-il possible ? |
| `-` | détruire | **stop** : est-ce voulu ? |
| `-/+` | détruire **puis** recréer | **stop** : que contient cette ressource ? |
:::

@@ code 15

:::capture cloud-prive.png | Le cluster vu depuis l'interface, avec app-01 et app-02 et leurs étiquettes | Les deux VM dans l'interface. Les pastilles de couleur sont les étiquettes `hexalog` et `opentofu` : d'un coup d'œil, on sait qu'on ne les modifie pas à la main.
:::

@@ code 19

:::ecran ctl-lnx-01 | lab 9
$ tofu plan -out=plan.tfplan
  # proxmox_virtual_environment_vm.app["app-02"] will be updated in-place
      ~ memory {
          ~ dedicated      = 768 -> 1024
        }
Plan: 0 to add, 1 to change, 0 to destroy.
$ tofu apply plan.tfplan
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.
$ ssh sysadmin@10.20.9.82 "free -m | grep Mem ; uptime"
ssh: connect to host 10.20.9.82 port 22: No route to host   <<1>>
---
1. Trop tôt ! La VM redémarre. C'est la raison du `sleep 45`. Si cela ne suffit pas, attendez encore un peu et recommencez.
:::

@@ code 20

:::ecran ctl-lnx-01 | lab 9, après la modification à la main
  ~ resource "proxmox_virtual_environment_vm" "app" {
      ~ on_boot                              = false -> true   <<1>>
      ~ memory {
          ~ dedicated      = 1536 -> 768
        }
Plan: 0 to add, 1 to change, 0 to destroy.
---
1. À lire « ce qui **est** → ce qui **sera** ». La valeur de gauche est celle du collègue, celle de droite est la vôtre.
:::

:::capture vm-options.png | Page Options d'une VM : Démarrer à l'amorçage | Le réglage à modifier : **Options** → **Démarrer à l'amorçage**.
:::

@@ fin f.3

:::comprendre « REMOTE HOST IDENTIFICATION HAS CHANGED » : alerte ou pas ?
SSH se souvient de la clé de chaque serveur. Une clé différente à la même adresse a deux explications possibles :

1. la machine a été **réinstallée** (c'est votre cas : vous venez de le faire, à l'instant) ;
2. quelqu'un s'est **mis à sa place** pour lire votre session.

La bonne question n'est pas « quelle commande efface le message ? » mais « **ai-je une raison de m'attendre à ce changement ?** ». Si non, on ne se connecte pas, et on appelle un collègue.
:::

@@ fin f.4

:::ecran ctl-lnx-01 | lab 9, au retrait de `app-03`
  # proxmox_virtual_environment_vm.app["app-03"] will be destroyed
  # (because key ["app-03"] is not in for_each map)   <<1>>
Plan: 0 to add, 0 to change, 1 to destroy.
---
1. OpenTofu donne la raison. Lisez-la avant de répondre `yes`.
:::

@@ code 25

:::danger Le fichier de plan contient votre jeton
`plan.tfplan` est une archive. Ouvrez-la (`python3 -m zipfile -l plan.tfplan`) : elle contient la configuration, l'état **et la valeur des variables**, jeton compris. `sensitive = true` le masque à l'écran, pas dans ce fichier.

`git check-ignore` doit donc afficher **deux** lignes, une pour l'état et une pour le plan. S'il n'en affiche qu'une, ajoutez `*.tfplan` à `~/hexalog/.gitignore` tout de suite.
:::

@@ code 26

:::ecran ctl-lnx-01 | lab 9
$ tofu plan 2>&1 | grep "Plan:"
Plan: 2 to add, 0 to change, 0 to destroy.   <<1>>
$ mv /tmp/etat-de-cote.tfstate terraform.tfstate
$ tofu plan | tail -1
No changes. Your infrastructure matches the configuration.
---
1. Les VM existent, mais OpenTofu a perdu la mémoire : il veut les créer une seconde fois.
:::

@@ code 31

:::ecran ctl-lnx-01 | lab 9
$ head -c 300 terraform.tfstate ; echo
{"serial":7,"lineage":"484bec59-…","meta":{"key_provider.pbkdf2.cle":"eyJzYWx0Ijo…"},"encrypted_data":"tcncG1s93xOEQ6B3hWw93rs…   <<1>>
$ grep -c ssh-ed25519 terraform.tfstate
0
$ TF_VAR_phrase_etat=mauvaise-phrase-de-passe tofu plan
Error message: failed to write backup file: decryption failed for all provided methods   <<2>>
---
1. `encrypted_data` : illisible sans la phrase. Le numéro de série et le « sel » restent en clair, c'est normal.
2. Aucune porte de secours. Tant que le bloc `fallback` est là, OpenTofu affiche aussi un avertissement *Unencrypted method configured* : c'est lui qui vous rappelle de le retirer.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Que peut faire quelqu'un qui trouve un jeton `root` ? Et le jeton de `tofu@pve` ? Cherchez `pveum user token remove`.
2. Avez-vous écrit l'ordre quelque part ? Regardez quelles ressources en citent d'autres.
3. « Sur place » parle de la VM (on ne la détruit pas), pas de son **système**.
4. Dans un cas, qui sait pourquoi le changement a été fait ? Que dit `git log` ?
5. Qu'est-ce qui a été détruit en même temps que le disque ?
6. Avec `count`, les VM s'appellent `[0]`, `[1]`, `[2]`. Retirez la deuxième : que devient le numéro de la troisième ?
7. Peut-il être dans Git ? Peut-on lancer deux `apply` en même temps ? Cherchez « backend » dans le cours.
:::

@@ fin dépannage

:::info Deux messages que vous rencontrerez
- `var.pve_jeton  Enter a value:` et rien ne bouge : OpenTofu attend le jeton au clavier. `Ctrl+C`, puis `source ~/.config/hexalog/proxmox.env`.
- `Error acquiring the state lock` : un autre `tofu` tourne déjà, peut-être dans une autre fenêtre. Trouvez-le (`pgrep -a tofu`) et terminez-le proprement. N'utilisez `-lock=false` en aucun cas : deux écritures en même temps abîmeraient l'état.
:::

:::defi Défi : lire un plan plus vite que l'erreur
Un camarade modifie vos fichiers `.tf` pendant que vous ne regardez pas : **une** modification utile, et **une** qui ferait perdre des données (changer `vm_id`, renommer une VM, changer le stockage du disque…). Vous n'avez droit qu'à `tofu plan`.

**C'est réussi si :**

- vous trouvez les deux modifications sans ouvrir les fichiers ;
- vous dites laquelle est dangereuse, et quel mot du plan vous l'a dit ;
- vous remettez le code en ordre avec `git diff` puis `git restore`, et le plan redevient vide.
:::
