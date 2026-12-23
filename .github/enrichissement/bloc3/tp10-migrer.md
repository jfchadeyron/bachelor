@@ fin ce-que-vous-construisez

:::comprendre Une répétition générale, pas une migration
La production reste sur `srv-lnx-01` pendant tout ce TP. Vous construisez à côté, vous copiez, vous mesurez. Si tout échoue, personne ne s'en aperçoit. **C'est exactement le but** : faire ses erreurs aujourd'hui, pas pendant la nuit de la bascule.

Trois choses migrent, chacune avec sa méthode et sa preuve :

| Quoi | Comment | Preuve que c'est réussi |
|---|---|---|
| l'application | `docker push` vers le registre | l'étiquette `1.1` est listée |
| les données | export, puis import | mêmes lignes **et** même empreinte |
| les documents | `aws s3 sync` | la seconde synchronisation ne transfère rien |
:::

@@ code 4

:::ecran ctl-lnx-01 | lab 9
Plan: 4 to add, 1 to change, 0 to destroy.   <<1>>
…
aws_db_instance.intranet: Still creating... [1m10s elapsed]
aws_db_instance.intranet: Creation complete after 1m20s [id=db-788E0F…]   <<2>>
Apply complete! Resources: 4 added, 1 changed, 0 destroyed.
---
1. Le « 1 to change », c'est le seau importé : il reçoit les étiquettes du projet. Rien n'est détruit.
2. La base est la ressource la plus longue à créer, dans l'émulateur comme chez AWS (là-bas, comptez cinq à dix minutes).
:::

:::comprendre `tofu import` : adopter, pas créer
Le seau existe déjà, créé à la main au TP 8. Sans import, OpenTofu voudrait le créer et AWS refuserait : le nom est pris. `import` écrit dans l'**état** « cette ressource du code, c'est ce seau-là ». Rien ne change dans AWS. Le plan qui suit est le vrai contrôle : il montre l'écart entre votre code et ce qui existe.
:::

@@ code 7

:::ecran ctl-lnx-01 | lab 9, en republiant une autre image sous la même étiquette
$ docker tag intranet:1.0 $ECR:1.1 && docker push $ECR:1.1
tag invalid: The image tag 1.1 already exists in the hexalog/intranet repository
and cannot be overwritten because the tag is immutable.   <<1>>
---
1. Refus voulu (`IMMUTABLE` dans le code). « 1.1 » désignera toujours la même image, aujourd'hui et dans un an.
:::

@@ code 9

:::comprendre `--single-transaction` : photographier une base qui bouge
Pendant l'export, des agences peuvent saisir. Cette option demande à MariaDB une **vue figée** de l'instant du départ, sans bloquer personne. Sans elle, l'export pourrait contenir le début d'une saisie et pas la fin. Limite : tout ce qui est saisi **après** le départ manque à la copie. C'est pour cela qu'il faudra une synchronisation finale au TP 11.
:::

@@ code 10

:::ecran ctl-lnx-01 | lab 9
$ ssh -t sysadmin@10.20.9.20 "sudo mariadb intranet -e \"$Q\""
|     14 | 265b097a8ec41811d4b77e17b363c3f1 |
$ $BASE -e "$Q"
|     14 | 265b097a8ec41811d4b77e17b363c3f1 |   <<1>>
---
1. Compter les lignes ne suffit pas : 14 lignes peuvent contenir 14 erreurs d'accents. L'empreinte change au moindre caractère différent.
:::

:::astuce Les empreintes sont différentes ?
Ne recommencez pas à l'aveugle. Cherchez **la** ligne en cause : affichez la liste des deux côtés dans deux fichiers, puis `diff a.txt b.txt`. Le coupable habituel est l'encodage des accents, ou une saisie faite entre l'export et la comparaison.
:::

@@ code 14

:::ecran ctl-lnx-01 | lab 9
$ curl -s http://localhost:8090/sante.php
BASE-OK expeditions=14
$ curl -s http://localhost:8090/ | grep -o "Version.*"
Version 1.1, servie par AWS Paris, ECS.</p>   <<1>>
$ aws elbv2 describe-target-health … --query 'TargetHealthDescriptions[].TargetHealth.State'
|  healthy           |   <<2>>
---
1. La même page qu'au TP 4, la même image, un autre hébergeur.
2. Le répartiteur interroge `/sante.php` régulièrement. *unhealthy* ? Il n'enverrait plus personne vers cette cible.
:::

:::capture intranet-aws.png | L'intranet d'Hexalog servi par AWS, liste des expéditions | L'intranet dans le navigateur. Les utilisateurs ne verront aucune différence, sauf la dernière ligne de la page. C'est le signe d'une migration réussie.
:::

@@ code 15

:::attention Un secret qui se promène
Le mot de passe est maintenant lisible par toute personne qui peut décrire la tâche ECS, **et** il est dans l'état d'OpenTofu, **et** dans `plan.tfplan`. Notez les trois endroits. La séance 12 en fera disparaître un, et vous proposerez une parade pour les autres.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Relevez vos deux durées. Le temps est-il proportionnel au volume ? Cherchez « réplication » dans le cours : on copie d'abord, on rattrape ensuite.
2. Ouvrez-le (avant de le supprimer) et lisez les noms de la première ligne. Combien de temps un fichier oublié dans `/tmp` y reste-t-il ?
3. Dans l'émulateur, le port 7001 est publié sur votre poste. Dans le vrai AWS, par où passerait-on : VPN, machine rebond ?
4. Reprenez la liste des tâches du rôle `base` du TP 7. Lesquelles n'ont plus de sens ?
5. Trois verbes, dans l'ordre : construire, publier, déployer. Le retour en arrière : combien de lignes à changer ?
:::

@@ fin dépannage

:::defi Défi : migrer sans perdre une saisie
Pendant que vous migrez, votre binôme ajoute une expédition toutes les trente secondes sur `srv-lnx-01` (une boucle `while`, dix lignes). À la fin, la base du cloud doit contenir **toutes** ses saisies.

**C'est réussi si :**

- les deux empreintes sont identiques ;
- vous avez mesuré combien de temps il a fallu **empêcher** les saisies ;
- ce temps est plus court que la durée totale de la copie, et vous expliquez comment vous avez fait ;
- vous en déduisez une phrase pour le plan de bascule de la séance 11.
:::
