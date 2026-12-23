@@ avant à-retenir

### Exercice guidé : ce RTO est-il tenable ?

La direction exige un RTO d'**une heure** pour l'intranet. Durées mesurées pendant l'essai : annuaire et DNS, 20 min ; base de données, 40 min ; serveur web, 15 min. L'intranet a besoin de la base, qui a besoin du DNS. La décision de lancer le plan prend 10 minutes. Que répondez-vous ?

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
1. **L'ordre imposé** : DNS, puis base, puis web. Rien ne peut se faire en parallèle sur ce chemin.
2. **Le calcul** : 10 + 20 + 40 + 15 = **85 minutes**. Le RTO d'une heure n'est pas tenu, et ce n'est pas une question de bonne volonté.
3. **Où gagner 25 minutes ?** On regarde l'étape la plus longue : la base.
   - Une copie de la base tenue à jour ailleurs (réplication) : 40 min deviennent 5. Total : 50 min. **Tenu.**
   - Un second contrôleur de domaine déjà allumé : 20 min deviennent 0. Total : 65 min. Pas tout à fait.
4. **La réponse à la direction** : « Aujourd'hui, nous savons revenir en 1 h 25, essai à l'appui. Pour une heure, il faut répliquer la base, ce qui coûte … par an. Sinon, le bon engagement est 1 h 30. »

Annoncer un RTO jamais mesuré n'est pas un engagement, c'est un espoir.
:::
