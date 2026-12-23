@@ avant à-retenir

### Exercice guidé : deux salles, quatre serveurs

Une entreprise met deux nœuds dans la salle A et deux dans la salle B, « pour la sécurité ». Un samedi, le câble entre les deux salles est coupé. Que se passe-t-il ? Comment l'éviter sans acheter de serveur ?

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
1. **Compter les votes** : 4 votes, majorité à **3**.
2. **Après la coupure** : la salle A a 2 votes, la salle B aussi. Personne n'atteint 3.
3. **Conséquence** : les **deux** salles se figent. Aucun serveur n'est en panne, et pourtant plus rien ne peut être démarré ni modifié. Avec la haute disponibilité, les nœuds redémarrent même de force.
4. **La solution** : un cinquième vote, dans un **troisième** endroit (un QDevice sur une petite machine, dans les bureaux ou dans une agence). Majorité à 3 sur 5. La salle qui voit encore le QDevice a 3 votes et continue.
5. **Le piège** : mettre le QDevice dans la salle A. Si la salle A brûle, la salle B retombe à 2 sur 5.

Avant de dessiner un cluster, demandez : « si je coupe **ici**, qui a la majorité ? »
:::
