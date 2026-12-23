@@ fin ce-que-vous-construisez

:::comprendre Qui crée quoi ? À garder sous les yeux
Vous n'écrivez jamais un pod vous-même. Vous décrivez ce que vous voulez, et une chaîne d'objets s'en charge :

**Deployment** (« je veux 2 exemplaires de la version 1.0 ») → crée un **ReplicaSet** (« je maintiens 2 pods de cette version ») → crée les **pods** (« je fais tourner le conteneur »).

| Objet | Sa question | Commande |
|---|---|---|
| Deployment | quelle version, combien d'exemplaires ? | `kubectl -n hexalog get deploy` |
| ReplicaSet | combien de pods pour **cette** version ? | `kubectl -n hexalog get rs` |
| Pod | est-ce que ça tourne ? | `kubectl -n hexalog get pods` |
| Service | à quelle adresse stable les joindre ? | `kubectl -n hexalog get svc` |
| ConfigMap, Secret | avec quels réglages, quels mots de passe ? | `kubectl -n hexalog get cm,secret` |
| PersistentVolumeClaim | où sont les données ? | `kubectl -n hexalog get pvc` |

Le nom d'un pod le raconte : `intranet-c68f954b4-sxn5m` = le Deployment, puis le ReplicaSet, puis le pod.
:::

@@ code 8

:::ecran ctl-lnx-01 | lab 9
$ kubectl get nodes
NAME         STATUS   ROLES           AGE     VERSION
k8s-lnx-01   Ready    control-plane   4m20s   v1.34.1+k3s1   <<1>>
---
1. `Ready` : le nœud accepte des pods. `NotReady` pendant la première minute est normal. Votre version peut être plus récente.
:::

@@ code 12

:::attention Un Secret n'est pas chiffré, il est encodé
```
$ kubectl -n hexalog get secret intranet-base -o jsonpath='{.data.motdepasse}' ; echo
Z0hjR0JGV29W…
$ … | base64 -d ; echo
gHcGBFWo…
```

`base64` se décode sans clé : c'est une autre écriture, pas une protection. Ce qui protège un Secret, ce sont les **droits** (qui peut le lire dans le cluster), et le fait qu'il ne soit **jamais** écrit dans un fichier du dépôt.
:::

@@ code 14

:::comprendre Lire un manifeste : toujours les quatre mêmes blocs
| Bloc | Question |
|---|---|
| `apiVersion`, `kind` | quel genre d'objet ? |
| `metadata` | comment s'appelle-t-il, dans quel espace (`namespace`) ? |
| `spec` | qu'est-ce que je veux ? |
| `status` (ajouté par Kubernetes) | où en est-on ? |

Le lien entre objets se fait par les **étiquettes** : le Service cherche les pods qui portent `app: base`. Une faute de frappe dans une étiquette ne provoque **aucune erreur** : le Service existe, mais ne mène nulle part. Pour le voir : `kubectl -n hexalog get endpointslices`.
:::

@@ code 15

:::ecran La naissance d'un pod (essai du lab 9)
base-6bc78b8b54-kkjz8   0/1   Pending             0   1s    <<1>>
base-6bc78b8b54-kkjz8   0/1   ContainerCreating   0   11s   <<2>>
base-6bc78b8b54-kkjz8   0/1   Running             0   16s   <<3>>
base-6bc78b8b54-kkjz8   1/1   Running             0   26s   <<4>>
---
1. Le nœud est choisi, le volume se prépare.
2. L'image se télécharge.
3. Le conteneur tourne, mais MariaDB n'est pas prête : `0/1`.
4. La sonde de disponibilité répond : `1/1`. **C'est cette colonne qui compte**, pas `Running`.
:::

@@ code 19

:::ecran ctl-lnx-01 | lab 9
$ for i in 1 2 3 4 5 6 7 8 ; do curl -s http://10.20.9.70:30080/ | grep -o "servie par [a-z0-9-]*" ; done
servie par intranet-c68f954b4-sxn5m
servie par intranet-c68f954b4-sxn5m
servie par intranet-c68f954b4-ptk6w
servie par intranet-c68f954b4-sxn5m
…
---
Deux noms différents : le Service répartit entre les deux pods, au hasard. Toujours le même nom ? Regardez combien de pods sont `1/1`.
:::

@@ code 20

:::comprendre Les deux sondes de l'intranet
| Sonde | Page testée | Question | Si elle échoue |
|---|---|---|---|
| `readinessProbe` | `/sante.php` (lit la base) | peut-on lui envoyer du trafic ? | le pod **sort du Service**, mais continue de tourner |
| `livenessProbe` | `/` | est-il encore vivant ? | le conteneur est **redémarré** |

Pourquoi ne pas tester la base dans la seconde ? Parce que redémarrer l'intranet ne réparera jamais la base. On ferait redémarrer en boucle des pods en parfait état.
:::

@@ fin partie-e

