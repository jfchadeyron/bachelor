@@ fin partie-b

:::exemple Une fiche réflexe, sur un incident que vous n'aurez pas
**« Un utilisateur ne peut plus ouvrir de session Windows »**

| Étape | Test | Si oui | Si non |
|---|---|---|---|
| 1 | D'autres personnes ont-elles le même problème ? | incident général : aller en 4 | étape 2 |
| 2 | Le compte est-il verrouillé ? (Utilisateurs et ordinateurs AD → onglet Compte) | chercher d'où viennent les essais, puis déverrouiller | étape 3 |
| 3 | Le mot de passe a-t-il expiré ? | réinitialiser, avec changement obligatoire | étape 4 |
| 4 | Le contrôleur répond-il ? `ping 10.20.N.10`, `nslookup hexalog.local 10.20.N.10` | étape 5 | incident majeur : traiter srv-win-01 d'abord |
| 5 | L'heure du poste est-elle juste ? (Kerberos refuse au-delà de 5 minutes d'écart) | escalader, avec le résultat des étapes 1 à 5 | corriger l'heure |

**Qui prévenir** : le demandeur ; toute l'entreprise si l'étape 4 échoue. **Vérification finale** : la personne ouvre sa session devant vous, ou au téléphone.

Ce qui en fait une bonne fiche : une question par ligne, une réponse par oui ou non, une commande prête à taper, une porte de sortie.
:::

@@ fin c.1

:::comprendre La méthode en une minute, quand la pression monte
1. **Respirez, notez l'heure.** Trente secondes ne changent rien à la panne ; une action au hasard peut l'aggraver.
2. **Reproduisez** le problème de vos yeux.
3. **Coupez le problème en deux.** L'intranet est en panne ? Testez au milieu : `curl` depuis srv-lnx-01 lui-même. Ça marche : le problème est devant (réseau, DNS, pare-feu). Ça ne marche pas : il est dedans (nginx, PHP, base).
4. **Une hypothèse, un test, un résultat.** Écrivez les trois avant de passer à la suivante.
5. **Une seule correction à la fois.** Si elle ne change rien, annulez-la.
6. **Vérifiez côté utilisateur**, puis seulement dites « c'est rétabli ».

« Qu'est-ce qui a changé récemment ? » reste la question la plus rentable du métier.
:::

:::exemple Un suivi de diagnostic qui vaut des points
> **9 h 12** Vérifié : la page affiche une erreur 502 depuis mon PC, et aussi en local sur srv-lnx-01 (`curl -I http://localhost/`). Donc ce n'est ni le réseau ni le DNS.
>
> **9 h 14** Hypothèse : nginx tourne, mais PHP ne répond pas. Test : `systemctl status php8.4-fpm` → *inactive (dead)* depuis 9 h 03. Confirmé.
>
> **9 h 15** `journalctl -u php8.4-fpm` : arrêt normal, demandé, pas de plantage. Je relance et je surveille ; la question « qui l'a arrêté ? » reste ouverte.
>
> **9 h 17** Rétabli : `sante.php` répond BASE-OK, la liste s'affiche, le scénario web est repassé au vert.

Un lecteur qui n'était pas là comprend ce qui a été cherché, trouvé et fait.
:::

@@ fin d.1

:::exemple Calculer MTTA et MTTR
| Incident | Détecté | Pris en charge | Rétabli | Prise en charge | Rétablissement |
|---|---|---|---|---|---|
| A | 9 h 05 | 9 h 08 | 9 h 25 | 3 min | 20 min |
| B | 9 h 30 | 9 h 41 | 10 h 20 | 11 min | 50 min |
| C | 10 h 40 | 10 h 42 | 10 h 52 | 2 min | 12 min |

**MTTA** = (3 + 11 + 2) ÷ 3 = **5 min 20 s**. **MTTR** = (20 + 50 + 12) ÷ 3 = **27 min 20 s**.

Une moyenne cache des choses : ici, l'incident B pèse à lui seul plus de la moitié du temps. Commentez toujours le plus long. Écrivez aussi votre définition : ici, le rétablissement se compte **depuis la détection**.
:::

@@ fin d.2

:::exemple Une action qui sert à quelque chose
| Insuffisant | Utile |
|---|---|
| « Faire plus attention » | « Ajouter un contrôle du port 53 de srv-win-01 dans Zabbix, sévérité Haut : N. Fournier, avant le 12 février » |
| « Améliorer la supervision » | « Passer l'alerte d'espace libre de 10 % à 20 % sur srv-lnx-01 : astreinte, cette semaine » |
| « Former les équipes » | « Ajouter le cas *502 après une mise à jour de PHP* à la fiche réflexe, et la faire tester par un collègue » |

Une bonne action est **vérifiable** : dans un mois, on saura dire si elle a été faite.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Dans votre main courante, cherchez les incidents dont la colonne « vu par » ne contient qu'un appel. Que regardait la supervision à ce moment : la machine, le service, ou ce que l'utilisateur voulait **faire** ?
2. Comparez, pour cet incident, trois choses dans les deux outils : est-ce surveillé ? avec quel seuil ? à quel intervalle ?
3. Reprenez impact et urgence, avec ce que vous saviez **à ce moment-là**, pas avec ce que vous avez appris ensuite.
4. Qu'avez-vous dû chercher ailleurs pendant que vous la suiviez ? C'est la ligne qui manque.
5. Additionnez les minutes par activité : comprendre, chercher un accès, attendre, réparer, écrire. La plus longue désigne l'amélioration.
:::
