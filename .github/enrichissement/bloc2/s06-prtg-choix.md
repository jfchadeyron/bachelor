@@ avant à-retenir

### Exercice guidé : compter avant de choisir

Une PME veut superviser gratuitement avec PRTG (100 capteurs) : 6 serveurs (ping, processeur, mémoire, 2 disques, 3 services chacun) et 2 commutateurs de 24 ports (un capteur par port, plus un ping). Est-ce possible ? Et dans un an, avec un commutateur de plus ?

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
1. **Serveurs** : 1 + 1 + 1 + 2 + 3 = 8 capteurs, × 6 = 48.
2. **Commutateurs** : 24 + 1 = 25 capteurs, × 2 = 50.
3. **Total** : 98. Cela passe… avec **deux** capteurs d'avance.
4. **Dans un an** : 123. Il faudra acheter une licence, ou choisir ce que l'on ne surveille plus.

**La vraie question** : faut-il un capteur par port ? Les liens entre commutateurs, vers les serveurs et vers Internet suffisent, soit 5 ports par appareil. Le total tombe à 48 + 12 = **60**, et les alertes inutiles (« le PC de l'accueil est éteint ») disparaissent avec.

La licence oblige à se poser une question que l'on devrait se poser de toute façon : **de quoi ai-je besoin d'être prévenu ?**
:::