:::ecran Ce que la sonde a vu pendant un essai (lab 9)
8:25:48  200   suppression d'un pod de l'intranet   <<1>>
8:26:02  200   passage à 3 répliques
8:26:15  000   suppression du pod de la base   <<2>>
8:26:17  500   <<3>>
8:26:28  200   la base est revenue, avec ses 14 expéditions   <<4>>
---
1. Aucune coupure : le second pod a répondu pendant que le remplaçant démarrait, en deux secondes.
2. La requête attend la base, puis abandonne.
3. L'application répond, mais sans base. Selon l'instant, vous verrez aussi des pods de l'intranet passer à `0/1`.
4. Les données sont dans le volume, pas dans le pod : elles ont survécu.
:::

:::exemple Un tableau de pannes qui sert à quelque chose
| Panne | Ce que je m'attendais à voir | Ce que j'ai vu | Coupure | Qui a réparé |
|---|---|---|---|---|
| suppression d'un pod web | une erreur ou deux | rien | 0 s | le ReplicaSet |
| suppression de la base | une coupure | 500 pendant 11 s | 13 s | le ReplicaSet de la base, puis la sonde |

Remplissez la deuxième colonne **avant** de provoquer la panne. L'écart entre les colonnes 2 et 3 est ce que vous apprenez.
:::

@@ code 24

:::ecran ctl-lnx-01 | lab 9
$ kubectl -n hexalog get rs
NAME                  DESIRED   CURRENT   READY   AGE
base-6bc78b8b54       1         1         1       2m39s
intranet-756586b789   2         2         2       2s     <<1>>
intranet-c68f954b4    0         0         0       89s    <<2>>
---
1. Le ReplicaSet de la version 1.1.
2. Celui de la 1.0 : vide, mais **gardé**. C'est lui qui rend le retour arrière immédiat.
:::

@@ code 26

:::ecran ctl-lnx-01 | lab 9
$ kubectl -n hexalog get pods
NAME                        READY   STATUS         RESTARTS   AGE
intranet-56d8578446-78wc5   0/1     ErrImagePull   0          61s   <<1>>
intranet-756586b789-c7xn9   1/1     Running        0          65s   <<2>>
intranet-756586b789-m4xj7   1/1     Running        0          64s
$ kubectl -n hexalog describe pod -l app=intranet | grep -A3 -E "Failed|BackOff" | head -12
  Warning  Failed   …   Failed to pull image "10.20.9.50:5000/hexalog/intranet:1.2": … not found   <<3>>
---
1. Le nouveau pod n'arrive pas à démarrer. `ErrImagePull` puis `ImagePullBackOff` : Kubernetes réessaie, de moins en moins souvent.
2. Les deux anciens sont toujours là : les utilisateurs n'ont rien vu.
3. La cause exacte, en toutes lettres : cette étiquette n'existe pas dans le registre.
:::

:::comprendre La méthode, pour n'importe quel pod en panne
1. `get pods` : **quel état ?** (`Pending`, `ImagePullBackOff`, `CrashLoopBackOff`, `0/1 Running`)
2. `describe pod NOM` : lisez la fin, la rubrique *Events*. Elle dit pourquoi le pod **ne démarre pas**.
3. `logs NOM` : ce que dit l'application. Utile seulement si le conteneur **a démarré**.
4. `logs NOM --previous` : ce qu'elle disait **avant** son dernier plantage.
:::

@@ code 28

:::ecran ctl-lnx-01 | lab 9
$ kubectl diff -f intranet.yaml | grep -E "^[-+] .*image"
-        image: 10.20.9.50:5000/hexalog/intranet:1.1   <<1>>
+        image: 10.20.9.50:5000/hexalog/intranet:1.0   <<2>>
---
1. Ce qui tourne.
2. Ce que dit le fichier. Au prochain `apply`, un collègue **ferait revenir l'ancienne version** sans le savoir.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. `kubectl -n hexalog get rs`. Comparez avec `rollout history`.
2. Quelle page teste la `readinessProbe` ? Un utilisateur préfère-t-il une erreur technique ou une page « revenez dans une minute » ?
3. Le volume est un dossier **d'un** nœud. Un pod démarré sur un autre nœud le verrait-il ? Pensez au NFS du TP 2, ou à une base gérée (TP 10).
4. Après un `set image`, que dit `git status` ?
5. Essayez d'imaginer un client et un serveur qui ne parlent pas la même version de l'API. Et un binaire téléchargé, remplacé par quelqu'un d'autre ?
6. Faites deux colonnes, et chiffrez : mémoire utilisée, durée d'une mise à jour, nombre de fichiers, ce qui se passe à 3 h du matin quand un conteneur plante.
:::

@@ fin dépannage

:::defi Défi : trois pannes à diagnostiquer
Un camarade modifie votre déploiement **sans vous dire quoi**, une chose à la fois, parmi : une faute dans l'étiquette du Service, un mot de passe faux dans le Secret (puis un pod supprimé), une image inexistante, une sonde qui teste une page absente.

**C'est réussi si, pour chacune :**

- vous annoncez la cause avant de toucher à quoi que ce soit, preuve à l'appui (la ligne de `describe`, de `logs` ou d'`endpointslices`) ;
- vous réparez en appliquant votre fichier YAML, pas à la main ;
- le diagnostic a pris moins de cinq minutes ;
- `kubectl diff -f intranet.yaml` ne montre plus aucun écart.
:::
