@@ fin partie-b

:::exemple La même procédure, avant et après
**Avant :** « Relancer nginx si le site ne marche pas. »

**Après :**

| Étape | Commande | Ce que l'on doit voir | Sinon |
|---|---|---|---|
| 1 | `curl -I http://srv-lnx-01` | `200 OK` : ce n'est pas nginx, **arrêtez-vous** | étape 2 |
| 2 | `sudo nginx -t` | `test is successful` | corriger le fichier et la ligne indiqués |
| 3 | `sudo systemctl restart nginx` | aucun message | `journalctl -u nginx -n 20` |
| 4 | refaire l'étape 1 | `200 OK` | prévenir le responsable |

La colonne *Sinon* fait la différence : une procédure sert surtout le jour où elle ne se passe pas comme prévu.
:::

@@ fin partie-c

:::defi Défi : la panne de 3 h du matin
Un camarade n'a que votre dossier d'exploitation. Vous arrêtez un service de votre choix ; il doit rétablir la situation. Vous n'avez **pas le droit de parler**.

**C'est réussi si :**

- le service est rétabli en moins de dix minutes ;
- vous avez noté chaque moment où il a hésité, et corrigé le dossier à cet endroit ;
- il a trouvé tout seul qui prévenir, et comment.
:::
