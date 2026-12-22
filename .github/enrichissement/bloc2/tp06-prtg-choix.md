@@ tete partie-c

:::info Le vocabulaire de PRTG, du plus grand au plus petit
**Sonde** (*probe*, la machine qui mesure) → **groupe** → **appareil** (*device*, une machine surveillée) → **capteur** (*sensor*, une mesure) → **canal** (*channel*, une valeur du capteur).

| PRTG | Zabbix | Nagios |
|---|---|---|
| appareil | hôte | host |
| capteur | élément + déclencheur | service |
| limite d'un canal | seuil d'un déclencheur | `-w` et `-c` d'un plugin |
| gabarit d'appareil | modèle | modèle (`register 0`) |

Vous connaissez déjà les idées ; seuls les mots changent. C'est cela, savoir choisir un outil.
:::

@@ fin d.1

:::comprendre L'héritage : régler une fois, en haut
Un réglage fait sur le **groupe** descend vers tous ses appareils, puis vers tous leurs capteurs. Décocher *Inherit from…* à un étage coupe la descente **à cet endroit seulement**.

Si un capteur affiche une erreur de connexion, remontez : le capteur hérite-t-il de l'appareil ? L'appareil hérite-t-il du groupe ? Le groupe a-t-il les bons identifiants ? Neuf fois sur dix, la case est restée cochée sur le groupe : il hérite alors de la racine, qui est vide.
:::

@@ fin g.1

:::exemple Une case de la grille bien justifiée
Critère « Temps pour superviser un serveur Linux de plus ».

| Outil | Note | Justification acceptable |
|---|---|---|
| Nagios Core | 2 / 4 | « 15 min mesurées au TP 3 : installer NRPE, écrire six commandes et six services. Un modèle réduit le travail, mais il faut éditer des fichiers à chaque fois. » |
| Zabbix | 4 / 4 | « 4 min mesurées au TP 4 : installer l'agent, créer l'hôte, choisir un modèle. L'enregistrement automatique le ferait tout seul. » |

Ce qui **ne suffit pas** : « Zabbix est plus simple ». Plus simple que quoi, mesuré comment ? Remplacez ces durées par les vôtres.
:::

@@ fin g.2

:::comprendre La structure d'une recommandation en dix lignes
1. **Le besoin**, en une phrase, avec les mots du client (combien de machines, qui s'en occupe, quel budget).
2. **La recommandation**, tout de suite : « Nous conseillons … ».
3. **Trois raisons**, chacune reliée à un critère de la grille.
4. **Ce que l'on perd** avec ce choix. Une recommandation sans inconvénient n'est pas crédible.
5. **Ce qui vous ferait changer d'avis** : « au-delà de 100 capteurs… », « si l'équipe s'agrandit… ».

Commencer par la conclusion : le responsable qui ne lit que deux lignes doit repartir avec la réponse.
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Calculez d'abord une moyenne par serveur, puis comparez avec les 100 capteurs de la licence gratuite.
2. Quel agent était déjà là depuis le TP 2 ? Et que fournit Windows d'origine ?
3. Combien de fois devriez-vous changer le mot de passe s'il expirait ?
4. Que peut faire quelqu'un qui prend le contrôle de sup-win-01 ? Relisez l'encadré de la partie D.1.
5. Trois questions pour comparer : qui le voit, que devient l'alerte, que reste-t-il comme trace ?
:::

@@ fin dépannage

:::defi Défi : défendre votre choix (15 min, à deux)
Votre voisin joue la directrice d'une des trois entreprises. Vous avez **deux minutes** pour la convaincre, sans aucun terme technique qu'elle ne connaîtrait pas. Elle pose ensuite deux questions : « Pourquoi pas le moins cher ? » et « Que se passe-t-il si vous partez ? »

**C'est réussi si** elle sait redire votre recommandation et une de ses raisons. Puis échangez les rôles.
:::
