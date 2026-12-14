SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS photogallery
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE photogallery;

DROP TABLE IF EXISTS poze;
DROP TABLE IF EXISTS categorii;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categorii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE poze (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  categorie_id INT UNSIGNED NULL,
  titlu VARCHAR(100) NOT NULL,
  favorit BOOLEAN NOT NULL DEFAULT FALSE,
  vizibilitate ENUM('Public', 'Private', 'Shared') NOT NULL DEFAULT 'Public',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_poze_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_poze_categorie
    FOREIGN KEY (categorie_id) REFERENCES categorii (id) ON DELETE SET NULL,
  INDEX idx_poze_user (user_id)
);

-- Date inițiale
INSERT INTO categorii (nume) VALUES ('Natură'), ('Călătorii'), ('Portrete');

INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Ana Demo', 'ana@photogallery.local', '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC'),
  (2, 'Bogdan Demo', 'bogdan@photogallery.local', '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC');

INSERT INTO poze (user_id, categorie_id, titlu, favorit, vizibilitate) VALUES
  (1, 1, 'Apus_la_mare.jpg', TRUE, 'Public'),
  (1, 2, 'Portret_studio.png', FALSE, 'Private'),
  (1, 3, 'Bucuresti_noaptea.jpg', FALSE, 'Shared'),
  (2, 1, 'Muntii_Bucegi.jpg', TRUE, 'Public'),
  (2, NULL, 'Pisica_mea.jpg', FALSE, 'Private');