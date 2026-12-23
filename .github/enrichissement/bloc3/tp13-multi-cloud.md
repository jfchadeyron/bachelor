@@ code 3

:::ecran ctl-lnx-01 | lab 9
$ curl -s "https://localhost:4577/metadata/endpoints?api-version=2022-09-01" | jq -r .suffixes.storage
core.windows.net   <<1>>
$ curl -s "http://localhost:4588/storage/v1/b?project=floci-local" | jq -r .kind
storage#buckets
---
1. Aucune option `-k` : `curl` a vérifié le certificat et l'a accepté, parce que vous avez ajouté l'autorité. Réponse vide ? Relancez sans `-s` pour lire l'erreur.
:::

@@ fin partie-b

:::comprendre AWS et Azure : la même idée, rangée autrement
| Question | AWS (TP 8) | Azure |
|---|---|---|
| Dans quoi range-t-on ? | un compte, des étiquettes | un **groupe de ressources** : le supprimer supprime tout |
| Le sous-réseau est-il lié à une zone ? | oui | non, il couvre toute la région |
| Où pose-t-on le pare-feu ? | sur la ressource (*security group*) | sur le sous-réseau **ou** la carte réseau (NSG) |
| Règles d'interdiction ? | non : seulement des autorisations | oui, avec des **priorités** (la plus petite gagne) |
| Nom du stockage | unique au monde, tirets permis | unique au monde, 24 caractères au plus, **ni tiret ni majuscule** |
:::

:::ecran ctl-lnx-01 | lab 9
Apply complete! Resources: 5 added, 0 changed, 0 destroyed.
sous_reseaux = [
  "snet-web 10.110.1.0/24",
  "snet-base 10.110.2.0/24",
]
$ tofu plan
No changes. Your infrastructure matches the configuration.
---
Cinq : le groupe de ressources, le NSG, le réseau, le compte de stockage, le conteneur. Les sous-réseaux sont écrits **dans** le réseau : ils ne comptent pas à part.
:::

@@ code 8

:::ecran ctl-lnx-01 | lab 9
Apply complete! Resources: 5 added, 0 changed, 0 destroyed.
vm_web = "10.120.1.2"   <<1>>
$ curl -s "http://localhost:4588/compute/v1/…/instances" | jq -r '…'
vm-web-01   …/machineTypes/e2-micro   RUNNING
---
1. Pourquoi `.2` et pas `.1` ? La première adresse est réservée à la passerelle, comme dans votre lab.
:::

:::comprendre La particularité de Google Cloud : l'étiquette réseau
La règle `autoriser-http-web` ne cite ni adresse ni machine. Elle dit : « pour toute VM qui porte l'étiquette `web` ». Ajoutez `tags = ["web"]` à une seconde VM, et son port 80 s'ouvre sans toucher au pare-feu. Pratique, et dangereux pour la même raison : **qui peut poser une étiquette peut ouvrir un port**.

Ne confondez pas `tags` (réseau, agit sur le pare-feu) et `labels` (rangement et facturation, sans effet).
:::

@@ fin partie-d

:::exemple Une ligne de tableau qui apprend quelque chose
| Élément | AWS | Azure | Google Cloud | Ce qui diffère vraiment |
|---|---|---|---|---|
| Filtrage | `aws_security_group` | `azurerm_network_security_group` | `google_compute_firewall` | AWS filtre à la ressource, Azure au sous-réseau, Google par étiquette. Une règle « tout refuser sauf » ne s'écrit pas pareil : le code n'est **pas** réutilisable, l'intention si |

La dernière colonne est la plus importante. « Même chose avec un autre nom » est rarement vrai.
:::

@@ fin partie-e

:::exemple Répondre à une direction, en trois phrases
**À éviter :** « Le Cloud Act et la section 702 du FISA permettent un accès extraterritorial, d'où l'intérêt de SecNumCloud 3.2. »

**Mieux :** « Nos données clients peuvent rester à Paris et être tout de même demandées par une autorité étrangère, si l'hébergeur dépend d'une maison mère américaine. Pour un suivi d'expéditions, ce risque est faible et il existe des parades. Pour des données de santé, il serait inacceptable. »

La règle : une phrase pour le **risque**, une pour **nous**, une pour la **limite** de la réponse. Les noms des lois vont en note de bas de page, avec la date de consultation.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Que fait Azure d'office, qu'AWS vous demande d'écrire ? Pour la sortie : cherchez « NAT Gateway » dans la version Azure du cours.
2. Regardez `target_tags`. Sur AWS, à quoi attache-t-on un groupe de sécurité ? Sur Azure, à quoi peut-on attacher un NSG, en plus du sous-réseau ?
3. Faites deux colonnes, « tel quel » et « à réécrire » : l'image, `compose.yaml`, les manifestes Kubernetes, les rôles Ansible, les fichiers `.tf`, l'export SQL.
4. Qui serait touché si les données étaient divulguées, et avec quelles conséquences ? La loi impose-t-elle quelque chose dans l'un des deux cas ?
:::

@@ fin dépannage

:::defi Défi : le même changement, trois fois
La direction veut ouvrir le port 443 en plus du port 80, et **seulement** depuis l'adresse publique des deux agences (prenez `203.0.113.10` et `203.0.113.20`). Faites-le dans les trois codes.

**C'est réussi si :**

- chaque plan ne modifie **que** le filtrage, rien n'est recréé ;
- vous avez chronométré les trois, et vous savez pourquoi l'un a pris plus de temps ;
- vous complétez votre comparaison avec ce que cet exercice vous a appris.
:::
