@@ fin questions

:::indices Un coup de pouce par question
1. C'est la seule fois où personne ne peut vous dire si c'est la bonne machine. Par quel **autre** chemin pouvez-vous le savoir ?
2. Quelle méthode restait-il pour entrer ? Et par où passer, sinon ?
3. Combien de serveurs faudrait-il modifier à chaque arrivée, et à chaque départ ?
4. Le portable est volé. Combien de clés retirez-vous, et qui d'autre est gêné ?
5. Relisez le tableau B. Dans chaque sens, celui qui **prouve** a la clé privée, celui qui **vérifie** a la publique.
6. Que protège cette phrase : un fichier, ou une connexion ? Le client envoie-t-il un secret, ou une signature ?
7. Seule la preuve d'identité change. Le tuyau, lui, est mis en place **avant**, par un échange qui ne transmet jamais la clé obtenue.
8. Reprenez la question 4 : quelles paires de clés étaient sur le PC volé ?
9. Dans la sortie de `ssh -v`, cherchez laquelle vient en premier : la ligne qui parle de `kex`, ou celle qui parle d'`Authentications` ?
10. Une clé privée n'existe qu'à **un** endroit. Faites la liste des fichiers, machine par machine.
11. Quel mot affiche le message de refus ? S'agit-il de la connexion, ou de l'autorisation ?
:::

@@ fin dépannage

:::defi Défi : enseigner SSH en trois minutes
Expliquez à un camarade ce qui se passe entre la frappe de `ssh sysadmin@srv-lnx-01` et l'invite du serveur, avec une feuille et un crayon. Il a le droit de demander « et cette clé-là, elle est où ? » autant de fois qu'il veut.

**C'est réussi si :**

- vous avez distingué la clé du **serveur**, la vôtre, et celle de la session ;
- vous n'avez jamais dit que votre clé « chiffre la connexion » ;
- votre dessin est juste, vérifié avec les tableaux A et B.
:::
