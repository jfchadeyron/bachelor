@@ avant à-retenir

### Exercice guidé : cette demande est-elle autorisée ?

Julie est dans deux groupes. Le groupe *Développeurs* a : `Allow s3:*` sur le seau `hexalog-essais`. Le groupe *Stagiaires* a : `Deny s3:DeleteObject` sur `*`. Que peut faire Julie ?

1. Lire un fichier de `hexalog-essais` ; 2. en supprimer un ; 3. lire un fichier de `hexalog-documents` ; 4. supprimer le seau `hexalog-essais` lui-même.

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
Pour chaque demande, dans cet ordre : un **Deny** ? sinon un **Allow** ? sinon, non.

| Demande | Deny ? | Allow ? | Résultat |
|---|---|---|---|
| 1. lire dans *essais* | non | oui (`s3:*`) | **autorisé** |
| 2. supprimer un fichier | **oui** | on ne regarde même pas | **refusé** (explicite) |
| 3. lire dans *documents* | non | non, autre seau | **refusé** (implicite) |
| 4. supprimer le seau | non : `DeleteObject` ne parle que des **fichiers** | oui, `s3:*` contient `DeleteBucket` | **autorisé !** |

La quatrième ligne est la leçon : l'interdiction semblait protéger de toute suppression. Il manquait `s3:DeleteBucket`. (AWS refuse de supprimer un seau encore plein, mais ce n'est pas une politique de sécurité.)

C'est pour cela que l'on **simule** une politique avant de la donner, avec les actions auxquelles on n'avait pas pensé.
:::
