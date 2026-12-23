@@ avant à-retenir

### Exercice guidé : combien de mémoire acheter ?

Hexalog a 12 VM de 4 Go. Proxmox et le stockage prennent 8 Go par serveur. L'entreprise veut pouvoir perdre **un** serveur sans rien arrêter. Quelle mémoire faut-il par serveur, avec deux serveurs ? Avec trois ?

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
1. **Le besoin des VM** : 12 × 4 = 48 Go. Il ne change pas, quel que soit le nombre de serveurs.
2. **Avec deux serveurs** : si l'un tombe, l'autre porte **tout**. 48 + 8 = 56 Go. On achète 2 × 64 Go = 128 Go. En temps normal, chacun n'est utilisé qu'à moitié.
3. **Avec trois serveurs** : si l'un tombe, les deux autres se partagent 48 Go, soit 24 Go chacun. 24 + 8 = 32 Go, sans aucune marge. On achète 3 × 48 Go = 144 Go.
4. **Comparer** : un peu plus de mémoire au total, mais des serveurs plus petits, et surtout un **quorum** : à deux, le survivant se fige.

La question à poser n'est jamais « combien de mémoire ai-je ? », mais « combien m'en reste-t-il **le jour où un serveur est mort** ? ».
:::
