-- Base de l'intranet d'Hexalog : structure et données de départ
CREATE TABLE IF NOT EXISTS expeditions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reference VARCHAR(20) NOT NULL UNIQUE,
    client VARCHAR(80) NOT NULL,
    destination VARCHAR(80) NOT NULL,
    statut VARCHAR(30) NOT NULL,
    date_prevue DATE NOT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
INSERT IGNORE INTO expeditions (reference, client, destination, statut, date_prevue) VALUES
 ('EXP-27-0001', 'Brasserie Corrézienne', 'Brive-la-Gaillarde', 'livrée', CURDATE() - INTERVAL 3 DAY),
 ('EXP-27-0002', 'Meubles Delpech', 'Tulle', 'livrée', CURDATE() - INTERVAL 2 DAY),
 ('EXP-27-0003', 'Pharmacie du Centre', 'Ussel', 'en transit', CURDATE()),
 ('EXP-27-0004', 'Coopérative Limousine', 'Limoges', 'en transit', CURDATE()),
 ('EXP-27-0005', 'Garage Martinie', 'Objat', 'en préparation', CURDATE() + INTERVAL 1 DAY),
 ('EXP-27-0006', 'Librairie Les Mots', 'Périgueux', 'en préparation', CURDATE() + INTERVAL 1 DAY),
 ('EXP-27-0007', 'Fromagerie des Monts', 'Égletons', 'à planifier', CURDATE() + INTERVAL 2 DAY),
 ('EXP-27-0008', 'Électricité Veyssière', 'Malemort', 'à planifier', CURDATE() + INTERVAL 3 DAY);
