@@ avant à-retenir

### Exercice guidé : quel jour le disque sera-t-il plein ?

Un disque de 100 Go contenait 62 Go le 1er mars et 68 Go le 31 mars. Le seuil d'alerte est à 85 %. Quand l'alerte se déclenchera-t-elle ? Quand faut-il **commander** un disque, s'il est livré en trois semaines ?

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
1. **La pente** : 68 − 62 = 6 Go en 30 jours, soit 0,2 Go par jour.
2. **Ce qu'il reste avant le seuil** : 85 − 68 = 17 Go.
3. **Le délai** : 17 ÷ 0,2 = 85 jours après le 31 mars, soit le **24 juin**.
4. **La commande** : trois semaines avant, le 3 juin au plus tard. Avec une marge raisonnable, **mi-mai**.

**La limite de ce calcul** : il suppose que rien ne change. Une nouvelle application, un journal bavard, et la pente double. On refait donc le calcul chaque mois. C'est ce que `timeleft()` fait à votre place, en continu.
:::
