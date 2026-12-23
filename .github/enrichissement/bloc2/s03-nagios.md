@@ avant à-retenir

### Exercice guidé : suivre une panne à la seconde

Un service est contrôlé toutes les 2 minutes (`check_interval 2`), avec `retry_interval 1` et `max_check_attempts 3`. Le dernier contrôle, à 10:00:00, était bon. Le service tombe à 10:00:30. À quelle heure part la notification ?

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
| Heure | Ce qui se passe | État | Notification ? |
|---|---|---|---|
| 10:00:00 | contrôle réussi | OK | |
| 10:00:30 | **le service tombe** | Nagios ne le sait pas | |
| 10:02:00 | 1er échec | CRITICAL, SOFT 1/3 | non |
| 10:03:00 | 2e échec | CRITICAL, SOFT 2/3 | non |
| 10:04:00 | 3e échec | CRITICAL, **HARD** 3/3 | **oui** |

Réponse : **10:04:00**, soit 3 min 30 après la panne.

Et si le service était revenu à 10:02:30 ? Le contrôle de 10:03 aurait été bon : retour à OK, personne n'aurait été dérangé. C'est tout l'intérêt de SOFT. À vous : que gagne-t-on, et que perd-on, avec `max_check_attempts 1` ?
:::
