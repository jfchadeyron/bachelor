@@ fin questions

:::indices Un coup de pouce par question
1. Relisez `ip -br a`. L'adresse commence-t-elle comme celle de votre PC ? Qui la distribue, dans le mode NAT de VirtualBox ?
2. Cherchez la ligne `default` de `ip route`. Que se passe-t-il pour un paquet destiné à une machine qui n'est pas dans votre réseau ?
3. Essayez d'abord, puis demandez-vous : votre PC connaît-il un chemin vers `10.0.2.0/24` ?
4. Comparez `df -h` dans la VM et la taille du fichier. Quel type de disque avez-vous choisi à la création ?
5. Supprimez en pensée le fichier `.vdi` de votre PC. Que devient le snapshot ?
:::

@@ fin dépannage

:::defi Défi : la VM de quelqu'un d'autre
Asseyez-vous devant la VM d'un camarade, sans qu'il vous parle. En cinq commandes au plus, écrivez sa carte d'identité : distribution et version, adresse, passerelle, mémoire, place libre.

**C'est réussi si :**

- vos cinq réponses sont exactes, unités comprises ;
- vous dites, pour chacune, quelle commande vous l'a donnée ;
- vous n'avez rien modifié sur sa machine.
:::
