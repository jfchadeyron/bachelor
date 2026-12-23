@@ fin ce-que-vous-construisez

:::comprendre Traduire : du lab à AWS
Vous connaissez déjà presque tout, sous d'autres noms.

| Dans votre lab | Chez AWS | Différence importante |
|---|---|---|
| le réseau `10.20.N.0/24` | un **VPC** et ses sous-réseaux | un sous-réseau appartient à **une** zone |
| une VM Proxmox | une instance **EC2** | payée à la seconde, même si elle ne fait rien |
| `ufw` sur chaque serveur | un **groupe de sécurité** | attaché à la ressource, pas dans le système |
| un compte et `sudo` | un utilisateur et une politique **IAM** | les droits portent sur l'API |
| un dossier partagé | un seau **S3** | pas un disque : des objets, par HTTP |
| MariaDB sur `app-02` | une instance **RDS** | vous n'avez pas accès au système |
| un site de secours | une autre **zone de disponibilité** | un autre bâtiment, à quelques kilomètres |
:::

@@ code 6

:::ecran ctl-lnx-01 | émulateur
$ aws sts get-caller-identity --output json
{
    "UserId": "000000000000",
    "Account": "000000000000",   <<1>>
    "Arn": "arn:aws:iam::000000000000:root"   <<2>>
}
---
1. Le compte de l'émulateur. Un vrai compte a douze chiffres différents : **le premier réflexe** avant toute commande est de vérifier dans quel compte on est.
2. `root` : le propriétaire du compte. Dans le vrai AWS, on ne travaille jamais avec lui.
:::

:::comprendre Lire un ARN, le nom complet de toute ressource AWS
`arn:aws:iam::000000000000:user/compta-lecteur`

`arn` : `aws` : **service** : **région** (vide, IAM est mondial) : **compte** : **ressource**

Pour S3, région et compte sont vides, car le nom d'un seau est unique au monde : `arn:aws:s3:::hexalog-documents-etuN`. Avec `/*` au bout, on parle **des objets** du seau, sans, du seau lui-même. Oublier l'un des deux est l'erreur classique.
:::

:::info Un tableau vide, avec seulement un titre ?
```
------------------
|CreateDBSnapshot|
+----------------+
```
La commande a **réussi**. Quand la réponse est un seul mot, l'affichage en tableau ne le montre pas. Ajoutez `--output text` pour le lire.
:::

@@ code 8

:::ecran ctl-lnx-01 | lab 9
|                              ListObjectVersions                              |
|  c3561a37-1f1b-4a40-8d0e-8c989171b392 |  True  |  2026-12-23T07:26:06+00:00  |   <<1>>
|  a6a5d8b5-f872-41d0-8f8b-442bd1ac0a2c |  False |  2026-12-23T07:26:05+00:00  |   <<2>>
---
1. La version courante (celle que l'on obtient sans rien préciser).
2. La version écrasée. Son identifiant est celui à copier dans `--version-id`.
:::

@@ code 12

:::ecran ctl-lnx-01 | lab 9
|       SimulatePrincipalPolicy      |
|  s3:GetObject     |  allowed       |
|  s3:PutObject     |  implicitDeny  |   <<1>>
|  s3:DeleteObject  |  implicitDeny  |
|  s3:DeleteBucket  |  implicitDeny  |
|  ec2:RunInstances |  implicitDeny  |
---
1. Personne n'a écrit « interdit » : c'est interdit parce que personne n'a écrit « autorisé ».
:::

:::comprendre Comment AWS décide, en trois questions
1. Une règle dit-elle `Deny` ? **Refusé**, quoi que disent toutes les autres (`explicitDeny`).
2. Sinon, une règle dit-elle `Allow` ? **Autorisé**.
3. Sinon : **refusé** (`implicitDeny`).

Exemple : Paul est dans deux groupes, *comptabilité* (lecture) et *administration* (tout). Un `Deny` sur la suppression, posé sur *comptabilité*, l'empêche de supprimer **même s'il est administrateur**.
:::

@@ code 20

:::ecran ctl-lnx-01 | lab 9
Apply complete! Resources: 11 added, 0 changed, 0 destroyed.
Outputs:
sous_reseaux_prives = [
  "subnet-81a87020",
  "subnet-6bbe5a47",
]
…
$ tofu plan
No changes. Your infrastructure matches the configuration.
---
Onze : 1 VPC, 4 sous-réseaux, 1 passerelle, 1 table de routage, 2 associations, 2 groupes de sécurité. Refaites l'addition avec votre code sous les yeux.
:::

@@ code 21

:::ecran ctl-lnx-01 | lab 9
|                   DescribeSubnets                   |
|  prive-a |  10.100.11.0/24  |  eu-west-3a  |  False |
|  public-a|  10.100.1.0/24   |  eu-west-3a  |  True  |   <<1>>
…
|              DescribeRouteTables             |
|  None           |  10.100.0.0/16             |   <<2>>
|  hexalog-public |  10.100.0.0/16, 0.0.0.0/0  |   <<3>>
---
1. `True` : une machine placée ici recevrait une adresse publique.
2. La table par défaut, celle des sous-réseaux privés : on ne sort pas du VPC.
3. `0.0.0.0/0` : « tout le reste » part vers Internet. **C'est cette route, et rien d'autre, qui rend un sous-réseau « public ».**
:::

@@ fin partie-g

:::exemple Une estimation que l'on peut défendre
> **Base RDS db.t4g.micro, une zone, Paris** : … € par mois (simulateur AWS, consulté le …).
> Hypothèses : 730 heures par mois, 20 Go, sauvegardes 7 jours, hors taxes, sans engagement.
> **La même en Multi-AZ** : … € par mois, soit … € de plus. Ce supplément achète une copie dans un autre bâtiment et une reprise automatique en une à deux minutes.

Sans la date, la région et les hypothèses, un prix ne veut rien dire : personne ne peut le vérifier.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Comparez les deux fichiers, ligne à ligne. Et voudriez-vous des clés permanentes sur un poste, ou des identifiants temporaires ?
2. Qui peut commander l'API ? Qui doit pouvoir voir l'intranet ?
3. Que se passe-t-il si quelqu'un a le droit `s3:DeleteBucket`, ou si le compte entier est compromis ? Pensez à une copie **ailleurs**.
4. Relisez l'exemple de Paul.
5. Un sous-réseau privé n'a pas de route vers Internet. Cherchez « NAT gateway » dans le cours, puis dans le simulateur : le prix surprend.
6. Combien d'heures de coupure par an le supplément évite-t-il ? Combien coûte une heure sans intranet à Hexalog ?
:::

@@ fin dépannage

:::defi Défi : le stagiaire qui en sait trop
Un stagiaire doit pouvoir **déposer** des documents dans `docs/depot/`, et rien d'autre : pas lire les autres dossiers, pas supprimer, pas écraser les anciens sans trace. Écrivez la politique, puis démontrez-la.

**C'est réussi si :**

- une simulation d'au moins six actions donne exactement ce que vous aviez **prévu par écrit** avant de la lancer ;
- le dossier est limité par la ressource (`arn:…/docs/depot/*`), pas par la bonne volonté du stagiaire ;
- vous savez dire ce que devient un fichier déposé deux fois sous le même nom ;
- tout est supprimé à la fin : utilisateur, groupe, politique.
:::
