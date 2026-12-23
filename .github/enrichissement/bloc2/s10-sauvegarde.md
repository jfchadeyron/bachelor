@@ avant à-retenir

### Exercice guidé : combien de place, combien de perte ?

Un serveur de fichiers contient 200 Go, dont 5 Go changent chaque jour. Sauvegarde chaque soir à 22 h, quatre semaines de conservation. Comparez l'espace nécessaire avec une complète chaque dimanche et des incrémentales les autres jours, puis avec l'incrémental permanent. Un rançongiciel frappe mercredi à 16 h 30 : que perd-on ?

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
1. **Complète hebdomadaire** : 4 complètes × 200 Go = 800 Go ; 6 incrémentales × 4 semaines × 5 Go = 120 Go. Total : **920 Go**.
2. **Incrémental permanent** (comme Proxmox Backup Server) : 200 Go une seule fois, puis 27 × 5 Go = 135 Go. Total : **335 Go**, avant même la compression.
3. **La perte** : la dernière sauvegarde date de mardi 22 h. De mardi 22 h à mercredi 16 h 30, il y a **18 h 30** de travail perdu, c'est-à-dire toute la journée de mercredi.
4. **Pour perdre moins** : sauvegarder à midi en plus. Coût : presque rien en incrémental permanent. Perte maximale : une demi-journée.

Changer de **méthode** a divisé l'espace par presque trois. C'est cette place gagnée qui permet de sauvegarder plus souvent.
:::
