@@ code 5

:::comprendre Pourquoi un compte « glpi » dans la base ?
GLPI pourrait fonctionner avec le compte `root` de MariaDB. Mais si une faille permettait un jour de lire la configuration de GLPI, l'attaquant aurait **toutes** les bases. Avec `glpi@localhost`, il n'a que celle de GLPI, et seulement depuis cette machine.

`GRANT SELECT ON mysql.time_zone_name` : un droit de **lecture** sur une seule table, pour connaître les noms des fuseaux horaires. Un seul droit de plus, justifié : c'est la bonne façon de faire.
:::

@@ code 7

:::ecran srv-lnx-02 | lab 9
$ … bin/console system:check_requirements | grep -E 'REQUIRED|SECURITY' | grep -v OK
| [SECURITY] Security configuration for sessions     | [SKIPPED]  |          |
---
:::

Une ligne `[REQUIRED]` en plus ? Elle donne le nom de l'extension PHP qui manque : `sudo apt install php8.4-<nom>`, puis `sudo systemctl restart php8.4-fpm`.

@@ fin b.5

:::captures
glpi-inst-4.png | Assistant GLPI : boutons Installer et Mettre à jour | **Installer**, pas *Mettre à jour*. En cas d'erreur, l'assistant répond qu'il ne trouve pas la version : revenez en arrière.
glpi-inst-base.png | Assistant GLPI : connexion à la base localhost avec le compte glpi | Serveur `localhost`, compte `glpi`, le mot de passe choisi en B.2.
glpi-inst-7.png | Assistant GLPI : choix de la base existante glpi | Cochez la base **glpi existante**, en bas ; laissez le champ du haut vide.
:::

@@ fin c.3

:::exemple Calculer une priorité, deux cas
**Cas 1.** « Le module de facturation affiche une erreur, personne ne peut facturer, la clôture est ce soir. » Impact : tout un service, bloqué → *Haut*. Urgence : l'échéance est dans quelques heures → *Très haute*. Priorité : **Très haute**.

**Cas 2.** « Mon fond d'écran a disparu. » Impact : une personne, qui peut travailler → *Très bas*. Urgence : aucune échéance → *Basse*. Priorité : **Très basse** ou **Basse**.

Deux pièges : l'urgence n'est pas l'**agacement** de la personne, et l'impact n'est pas son **grade**. Demandez toujours : combien de personnes, qu'est-ce qui est bloqué, jusqu'à quand peut-on attendre ?
:::

@@ fin d.1

:::capture glpi-ticket-creation.png | Formulaire de création d'un ticket dans GLPI 11 | La création du ticket de Mme Dubois.
1. Le titre : le service, puis le symptôme. Pas « Problème » ni « Urgent ».
2. Incident ou demande.
3. La catégorie, qui choisit le groupe à votre place.
4. La source : *Phone* pour un appel.
5. L'urgence, évaluée avec la demandeuse.
6. L'impact, évalué par vous. La **priorité**, grisée en dessous, se calcule toute seule.
:::

:::capture glpi-ticket-suivi.png | Ticket GLPI résolu avec description, suivi, tâche et solution | À quoi ressemble un ticket bien tenu, une fois résolu. De haut en bas : la **description**, avec les mots de la demandeuse ; le **suivi** du niveau 1 (ce qui a été vérifié, pas « je regarde ») ; la **tâche** du niveau 2 (le diagnostic et le temps passé) ; la **solution** (cause, action, vérification côté utilisateur).
:::

:::comprendre Les quatre questions auxquelles un bon suivi répond
1. **Qu'ai-je vérifié ?** « `sante.php` répond BASE-KO » et non « ça ne marche pas ».
2. **Qu'est-ce que j'en conclus ?** « La page fonctionne, la base non. »
3. **Que se passe-t-il ensuite ?** « Transmis à Exploitation N2. »
4. **La demandeuse sait-elle où on en est ?** Sinon, elle rappellera.

Test simple : si vous partiez maintenant, un collègue pourrait-il continuer sans vous appeler ?
:::

@@ fin d.4

:::capture glpi-liste.png | Liste des tickets de GLPI avec priorité, demandeur, catégorie | La liste des tickets en cours : le titre et la priorité suffisent-ils pour savoir par quoi commencer ? Si non, ce sont vos titres qu'il faut revoir.
:::

@@ fin d.5

:::exemple Les cinq pourquoi, sur un autre cas
*L'imprimante de l'accueil s'arrête tous les lundis.*

1. Pourquoi ? Elle affiche « mémoire pleine ».
2. Pourquoi ? Un document de 300 pages reste bloqué dans la file.
3. Pourquoi ? Il est envoyé automatiquement chaque lundi à 6 h.
4. Pourquoi ? Un rapport créé pour une ancienne directrice n'a jamais été arrêté.
5. Pourquoi ? **Personne ne fait la liste des tâches automatiques quand quelqu'un quitte l'entreprise.**

Redémarrer l'imprimante est un **contournement**. Arrêter ce rapport corrige le **cas**. Ajouter « tâches automatiques » à la procédure de départ corrige la **cause**. À vous, avec le disque plein.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Lequel change à chaque mise à jour de GLPI ? Lequel contient ce que les gens ont écrit ?
2. Qui connaît ces noms de comptes ? Et un compte qui ne sert à personne, à quoi sert-il ?
3. Combien de personnes ne peuvent plus travailler dans chaque cas ? Y a-t-il une heure limite ?
4. Que se passe-t-il pour les autres quand le premier est résolu ? Et qu'apprend-on en comptant les doublons ?
5. Le service remarche : est-ce que cela peut se reproduire demain ?
6. Combien d'alertes *Avertissement* avez-vous eues cette semaine ? Imaginez un ticket pour chacune.
7. Comparez ce que chacun peut lire, modifier et supprimer.
:::

@@ fin dépannage

:::defi Défi : la demi-heure la plus chargée du mois
Un camarade joue trois utilisateurs. En dix minutes, il vous appelle trois fois, avec des histoires de son invention : une vraie panne, une demande, et un appel vague (« ça rame »).

Vous ne touchez **aucun serveur** : vous enregistrez, qualifiez, priorisez et répondez.

**C'est réussi si :**

- trois tickets complets existent dix minutes après le dernier appel ;
- vous avez posé les questions qui manquaient : depuis quand, qui d'autre, quel message exact, qu'est-ce qui a changé ;
- vous justifiez l'ordre dans lequel vous les traiteriez ;
- votre camarade dit avoir compris ce qui allait se passer ensuite.
:::
