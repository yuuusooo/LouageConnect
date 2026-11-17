-- =====================================================================
-- LouageConnect - Création de la base de données
-- Version cible : MySQL 8.0 (moteur InnoDB, jeu de caractères utf8mb4)
--
-- Contenu : 6 tables + 3 stations + 17 destinations.
-- Aucun compte utilisateur ni donnée de test n'est créé.
--
-- Règles garanties par MySQL (clés, UNIQUE, CHECK, colonne calculée) :
--   - un seul trajet par chauffeur
--   - une seule proposition par chauffeur et par demande
--   - au plus une proposition acceptée par demande
--   - 1 à 10 passagers par demande, 1 à 10 places par proposition
--
-- Règles vérifiées par le backend (non réalisables en SQL) :
--   - rôle et droits de l'utilisateur (passager, chauffeur, admin)
--   - la destination de la demande doit être celle du chauffeur
--   - places proposées >= nombre de passagers de la demande
--   - date et heure souhaitées non passées (US03)
--   - transitions de statuts et transactions (US06, US08, US10, US11, US13)
--
-- Ce script est conçu pour être exécuté UNE SEULE FOIS sur une base neuve.
-- Une seconde exécution échouera sur "Table already exists" : c'est voulu,
-- pour ne jamais dupliquer ni écraser de données.
-- =====================================================================

-- Pour repartir de zéro pendant le développement (ATTENTION : supprime
-- toutes les données), décommenter la ligne suivante :
-- DROP DATABASE IF EXISTS louageconnect;

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS louageconnect
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE louageconnect;

