@@ fin a.2

:::exemple Remplir une ligne du BIA, sur la messagerie
Service *Messagerie*, d'après des réponses imaginaires : « les commandes arrivent par courriel, une cinquantaine par jour ».

| 1 h | 4 h | 1 jour | 3 jours | DMIA | PDMA |
|---|---|---|---|---|---|
| 0 : on ne s'en rend pas compte | 2 : une dizaine de commandes en attente, les clients appellent | 3 : 50 commandes en retard, image dégradée | 4 : des clients partent ailleurs | **8 h** | **0** : une commande perdue sans le savoir ne sera jamais livrée |

**Comment trouver la DMIA ?** Cherchez la première case notée 3, et placez-vous **avant**.
**Comment trouver la PDMA ?** Demandez : « Si l'on perd les données de la dernière heure, peut-on les ressaisir ? Avec quoi ? » S'il n'existe aucun papier, la réponse est presque toujours : zéro.
:::

:::comprendre Le calcul des pénalités, étape par étape
1. Combien d'expéditions partent l'après-midi ? (10 par heure, sur les heures concernées.)
2. Quelle part est en retard ? (La moitié, dans l'énoncé.)
3. Multipliez par la pénalité unitaire.
4. Ajoutez ce qui ne se compte pas en euros : qui appelle, qui attend, qui pourrait partir.

Écrivez vos **hypothèses** à côté du résultat (« après-midi = 13 h à 19 h ») : deux personnes avec deux hypothèses différentes trouvent deux nombres justes.
:::

@@ fin a.3

:::comprendre RTO, RPO, DMIA, PDMA : ne plus les confondre
| Sigle | Question | Qui le fixe |
|---|---|---|
| DMIA | combien de temps le métier peut-il **supporter** l'arrêt ? | le métier |
| RTO | en combien de temps l'informatique **s'engage-t-elle** à rétablir ? | l'informatique ; toujours **plus petit** que la DMIA |
| PDMA | combien de données le métier peut-il **supporter** de perdre ? | le métier |
| RPO | jusqu'à quand l'informatique **s'engage-t-elle** à revenir ? | l'informatique ; toujours **plus petit** que la PDMA |

Moyen de s'en souvenir : **T** comme *temps* (RTO, avant la reprise), **P** comme *point* dans le passé (RPO, avant la panne).

`dernière sauvegarde ——RPO—— PANNE ——RTO—— service rétabli`
:::

@@ fin partie-c

:::exemple Une étape de fiche de reprise que l'on peut vraiment suivre
| Insuffisant | Suivable à 3 h du matin |
|---|---|
| « Isoler le serveur » | « **Proxmox**, compte à votre prénom → `srv-lnx-01` (N20) → *Matériel* → *Périphérique réseau* → *Éditer* → cocher **Déconnecter** → OK. **Attendu** : `ping 10.20.N.20` depuis sup-lnx-01 ne répond plus. **Durée** : 1 min. **Ne pas** éteindre la machine : on perdrait des preuves. » |

Chaque étape a cinq éléments : *où, quoi, résultat attendu, durée, ce qu'il ne faut pas faire*. Faites lire votre fiche à voix haute par votre voisin : là où il hésite, il manque un mot.
:::

@@ fin d.4

:::attention RTO réel : de quand à quand ?
Le chronomètre part à la **détection** (ou au début du sinistre, si vous pouvez le prouver par les journaux), et s'arrête quand un **utilisateur** peut de nouveau travailler. Pas quand la VM démarre, ni quand vous pensez que c'est bon. Indiquez les deux heures et la preuve de chacune.
:::

@@ fin dépannage

:::defi Défi : la fiche de reprise de l'annuaire (30 min)
Vous avez écrit et testé la fiche de l'intranet. Écrivez celle de **srv-win-01**, sans modèle sous les yeux, pour le scénario « la VM ne démarre plus ».

**C'est réussi si** un camarade peut répondre, en lisant seulement votre fiche : quelle sauvegarde prendre, dans quel ordre redémarrer les autres machines, comment vérifier que l'annuaire **et** le DNS fonctionnent, et ce que les utilisateurs doivent faire si leur mot de passe a changé depuis la sauvegarde.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Deux heures à soustraire : celle de la dernière sauvegarde **saine**, et celle de l'attaque. Qu'est-ce qui décide de l'heure de la première ?
2. Qu'est-ce qui disparaît quand on coupe le courant ? Et que peut encore faire l'attaquant quand on coupe seulement le réseau ?
3. Que contenait le disque à cet instant ? Une sauvegarde parfaite d'un serveur abîmé, qu'est-ce que c'est ?
4. Listez tout ce qu'un attaquant peut laisser **en dehors** de l'application : comptes, clés, tâches planifiées, services.
5. Qui était `root` sur la machine attaquée, et que peut-il faire de ses propres journaux ?
6. Reprenez la chronologie de l'attaque. À chaque ligne, posez deux questions : qu'est-ce qui l'aurait **empêchée** ? qu'est-ce qui nous aurait **prévenus** ?
7. Cherchez les moments où vous vous êtes arrêté pour réfléchir, alors que le plan aurait dû répondre.
:::
