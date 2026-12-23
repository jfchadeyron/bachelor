@@ fin questions

:::indices Un coup de pouce par question
1. Que répondait `is-active` juste après `disable` ? Et après le redémarrage ? L'une agit maintenant, l'autre au prochain démarrage.
2. Que se serait-il passé pour les utilisateurs si vous aviez redémarré sans tester ? Cherchez dans `man sshd` l'option `-t`.
3. Quel mot anglais y reconnaissez-vous ? Imaginez le disque débranché.
4. Le système attend un disque qui n'arrivera jamais. Où devrez-vous aller pour corriger, si SSH n'a pas encore démarré ?
:::

@@ fin dépannage

:::defi Défi : trois pannes, une méthode
Un camarade provoque trois pannes sur `SRV-LNX-01`, l'une après l'autre : une faute de syntaxe, un port occupé, un disque plein **de test** (sur `/srv/partages`). Pour chacune : `status`, puis `journalctl`, puis l'hypothèse, puis la correction.

**C'est réussi si :**

- vous citez, pour chaque panne, la ligne de journal qui vous a mis sur la voie ;
- aucune n'est « réparée » par un redémarrage de la machine ;
- votre journal de bord permettrait à un autre de refaire le diagnostic.
:::
