@@ fin questions

:::indices Un coup de pouce par question
1. `ProxyJump` ouvre un tuyau **à travers** le bastion. À quelle machine votre PC prouve-t-il son identité, la seconde fois ?
2. Regardez les journaux des deux côtés. Qui, vu du serveur, ouvre la connexion ?
3. Qu'est-ce qui reste possible sans réseau, dans VirtualBox ? Qui a le droit de le faire, et comment en garder la trace ?
4. Quel vol le MFA rend-il inutile ? À quelle étape de la connexion se place-t-il ?
5. S'il routait, un paquet aurait-il encore besoin de **s'arrêter** sur le bastion ?
6. Combien de passerelles par défaut une machine peut-elle utiliser à la fois ? Qui résoudrait `srv-win-01.hexalog.local` ?
7. Faites l'essai. La réponse à « est-ce joignable ? » et la réponse à « peut-on entrer ? » sont différentes.
:::

@@ fin dépannage

:::defi Défi : raconter une intervention à partir des journaux
Un camarade se connecte à un serveur par votre bastion et fait **une** action de son choix. Vous reconstituez son passage : qui, quand, d'où, vers où, quoi.

**C'est réussi si :**

- votre chronologie cite une ligne de journal pour chaque affirmation ;
- vous distinguez ce qui est prouvé de ce que vous supposez ;
- vous dites ce que les journaux ne montrent **pas**, et ce qu'il faudrait activer.
:::
