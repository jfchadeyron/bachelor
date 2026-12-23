@@ fin contexte

:::astuce Aujourd'hui, vous travaillez comme demain
Pendant tout ce TP, imposez-vous les règles de l'évaluation : pas d'aide de votre voisin avant dix minutes de recherche, une trace écrite de chaque résultat, un œil sur l'heure. Notez dans une liste à part tout ce qui vous a bloqué plus de cinq minutes : c'est **votre** programme de révision de ce soir.
:::

@@ code 0

:::comprendre Suivre une reconstruction sans rester passif
Pendant que `./reconstruire.sh` tourne, répondez à voix haute, sans regarder le cours :

- OpenTofu crée les VM : d'où vient leur adresse ? leur clé SSH ?
- `Premier démarrage terminé` : qu'est-ce qu'Ansible attend ?
- `socle` : dans quel ordre les deux tâches du pare-feu, et pourquoi ?
- `base` : pourquoi la table est-elle importée **cette fois** ?
- `intranet` : quelle est la dernière tâche, et que prouve-t-elle ?

Ce sont cinq questions d'entretien très probables.
:::

@@ code 1

:::attention `-target` : un outil d'exception
`-target` dit à OpenTofu de n'agir que sur une partie du code. C'est utile ici pour **simuler** une panne. En production, on s'en méfie : l'état et le code ne correspondent plus, et l'oubli se paie au plan suivant. La preuve que tout est revenu en ordre : `tofu plan`, sans option, répond `No changes`.
:::

@@ code 5

:::exemple Une entrée du journal des modifications
> **2027-…, 10 h 20 : intranet 1.2 (changement standard)**
> **Demande :** afficher le nombre d'expéditions à planifier. Demandeur : direction.
> **Avant :** instantané `avant-version-1-2`, état *available*.
> **Fait :** image 1.2 publiée ; cloud privé à 10 h 31, AWS à 10 h 44.
> **Vérifié :** « 9 à planifier », « Version 1.2 », BASE-OK sur les deux.
> **Retour arrière prévu :** `tofu apply -var version_intranet=1.1`, puis remplacement de la tâche. Durée estimée : 2 min.
> **Écart :** aucun.

Dans six mois, quelqu'un cherchera « depuis quand ce compteur s'affiche-t-il ? ». Cette entrée répond en dix secondes.
:::

@@ code 6

:::attention `git add -A` prend tout : relisez avant de valider
`-A` ajoute **tout** ce qui n'est pas ignoré. Lisez la liste affichée par `git status --short`, ligne par ligne, avant le `commit`. À repérer en particulier :

- un `plan.tfplan` : il contient vos jetons et mots de passe. S'il apparaît, ajoutez `*.tfplan` au `.gitignore`, puis `git rm --cached` ;
- `conteneurs/historique.sql` : ce sont des **données de clients**, pas du code. Elles n'ont rien à faire dans un dépôt.

La recherche de secrets qui suit ne trouve que du texte lisible : elle ne verrait pas un mot de passe dans un fichier compressé comme un plan.
:::

@@ fin partie-c

:::exemple Un README qui permet de commencer
> # Infrastructure d'Hexalog
> Ce dépôt contient tout ce qu'il faut pour reconstruire l'intranet, sur le cloud privé (Proxmox) et sur AWS. Il ne contient **ni secret, ni donnée**.
>
> **Vous arrivez ?** Lisez `docs/dossier-technique.md`, dix minutes.
> **Une panne ?** `docs/exploitation-intranet-aws.md`.
> **Tout est à refaire ?** `./reconstruire.sh`, après avoir placé les deux fichiers décrits au chapitre « Secrets ».
> **Qui appeler ?** …

Il répond à la seule question d'un nouveau venu : « **et moi, je fais quoi ?** »
:::

@@ fin partie-d

:::exemple Dire « je ne sais pas » sans perdre de points
*« Que se passe-t-il si deux nœuds du cluster tombent exactement en même temps ? »*

- ✗ Inventer, ou se taire.
- ✓ « Je ne l'ai pas essayé. Ce que je sais : il faut deux votes sur trois, donc le dernier nœud perd le quorum et se met en lecture seule. Je m'attends à ce que ses VM ordinaires continuent de tourner, sans pouvoir être redémarrées ; pour celles en haute disponibilité, je ne sais pas. Pour le vérifier, j'arrêterais deux nœuds sur la maquette et je lirais `pvecm status`. »

La structure : ce que je sais, ce que j'en déduis, comment je le vérifierais.
:::

:::astuce Les questions que l'on vous posera presque sûrement
« Pourquoi ce choix plutôt qu'un autre ? », « Et si cela tombe en panne ? », « Où est le mot de passe ? », « Combien ça coûte ? », « Comment savez-vous que ça marche ? », « Que feriez-vous différemment ? ». Préparez une réponse de trente secondes à chacune, avec **une preuve** tirée de votre projet.
:::

@@ fin vérifications

:::defi Défi : le collègue qui arrive demain
Donnez votre dépôt, et rien d'autre, à un camarade d'un autre binôme. Il a quinze minutes pour répondre par écrit à cinq questions : où est hébergé l'intranet ? comment sait-on qu'il va bien ? où sont les mots de passe ? que faire s'il tombe un samedi ? quelle version tourne, et depuis quand ?

**C'est réussi si :**

- les cinq réponses sont justes, et il les a trouvées sans vous ;
- vous avez corrigé le dossier partout où il a cherché plus de deux minutes.
:::
