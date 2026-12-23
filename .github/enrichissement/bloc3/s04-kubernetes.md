@@ avant à-retenir

### Exercice guidé : combien de pods sur ce nœud ?

Un nœud offre 2 processeurs et 3 Gio de mémoire aux pods. Chaque pod de l'intranet demande (`requests`) 250m de processeur et 512Mi de mémoire. Combien de pods peut-il accueillir ? Que se passe-t-il si vous en demandez huit ?

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
1. **Par le processeur** : 2 processeurs = 2000m. 2000 ÷ 250 = **8** pods.
2. **Par la mémoire** : 3 Gio = 3072 Mio. 3072 ÷ 512 = **6** pods.
3. **La réponse est le plus petit des deux** : 6. La mémoire est la ressource limitante.
4. **Avec `replicas: 8`** : six pods tournent, deux restent `Pending`. Rien n'est en panne. `kubectl describe pod` le dit en toutes lettres : `Insufficient memory`.
5. **Et pendant une mise à jour ?** Avec six pods, le nœud est plein : aucun pod nouveau ne tient. Kubernetes doit d'abord en arrêter un ancien, et le service tourne à cinq pendant la mise à jour. Pour ne jamais descendre sous six, il faut garder **une place libre**.

`requests` est une **réservation**, pas une mesure : un pod qui ne fait rien occupe quand même sa place.
:::
