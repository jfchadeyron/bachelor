@@ fin conventions

### Les mots de l'interface en français

L'interface de Proxmox est traduite, et les mots changent un peu d'une version à l'autre. Les fiches emploient le terme du métier ; voici ce que vous lirez à l'écran.

| Dans les TP | À l'écran, en français | Remarque |
|---|---|---|
| Snapshot | **Instantané** | *Créer un instantané*, *Retour en arrière* |
| Snapshot (mode de sauvegarde) | **Instantané** | attention, même mot : ici, la VM est copiée sur un autre serveur sans être arrêtée |
| Discard | **Abandonner** | case de l'onglet *Disques* |
| File Restore | **Restauration de fichiers** | dans la liste des sauvegardes |
| Backup now | **Sauvegarder maintenant** | onglet *Sauvegarde* de la VM |
| Domaine (de connexion) | **Royaume** | choisir *Proxmox VE authentication server* |
| Créer VM | **Créer une VM** | bouton bleu, en haut à droite |

:::info D'où viennent les captures des TP
Elles ont été faites sur une maquette du lab numéro 9 (mêmes logiciels, mêmes adresses en `10.20.9.x`), avec Proxmox VE 9.3, Zabbix 7.0 et GLPI 11. Votre écran peut différer par un détail : une version, un nombre, une heure. Dans les sorties de commandes, comparez le **sens** de la réponse, pas chaque chiffre.
:::
