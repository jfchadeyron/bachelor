@@ fin questions

:::indices Un coup de pouce par question
1. Refaites `ls -l` sur un fichier créé dans un dossier **sans** setgid. Quel est le groupe principal d'Alice ?
2. Regardez les droits du groupe sur le fichier d'Alice, avec le umask de l'étape 2.
3. Lisez la ligne sudoers comme une liste blanche : tout ce qui n'y est pas est refusé.
4. Combien de services `*` recouvre-t-il ? Et `systemctl edit`, que permet-il d'écrire, avec les droits de root ?
:::

@@ fin dépannage

:::defi Défi : le dossier qui résiste à ses utilisateurs
Créez un dossier *Projets* où deux services travaillent ensemble : chacun modifie les fichiers de l'autre, personne d'autre n'entre, et un fichier créé demain aura automatiquement les bons droits.

**C'est réussi si :**

- le test est fait avec deux vrais comptes, dans les **deux** sens ;
- un troisième compte est refusé ;
- `getfacl` montre vos lignes `default:`, et vous savez dire à quoi sert chacune.
:::
