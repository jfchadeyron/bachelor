@@ avant à-retenir

### Exercice guidé : du compteur au débit

Deux lectures SNMP de `ifHCInOctets` sur le lien Internet d'une agence (100 Mbit/s) : 1 200 000 000 à 10:00:00, puis 1 237 500 000 à 10:01:00. Quel est le débit entrant ? Le lien est-il saturé ?

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
1. Un **compteur** ne fait que monter, comme le compteur d'une voiture. Une seule lecture ne dit rien : il en faut **deux**.
2. **L'écart** : 1 237 500 000 − 1 200 000 000 = 37 500 000 octets.
3. **Par seconde** : 37 500 000 ÷ 60 = 625 000 octets par seconde.
4. **En bits** (les liens se mesurent en bits) : × 8 = 5 000 000, soit **5 Mbit/s**.
5. **Rapporté au lien** : 5 ÷ 100 = **5 %**. Il n'est pas saturé.

Les deux erreurs classiques : oublier le × 8, et afficher le compteur brut dans un graphique (une droite qui monte sans fin).

**Pourquoi « HC » ?** Un compteur de 32 bits revient à zéro après 4,3 milliards d'octets. Sur un lien à 1 Gbit/s, cela fait 34 secondes : entre deux lectures, il aurait pu faire un tour complet sans que l'on s'en aperçoive.
:::
