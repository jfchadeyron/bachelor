@@ avant à-retenir

### Exercice guidé : quelle taille pour la base ?

Vous supervisez 40 machines, avec 80 éléments chacune, relevés toutes les minutes. Vous gardez l'historique détaillé 14 jours. Quelle place prévoir ? (Comptez environ 90 octets par valeur.)

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
1. **Valeurs par seconde** : 40 × 80 ÷ 60 ≈ **53**. C'est la mesure de la charge d'un serveur Zabbix.
2. **Valeurs par jour** : 53,3 × 86 400 ≈ 4,6 millions.
3. **Octets par jour** : 4,6 millions × 90 ≈ 415 Mo.
4. **Sur 14 jours** : 415 Mo × 14 ≈ **5,8 Go**, plus les tendances et les événements. Prévoyez 10 Go.

**Ce que l'on règle pour réduire** : relever l'espace disque toutes les 5 minutes plutôt que chaque minute divise ces valeurs-là par cinq, sans rien perdre d'utile. Personne n'a besoin de connaître la place libre à la minute près. L'état d'un service, si.
:::
