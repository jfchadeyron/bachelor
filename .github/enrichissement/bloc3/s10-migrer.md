@@ avant à-retenir

### Exercice guidé : combien de temps dure la copie ?

500 Go à envoyer vers le cloud par un lien de 100 Mbit/s, utilisable à 80 %. L'entreprise peut arrêter l'intranet **une heure**, dimanche matin. 2 Go changent chaque jour. Est-ce possible ?

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
1. **Convertir** : 500 Go = 500 × 8 = 4 000 gigabits.
2. **Le débit utile** : 80 % de 100 Mbit/s = 0,08 Gbit/s.
3. **La copie complète** : 4 000 ÷ 0,08 = 50 000 secondes, soit près de **14 heures**. Impossible en une heure.
4. **Changer de méthode** : copier tout **à l'avance**, service ouvert, puis seulement les différences. Dimanche, il reste environ 2 Go : 16 ÷ 0,08 = **200 secondes**.
5. **La fenêtre** : 3 min 20 de copie, plus les vérifications et la bascule. L'heure suffit largement.

La durée de la coupure ne dépend pas de la **taille** des données, mais de ce qui a **changé** depuis la dernière copie. C'est le principe de toutes les migrations réussies.
:::
