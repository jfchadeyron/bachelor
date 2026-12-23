@@ fin partie-a

:::exemple Transformer une phrase en exigence, sur un autre cas
La direction d'une clinique vétérinaire écrit : « *Les ordonnances doivent toujours être disponibles pendant les consultations.* »

| Id | Exigence | Type | Critère de vérification |
|---|---|---|---|
| EX-01 | Le logiciel d'ordonnances est disponible du lundi au samedi de 8 h à 19 h | disponibilité | moins de 1 h d'arrêt par mois dans cette plage, mesurée par la supervision |
| EX-02 | Après une panne, le service revient en moins de 30 minutes | continuité (**RTO**) | essai de reprise chronométré, deux fois par an |
| EX-03 | Aucune ordonnance validée depuis plus de 15 minutes n'est perdue | continuité (**RPO**) | essai de restauration : âge de la dernière donnée retrouvée |

« Toujours » n'est pas vérifiable. « Moins d'une heure par mois, mesurée par la supervision » l'est. **Le test :** si deux personnes honnêtes peuvent être en désaccord sur « c'est respecté ou non », le critère n'est pas assez précis.
:::

:::comprendre RTO et RPO sur une ligne de temps
```
      dernière sauvegarde            panne                 service rétabli
 ───────────●─────────────────────────✖──────────────────────────●──────────▶
            │◀──── données perdues ───▶│◀──── durée d'arrêt ─────▶│
                      RPO                         RTO
```

Le **RPO** regarde en arrière et se règle avec la **fréquence des sauvegardes**. Le **RTO** regarde en avant et se règle avec la **façon de reconstruire**. On peut être excellent sur l'un et mauvais sur l'autre.
:::

@@ fin partie-c

:::exemple Une grille pondérée, sur un autre sujet : choisir un véhicule de livraison
| Critère | Poids | Utilitaire diesel | Utilitaire électrique |
|---|---|---|---|
| Autonomie (tournées de 220 km) | 40 % | 5 (900 km) | 3 (300 km, suffisant l'été, juste l'hiver) |
| Coût sur 4 ans | 35 % | 3 | 4 |
| Accès au centre-ville | 25 % | 1 (interdit en 2028) | 5 |
| **Total** | 100 % | **3,30** | **3,85** |

Le calcul : 0,40 × 5 + 0,35 × 3 + 0,25 × 1 = 3,30.

**L'étape que presque tout le monde oublie :** changer les poids pour voir si le résultat tient. Avec 60 % pour l'autonomie, 25 % pour le coût et 15 % pour l'accès, le diesel repasse devant (3,90 contre 3,55). Le choix dépend donc de l'importance de l'autonomie, et il faut **le dire**.
:::

@@ code 3

:::comprendre Le seuil de rentabilité, sans tâtonner
À partir de quel abonnement mensuel le cloud devient-il plus cher ? Les autres coûts du cloud sont fixes :

seuil = (total sur site − administration cloud − projet de migration) ÷ 36 mois

Calculez-le **avant** de regarder votre estimation. Vous saurez alors si votre conclusion est solide (l'abonnement est très loin du seuil) ou fragile (il en est proche : une petite erreur d'hypothèse change tout).
:::

@@ fin partie-f

:::exemple Un risque bien décrit, un risque mal décrit
| | Risque | Probabilité | Impact | Parade | Signal d'alerte |
|---|---|---|---|---|---|
| ✗ | « Problème réseau » | moyenne | fort | « faire attention » | |
| ✓ | L'agence de Tulle perd sa connexion Internet pendant les heures de travail | moyenne (2 fois en 2026) | fort : 8 personnes sans intranet | secours 4G sur le routeur, essai trimestriel | la supervision ne voit plus l'agence depuis 2 min |

Le bon risque dit **quoi, où, pour qui**, et sa parade peut être vérifiée.
:::

@@ fin partie-g

:::astuce Cinq diapositives, cinq phrases
Avant d'ouvrir le logiciel de présentation, écrivez **une phrase par diapositive**. Lues à la suite, elles doivent former un récit que la direction comprend :

1. « Notre serveur arrive en fin de garantie, et une panne comme celle de mars coûte une journée de travail. »
2. « Nous recommandons … »
3. « Sur trois ans, cela coûte … contre … »
4. « Le principal risque est … ; voici comment nous le réduisons. »
5. « Nous vous demandons de valider … avant le … »

Le titre de chaque diapositive **est** cette phrase, pas « Coûts » ou « Risques ».
:::

@@ fin questions

:::indices Un coup de pouce par question
1. Énumérez ce qui doit tomber en panne pour que l'intranet s'arrête une journée. Combien y a-t-il d'éléments en un seul exemplaire ?
2. Changez une seule valeur dans `tco.py`. Pour le RPO : quelle est la fréquence de vos sauvegardes ?
3. Pour chaque brique, demandez : sous quel format est-ce que je récupère mes données ? Un autre fournisseur sait-il lire ce format ?
4. Il n'y a pas de bonne réponse unique : choisissez-en un, dites pourquoi, et comment on s'en apercevrait à temps.
:::

:::defi Défi : défendre la solution que vous n'avez pas choisie
En deux minutes, plaidez pour la solution que votre dossier **écarte**, avec de vrais arguments. Votre binôme joue la direction et doit hésiter.

**C'est réussi si :**

- aucun argument n'est faux ;
- vous avez trouvé au moins un cas où cette solution serait **meilleure** (taille, budget, contrainte) ;
- ce cas est ajouté à la section 12 de votre dossier : « notre recommandation changerait si… ».
:::