-- ---------------------------------------------------------------------
-- 1. stations : stations de départ (données fixes, 3 lignes)
-- ---------------------------------------------------------------------
CREATE TABLE stations (
  id   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_stations_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2. destinations : destinations d'arrivée (données fixes, 17 lignes)
--    Chaque destination appartient à UNE seule station (station_id).
--    La station d'un trajet se déduit donc de la destination.
-- ---------------------------------------------------------------------
CREATE TABLE destinations (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  station_id INT UNSIGNED NOT NULL,
  name       VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_destinations_name (name),
  KEY idx_destinations_station (station_id),
  CONSTRAINT fk_destinations_station
    FOREIGN KEY (station_id) REFERENCES stations (id)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 3. users : comptes passagers, chauffeurs et administrateurs
--    password_hash contient uniquement un hash (jamais le mot de passe).
--    Le compte admin sera créé plus tard par un script d'initialisation.
-- ---------------------------------------------------------------------
CREATE TABLE users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('passenger', 'driver', 'admin') NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 4. driver_routes : le trajet unique de chaque chauffeur
--    driver_id est la CLÉ PRIMAIRE : MySQL refuse une 2e ligne pour le
--    même chauffeur, donc un chauffeur a au maximum un trajet.
--    Le backend vérifie que l'utilisateur a bien le rôle 'driver'.
-- ---------------------------------------------------------------------
CREATE TABLE driver_routes (
  driver_id      INT UNSIGNED NOT NULL,
  destination_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (driver_id),
  KEY idx_driver_routes_destination (destination_id),
  CONSTRAINT fk_driver_routes_driver
    FOREIGN KEY (driver_id) REFERENCES users (id)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_driver_routes_destination
    FOREIGN KEY (destination_id) REFERENCES destinations (id)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 5. trip_requests : demandes de trajet des passagers (US03, US04)
--    Seule la destination est stockée : la station est retrouvée par
--    destinations.station_id (pas de doublon, pas d'incohérence).
--    status : pending = en attente, proposed = proposée,
--             confirmed = confirmée, cancelled = annulée.
-- ---------------------------------------------------------------------
CREATE TABLE trip_requests (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  passenger_id    INT UNSIGNED NOT NULL,
  destination_id  INT UNSIGNED NOT NULL,
  travel_date     DATE NOT NULL,
  travel_time     TIME NOT NULL,
  passenger_count TINYINT UNSIGNED NOT NULL,
  status          ENUM('pending', 'proposed', 'confirmed', 'cancelled')
                  NOT NULL DEFAULT 'pending',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                  ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  -- US04 : liste des demandes d'un passager
  KEY idx_trip_requests_passenger (passenger_id, created_at),
  -- US05 et US12 : demandes par destination, statut et date
  KEY idx_trip_requests_destination_status
      (destination_id, status, travel_date, travel_time),
  CONSTRAINT fk_trip_requests_passenger
    FOREIGN KEY (passenger_id) REFERENCES users (id)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_trip_requests_destination
    FOREIGN KEY (destination_id) REFERENCES destinations (id)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Un louage a au maximum 10 places
  CONSTRAINT chk_trip_requests_passenger_count
    CHECK (passenger_count BETWEEN 1 AND 10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 6. proposals : propositions de départ des chauffeurs (US06 à US13)
--    status : pending = en attente, accepted = acceptée, refused = refusée
--             par le passager, not_selected = non retenue (une autre a été
--             acceptée ou la demande a été annulée), cancelled = annulée
--             par le chauffeur.
--
--    accepted_trip_request_id (colonne calculée) vaut trip_request_id
--    quand la proposition est 'accepted', sinon NULL. Avec l'index UNIQUE,
--    MySQL refuse une 2e proposition acceptée pour la même demande
--    (les valeurs NULL multiples sont autorisées dans un index UNIQUE).
--
--    Les clés étrangères restent en RESTRICT : trip_request_id est la base
--    d'une colonne calculée STORED, CASCADE et SET NULL y sont interdits.
-- ---------------------------------------------------------------------
CREATE TABLE proposals (
  id                       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  trip_request_id          INT UNSIGNED NOT NULL,
  driver_id                INT UNSIGNED NOT NULL,
  departure_time           TIME NOT NULL,
  available_seats          TINYINT UNSIGNED NOT NULL,
  status                   ENUM('pending', 'accepted', 'refused',
                                'not_selected', 'cancelled')
                           NOT NULL DEFAULT 'pending',
  accepted_trip_request_id INT UNSIGNED
      GENERATED ALWAYS AS
      (CASE WHEN status = 'accepted' THEN trip_request_id ELSE NULL END)
      STORED,
  created_at               TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at               TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                           ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  -- Une seule proposition par chauffeur et par demande
  -- (sert aussi à lister les propositions d'une demande, US07)
  UNIQUE KEY uq_proposals_request_driver (trip_request_id, driver_id),
  -- Au plus une proposition acceptée par demande (US08)
  UNIQUE KEY uq_proposals_one_accepted (accepted_trip_request_id),
  -- US09 : suivi des propositions d'un chauffeur
  KEY idx_proposals_driver_status (driver_id, status),
  CONSTRAINT fk_proposals_trip_request
    FOREIGN KEY (trip_request_id) REFERENCES trip_requests (id)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_proposals_driver
    FOREIGN KEY (driver_id) REFERENCES users (id)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Un louage a au maximum 10 places
  CONSTRAINT chk_proposals_available_seats
    CHECK (available_seats BETWEEN 1 AND 10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Données initiales : 3 stations
-- ---------------------------------------------------------------------
INSERT INTO stations (name) VALUES
  ('Bab Saadoun'),
  ('Bab Aliwa'),
  ('Moncef Bey');

-- Identifiants des stations, pour rattacher chaque destination
SET @bab_saadoun = (SELECT id FROM stations WHERE name = 'Bab Saadoun');
SET @bab_aliwa   = (SELECT id FROM stations WHERE name = 'Bab Aliwa');
SET @moncef_bey  = (SELECT id FROM stations WHERE name = 'Moncef Bey');

-- ---------------------------------------------------------------------
-- Données initiales : 17 destinations (5 + 4 + 8)
-- ---------------------------------------------------------------------
INSERT INTO destinations (station_id, name) VALUES
  -- Bab Saadoun
  (@bab_saadoun, 'Bizerte'),
  (@bab_saadoun, 'Béja'),
  (@bab_saadoun, 'Jendouba'),
  (@bab_saadoun, 'Le Kef'),
  (@bab_saadoun, 'Tabarka'),
  -- Bab Aliwa
  (@bab_aliwa, 'Nabeul'),
  (@bab_aliwa, 'Hammamet'),
  (@bab_aliwa, 'Kélibia'),
  (@bab_aliwa, 'Zaghouan'),
  -- Moncef Bey
  (@moncef_bey, 'Sousse'),
  (@moncef_bey, 'Monastir'),
  (@moncef_bey, 'Kairouan'),
  (@moncef_bey, 'El Jem'),
  (@moncef_bey, 'Mahdia'),
  (@moncef_bey, 'Sfax'),
  (@moncef_bey, 'Gabès'),
  (@moncef_bey, 'Sidi Bouzid');

-- ---------------------------------------------------------------------
-- Vérification (lecture seule) : doit afficher 17 lignes
-- ---------------------------------------------------------------------
SELECT s.name AS station, d.name AS destination
FROM destinations d
JOIN stations s ON s.id = d.station_id
ORDER BY s.id, d.id;