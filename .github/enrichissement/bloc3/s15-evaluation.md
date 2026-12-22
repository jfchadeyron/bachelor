@@ fin ce-qui-est-évalué

### Où vous situer : les niveaux de maîtrise

Le barème exact est sur le sujet. Ce tableau dit ce qui distingue une réalisation d'une autre.

| Axe | Fragile | Satisfaisant | Très satisfaisant |
|---|---|---|---|
| Administrer | on suit la fiche ; on ne sait pas dire ce que l'on perd si un nœud tombe | quorum, stockage partagé et HA expliqués ; panne provoquée et mesurée | points uniques de défaillance repérés et hiérarchisés, parade chiffrée |
| Automatiser | `apply` lancé sans lire le plan ; second passage qui modifie encore | plan relu, second passage sans changement, secrets hors du dépôt | dérive détectée et corrigée par le code ; reconstruction complète en une commande |
| Concevoir | une seule solution, choisie d'avance | trois solutions, critères pondérés, TCO | sensibilité étudiée (« si le prix double… »), limites du choix reconnues |
| Mettre en production | bascule réussie, sans critère d'arrêt | plan minuté, recette, go ou no go écrit avant | retour arrière essayé et chronométré, transmission testée par un collègue |
| Exploiter le cloud | droits larges, coûts ignorés | moindre privilège prouvé par un refus, alarme testée, budget | restauration chronométrée, comparée au RTO ; plan de sortie |
| Communiquer | lecture des diapositives | message clair, durée tenue, réponses justifiées | sait dire « je ne sais pas, voici comment je chercherais » |

@@ fin la-présentation-et-lentretien

### Dix questions pour préparer l'entretien

Répondez à voix haute, une minute par question. Si vous restez sans rien dire plus de dix secondes, notez la séance à revoir.

1. Votre cluster a trois nœuds. Pourquoi pas deux ? Et quatre, est-ce mieux ?
2. Qu'a perdu un utilisateur pendant la reprise après panne d'un nœud ?
3. Où est écrit le mot de passe de la base dans votre projet, à chaque étape ?
4. Un collègue a modifié une VM à la main. Comment le voyez-vous ? Que faites-vous ?
5. Pourquoi Ansible **et** OpenTofu ? Lequel garderiez-vous s'il n'en fallait qu'un ?
6. Votre image contient une faille critique annoncée ce matin. Décrivez votre journée.
7. Qu'est-ce qui vous aurait fait renoncer à la bascule, et à quelle heure ?
8. Quelle ligne de la facture cloud pèse le plus ? Comment la réduire de moitié ?
9. Le fournisseur double ses prix. Combien de temps pour partir, et qu'est-ce qui vous retient ?
10. Si c'était à refaire, que changeriez-vous ?

:::exemple Une réponse construite, sur la question 1
« Avec deux nœuds, la majorité est de deux : si l'un tombe, l'autre n'a qu'une voix sur deux, il se fige pour ne pas risquer deux versions des données. À trois, la majorité est toujours de deux : on supporte **une** panne. Avec quatre, il en faut trois : on ne supporte toujours qu'une panne, en payant un nœud de plus. C'est pourquoi on choisit un nombre **impair**. »

La structure : la règle, son application à mon cas, sa conséquence. Trente secondes, sans jargon inutile.
:::
