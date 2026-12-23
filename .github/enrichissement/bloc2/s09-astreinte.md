@@ avant à-retenir

### Exercice guidé : l'intranet est lent, mais où ?

Un utilisateur dit : « L'intranet met cinq secondes à s'ouvrir. » Depuis son poste, `curl` décompose le temps :

```
résolution du nom   5,01 s
connexion TCP       5,01 s
premier octet       5,09 s
total               5,10 s
```

Ce sont des temps **cumulés** depuis le départ. Quel élément est en cause ? Quelle est la commande suivante ?

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
1. **Passer du cumul aux durées** : nom 5,01 s ; connexion 0,00 s ; réponse du serveur 0,08 s ; transfert 0,01 s.
2. **Lire** : le serveur web répond en 80 millisecondes. Il n'y est **pour rien**. Tout se perd avant même de l'avoir contacté.
3. **Reconnaître la signature** : cinq secondes tout rond, c'est le délai d'attente d'une requête DNS. Le premier serveur DNS du poste ne répond pas, et le poste passe au second.
4. **Vérifier l'hypothèse**, sans rien réparer encore : `nslookup intranet.hexalog.local ADRESSE_DU_PREMIER_DNS`, puis la même commande avec le second.

Celui qui aurait redémarré le serveur web aurait perdu un quart d'heure, coupé tout le monde… et l'intranet mettrait toujours cinq secondes. **Mesurer d'abord, agir ensuite.**
:::
