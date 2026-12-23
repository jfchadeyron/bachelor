@@ code 3

:::ecran ctl-lnx-01 | lab 9
$ ansible-inventory --graph
@all:
  |--@ungrouped:
  |--@web:
  |  |--app-01
  |--@bdd:
  |  |--app-02
$ ansible all -m ping
app-01 | SUCCESS =>
    changed: false
    ping: pong   <<1>>
---
1. Ce `ping` n'est pas la commande réseau. Ansible s'est connecté en SSH, a lancé un petit programme Python et a lu sa réponse. `pong` prouve donc trois choses : l'adresse, la clé et Python.
:::

:::info Si vous obtenez « Host key verification failed »
Ansible refuse un serveur dont il ne connaît pas l'empreinte, et il ne pose pas la question. Connectez-vous une fois à la main : `ssh -o StrictHostKeyChecking=accept-new sysadmin@10.20.N.81 hostname` (et `.82`).
:::

@@ code 4

:::comprendre Ce que disent les trois mots, et ce qu'ils ne disent pas
| Réponse | Sens |
|---|---|
| `CHANGED` | la machine **a été modifiée**, ou le module ne sait pas (cas de `command` et `shell`) |
| `SUCCESS` (ou `ok`) | c'était déjà dans l'état voulu, rien n'a été fait |
| `FAILED` | la tâche a échoué |
| `UNREACHABLE` | Ansible n'a même pas pu se connecter |

`uptime` répond `CHANGED` alors qu'il ne modifie rien : Ansible ne peut pas deviner ce que fait une commande. Le module `apt`, lui, **compare** avant d'agir. C'est cela, l'idempotence : on décrit un **état** (« `tree` est installé »), pas une **action** (« installe `tree` »).
:::

@@ code 8

:::comprendre Le durcissement SSH : chaque ligne contre quoi ?
| Réglage | Ce qu'il empêche |
|---|---|
| `PermitRootLogin no` | l'attaque du seul compte dont le nom est connu d'avance |
| `PasswordAuthentication no` | les milliers d'essais de mots de passe par jour (vus au BLOC 2) |
| `MaxAuthTries 3`, `LoginGraceTime 30` | les essais en rafale, les connexions laissées ouvertes |
| `X11Forwarding no` | une fonction inutile sur un serveur |
| `AllowUsers …` | qu'un compte créé pour un service puisse se connecter |
:::

@@ code 10

:::ecran ctl-lnx-01 | lab 9, la simulation
$ ansible-playbook socle.yml --check --limit app-01
TASK [Fuseau horaire] ************
changed: [app-01]
…
TASK [Pare-feu : SSH autorisé depuis le poste de contrôle] ************
fatal: [app-01]: FAILED! =>
    msg: 'Failed to find required executable "ufw" in paths: …'   <<1>>
PLAY RECAP ************
app-01     : ok=6    changed=5    unreachable=0    failed=1
---
1. Attendu : en simulation, le paquet `ufw` n'a pas été installé, donc la tâche suivante ne le trouve pas. Tout le reste est une vraie prévision.
:::

:::ecran ctl-lnx-01 | lab 9, l'application
$ ansible-playbook socle.yml --limit app-01
…
RUNNING HANDLER [Recharger SSH] ************   <<1>>
changed: [app-01]
PLAY RECAP ************
app-01     : ok=9    changed=7    unreachable=0    failed=0
$ ssh sysadmin@10.20.9.81 hostname
Hexalog - app-01 (web)
Accès réservé aux administrateurs d'Hexalog. Toute connexion est journalisée.   <<2>>
app-01
---
1. Le gestionnaire passe **à la fin**, une seule fois, et seulement parce qu'une tâche l'a prévenu (`notify`).
2. La bannière, avec le nom et le groupe remplis par le modèle Jinja.
:::

@@ code 13

:::ecran ctl-lnx-01 | lab 9, l'audit (`--check --diff`)
TASK [Durcissement de SSH] ************
 PermitRootLogin no
-PasswordAuthentication yes   <<1>>
+PasswordAuthentication no    <<2>>
 KbdInteractiveAuthentication no
changed: [app-02]
PLAY RECAP ************
app-01     : ok=8    changed=0
app-02     : ok=9    changed=2   <<3>>
---
1. `-` : ce qui est sur le serveur (la modification du collègue).
2. `+` : ce que dit le code.
3. Deux changements : le fichier, et le rechargement de SSH qui en découle.
:::

:::astuce Un audit de sécurité en une ligne
`ansible-playbook socle.yml --check --diff`, lancé chaque matin, dit quels serveurs se sont écartés de la politique, et sur quelle ligne. Sur 2 serveurs ou sur 200, c'est la même commande.
:::

@@ fin partie-e

:::exemple Deux lignes d'une bonne recette
| Exigence | Commande | Attendu | Obtenu |
|---|---|---|---|
| Pas de mot de passe en SSH | `ssh -o PubkeyAuthentication=no -o PreferredAuthentications=password sysadmin@10.20.9.81` | refus | `Permission denied (publickey).` |
| SSH fermé hors du poste de contrôle | depuis `pve-01` : `timeout 5 bash -c '</dev/tcp/10.20.9.81/22'` | fermé | `fermé`, après 5 s |

La colonne *Obtenu* contient ce qui s'est **affiché**, copié tel quel. « OK » ne prouve rien.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Par où passe Ansible pour appliquer la tâche suivante ?
2. Qui prévient le gestionnaire ? Cette tâche-là a-t-elle changé quelque chose, quand vous n'avez modifié que la bannière ?
3. Regardez la ligne `validate:` de la tâche. À quel moment la vérification a-t-elle lieu : avant ou après la mise en place du fichier ? Votre message ressemblera à `Bad configuration option: PermitRootLogn`.
4. Comptez les fichiers à modifier. (Un seul.)
5. Reprenez la liste du contexte, puis ce que le BLOC 2 exigeait : journaux, supervision, heure, comptes.
6. Lequel des deux outils connaît la VM vue **de l'extérieur** ? Lequel voit **l'intérieur** ?
:::

@@ fin dépannage

:::defi Défi : le troisième serveur en dix minutes
Demandez une VM de plus à OpenTofu (`app-03`, adresse `.83`), ajoutez-la à l'inventaire dans un nouveau groupe, et rendez-la conforme. Puis prolongez le socle d'une exigence de votre choix (par exemple : interdire à tout compte de service d'ouvrir une session, ou envoyer les journaux à `sup-lnx-01`).

**C'est réussi si :**

- le premier passage donne des `changed`, le second `changed=0` sur les trois serveurs ;
- votre nouvelle tâche a un nom en français qui dit l'**état** voulu, pas l'action ;
- la recette contient une ligne qui prouve la nouvelle exigence ;
- `app-03` est retirée par OpenTofu à la fin, et l'inventaire est à jour.
:::
