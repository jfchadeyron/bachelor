@@ avant à-retenir

### Exercice guidé : quand le problème s'ouvre-t-il ?

Déclencheur sur le processeur : **problème** si `min(…,5m)>90`, **récupération** si `max(…,5m)<80`. Voici une mesure par minute, à partir de 14:00 :

`70, 95, 96, 88, 97, 98, 96, 95, 97, 92, 85, 79, 78, 82, 75, 74, 76, 73, 71`

À quelle minute le problème s'ouvre-t-il ? À quelle minute se ferme-t-il ? (On prend les cinq dernières mesures.)

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
1. **Ouverture** : il faut que la **plus petite** des cinq dernières valeurs dépasse 90. La valeur 88, à 14:03, remet le compte à zéro. On cherche donc cinq valeurs de suite au-dessus de 90 après elle : 97, 98, 96, 95, 97, de 14:04 à 14:08. Ouverture à **14:08**.
2. **Fermeture** : il faut que la **plus grande** des cinq dernières soit sous 80. La valeur 82, à 14:13, retarde encore. Il faut 75, 74, 76, 73, 71 : de 14:14 à 14:18. Fermeture à **14:18**.
3. **Avec `last()>90` à la place**, le problème se serait ouvert à 14:01, fermé à 14:03, rouvert à 14:04 : trois messages pour un seul événement.

`min` pour ouvrir, `max` pour fermer : dans les deux cas, on demande que **toutes** les valeurs soient d'accord.
:::
