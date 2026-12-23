@@ avant à-retenir

### Exercice guidé : ce qui vous retient vraiment

Pour chaque brique de l'intranet, dites s'il est facile de partir chez un autre fournisseur, et pourquoi : l'image de conteneur, la base MariaDB gérée, les documents dans S3, les politiques IAM, le code OpenTofu, les alarmes CloudWatch.

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
| Brique | Format | Partir est… | Pourquoi |
|---|---|---|---|
| Image de conteneur | standard ouvert (OCI) | facile | tourne partout, même chez vous |
| Base MariaDB gérée | logiciel libre | facile | un export SQL, un import ; prévoir la coupure |
| Documents S3 | fichiers ordinaires | facile, mais long | une simple copie ; regardez le volume et le trafic sortant |
| Politiques IAM | propre à AWS | **à réécrire** | l'idée se garde (qui a le droit de quoi), pas le texte |
| Code OpenTofu | langage commun, ressources propres | **à réécrire en grande partie** | `aws_vpc` n'existe pas chez les autres |
| Alarmes CloudWatch | propre à AWS | **à refaire** | les seuils et les raisons se gardent, s'ils sont **écrits** |

**La conclusion à en tirer** : les **données** partent facilement, c'est l'**exploitation** qui retient. D'où deux habitudes qui coûtent peu : choisir des formats ouverts pour les données et l'application, et documenter l'intention (« qui peut faire quoi, et pourquoi ») en dehors du code propre au fournisseur.
:::
