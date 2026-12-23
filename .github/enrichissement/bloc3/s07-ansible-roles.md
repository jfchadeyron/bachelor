@@ avant à-retenir

### Exercice guidé : quelle valeur gagne ?

La version de PHP est définie à quatre endroits : `defaults/main.yml` du rôle (8.4), `group_vars/all` (8.3), `host_vars/app-01` (8.2), et l'on lance `ansible-playbook site.yml -e php_version=8.5`. Quelle version sur `app-01` ? Sur `app-03`, sans `-e` ?

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
1. **La règle, du plus faible au plus fort** : valeurs par défaut du rôle, puis tous les serveurs, puis un groupe, puis **un** serveur, et enfin `-e` sur la ligne de commande.
2. **`app-01`, avec `-e`** : 8.5. `-e` l'emporte sur tout.
3. **`app-03`, sans `-e`** : pas de fichier `host_vars` pour lui. C'est `group_vars/all` qui gagne : 8.3.
4. **`app-01`, sans `-e`** : 8.2.

**Moyen de retenir** : plus c'est **précis**, plus c'est fort. Un réglage pour une seule machine l'emporte sur un réglage pour toutes.

**Pour vérifier au lieu de deviner** : `ansible app-01 -m debug -a "var=php_version"`. Attention, cette commande ne lit pas les valeurs par défaut du rôle, seulement l'inventaire.

Et une question de fond : si une même valeur est définie à quatre endroits, le vrai problème est qu'il y en a trois de trop.
:::
