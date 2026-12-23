@@ fin ce-que-vous-construisez

:::comprendre Où ranger quoi ? La carte d'un projet Ansible
| Dossier | Ce qu'on y met | Exemple ici |
|---|---|---|
| `inventaire.yml` | **qui** | `app-01` dans `web`, `app-02` dans `bdd` |
| `site.yml` | **quel rôle pour qui** | `bdd` reçoit le rôle `base` |
| `group_vars/all/` | les valeurs communes à tous | le réseau, le nom de la base |
| `roles/X/defaults/` | les valeurs par défaut du rôle | la version de PHP |
| `roles/X/tasks/` | **ce qu'il faut obtenir** | paquets, fichiers, services |
| `roles/X/templates/` | les fichiers à trous (`{{ … }}`) | la configuration de nginx |
| `roles/X/files/` | les fichiers copiés tels quels | `index.php` |
| `roles/X/handlers/` | ce qu'on fait **si** quelque chose a changé | redémarrer PHP-FPM |

Une valeur écrite à deux endroits ? `group_vars` l'emporte sur `defaults`.
:::

@@ code 6

:::attention Pourquoi la tâche « Premier démarrage terminé » ?
Une VM qui vient de naître met son système à jour, et `apt` est verrouillé pendant ce temps (vous l'avez vu aux TP 1 et 2). Sans cette tâche, `site.yml` fonctionne sur des serveurs en place, mais échoue le jour où l'on reconstruit tout, c'est-à-dire **le jour du sinistre**. Le code de retour 2 signifie « terminé, avec des avertissements » : on l'accepte.
:::

@@ code 7

:::ecran ctl-lnx-01 | lab 9
$ ansible-playbook site.yml
TASK [socle : Durcissement de SSH] ************   <<1>>
ok: [app-01]
ok: [app-02]
…
PLAY RECAP ************
app-01     : ok=10   changed=0    unreachable=0    failed=0
app-02     : ok=10   changed=0    unreachable=0    failed=0
---
1. Le nom du rôle apparaît maintenant devant celui de la tâche. À part cela, rien ne doit changer : `changed=0` est la preuve que le rangement n'a rien cassé.
:::

:::astuce Erreur la plus fréquente ici : le décalage
Dans `roles/socle/tasks/main.yml`, chaque `- name:` doit commencer **tout à gauche**. Pour ne pas le faire à la main : `sed 's/^    //'` retire quatre espaces au début de chaque ligne. Message typique si c'est mal fait : `A malformed block was encountered`.
:::

@@ code 11

:::ecran ctl-lnx-01 | lab 9
$ cat group_vars/all/coffre.yml | head -3
$ANSIBLE_VAULT;1.1;AES256   <<1>>
33333730343937636131303032393566386338396432656433343039636134363232313938313865
…
$ ansible-vault view group_vars/all/coffre.yml
vault_db_motdepasse: gHcGBFWo…
---
1. Cette première ligne est votre test : si elle n'y est pas, le fichier est en clair, et il ne doit **pas** partir dans Git.
:::

:::comprendre Pourquoi deux variables pour un seul mot de passe ?
`db_motdepasse: "{{ vault_db_motdepasse }}"` : la première, lisible, dit **à quoi elle sert et où elle est définie** ; la seconde, dans le coffre, porte la valeur. En cherchant `db_motdepasse` dans le projet, un collègue trouve tout de suite qu'elle vient du coffre, sans avoir à le déchiffrer.
:::

@@ code 18

:::ecran ctl-lnx-01 | lab 9
$ ansible bdd -b -a "mariadb -e \"SELECT user, host FROM mysql.user; SELECT COUNT(*) FROM intranet.expeditions;\""
User        Host
intranet    10.20.9.81   <<1>>
mariadb.sys localhost
mysql       localhost
root        localhost
COUNT(*)
8
$ ansible bdd -b -a "ss -ltnp" | grep 3306
LISTEN 0   80   10.20.9.82:3306   0.0.0.0:*   users:(("mariadbd",…))   <<2>>
---
1. Ce compte n'existe que **vu depuis** l'adresse du serveur web. Le même nom, depuis une autre machine, serait refusé.
2. L'adresse du serveur, pas `0.0.0.0` : MariaDB n'écoute pas partout.
:::

:::info Si vous lisez « 'vault_db_motdepasse' is undefined »
Le coffre n'est pas lu : est-il bien dans `group_vars/all/` (un dossier), et `ansible.cfg` contient-il `vault_password_file` ? Avec `no_log: true`, le détail est masqué : c'est le prix à payer pour ne pas afficher un mot de passe.
:::

@@ code 26

:::ecran ctl-lnx-01 | lab 9
$ ansible-playbook site.yml | tail -4
app-01     : ok=23   changed=0    …   failed=0
app-02     : ok=18   changed=0    …   failed=0   skipped=1   <<1>>
$ curl -s http://10.20.9.81/sante.php
BASE-OK expeditions=8
$ curl -s -o /dev/null -w "db.php : %{http_code}\n" http://10.20.9.81/db.php
db.php : 403
$ ansible web -b -a "ls -l /etc/php/8.4/fpm/pool.d/"
-rw------- 1 root root 512 23 déc.  07:49 intranet.conf   <<2>>
---
1. La tâche sautée est l'import des données de départ : la base existait déjà. C'est exactement ce que l'on veut.
2. `600`, propriétaire `root` : ce fichier contient le mot de passe.
:::

@@ code 31

:::ecran ctl-lnx-01 | lab 9
$ cd ~/hexalog && git diff ansible/inventaire.yml
-# Les serveurs d'Hexalog, rangés par groupes
+# Généré par OpenTofu à partir de proxmox/inventaire.tftpl : ne pas modifier à la main
 all:
+  vars:
+    ansible_ssh_common_args: "-o StrictHostKeyChecking=accept-new"   <<1>>
   children:
-    web:
     bdd:   <<2>>
---
1. Accepte la clé d'une machine **jamais vue**, mais refuse toujours une clé qui a **changé** : d'où le `ssh-keygen -R` avant une reconstruction.
2. Les groupes sont maintenant dans l'ordre alphabétique. Mêmes serveurs, mêmes adresses : rien d'autre n'a changé.
:::

@@ fin partie-g

:::exemple Un compte rendu de reconstruction utile
> **Durée mesurée : 6 min 40 s** (VM : 1 min 50 s ; mise à jour du premier démarrage : 2 min 30 s ; configuration : 2 min 20 s).
> **Résultat :** BASE-OK, 8 expéditions. EXP-27-0200, saisie avant le sinistre, est **perdue**.
> **Gestes à la main :** retirer les anciennes clés SSH.
> **À prévoir :** restaurer la dernière sauvegarde de la base après le rôle `base`.

(Durées inventées : mettez les vôtres.) Ce qui rend ce texte utile : il dit ce qui **n'est pas** revenu.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Cherchez-le vraiment, sur chaque machine, poste de contrôle compris : `sudo grep -rl 'LE_MOT_DE_PASSE' /etc /home`. Et `app-02` ? MariaDB n'en garde qu'une empreinte.
2. Relancez-la avec `-v` après avoir retiré `no_log`, sur un mot de passe **d'essai**.
3. L'un est dans MariaDB (`SELECT user, host`), l'autre dans `ufw status`.
4. `time` donne `real`. Ensuite, repérez dans la sortie la tâche qui reste affichée le plus longtemps.
5. Première tâche : copier le fichier de sauvegarde sur le serveur. Seconde : l'importer, avec le module déjà utilisé pour `schema.sql`. À quelle condition ?
6. Listez ce qu'il peut lire, ce qu'il peut modifier, ce qu'il peut **lancer**.
:::

@@ fin dépannage

:::defi Défi : la panne invisible
Le rôle `intranet` se termine par une recette automatique. Prouvez qu'elle sert à quelque chose : provoquez une erreur de configuration (mauvais nom de base, port fermé, fichier manquant…) et montrez que le déploiement **s'arrête** au lieu d'annoncer un succès. Puis ajoutez une seconde vérification de votre choix, dans le rôle `base`.

**C'est réussi si :**

- vous avez trouvé une panne que la recette attrape, et **une qu'elle laisse passer** ;
- votre nouvelle vérification attrape cette seconde panne ;
- une fois tout réparé, le second passage est à `changed=0`.
:::
