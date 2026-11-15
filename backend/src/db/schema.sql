-- LouageConnect schema (MySQL 8 / MariaDB compatible).
-- Executed by `npm run db:init`. Changing this file affects everyone:
-- announce it to the team and merge it quickly.

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  role          ENUM('passenger', 'driver', 'admin') NOT NULL,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Preloaded stations / destinations (see seed.sql). No admin CRUD in V1/V2 (US15 = WON'T).
CREATE TABLE IF NOT EXISTS stations (
  id   INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

-- Destinations served by a driver, chosen at sign-up (US01), used to filter requests (US05).
CREATE TABLE IF NOT EXISTS driver_destinations (
  driver_id  INT UNSIGNED NOT NULL,
  station_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (driver_id, station_id),
  FOREIGN KEY (driver_id)  REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (station_id) REFERENCES stations(id)
);

CREATE TABLE IF NOT EXISTS trip_requests (
  id                     INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  passenger_id           INT UNSIGNED NOT NULL,
  origin_station_id      INT UNSIGNED NOT NULL,
  destination_station_id INT UNSIGNED NOT NULL,
  travel_date            DATE NOT NULL,
  travel_time            TIME NOT NULL,
  passengers_count       TINYINT UNSIGNED NOT NULL,
  status                 ENUM('PENDING', 'PROPOSED', 'CONFIRMED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  created_at             TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (passenger_id)           REFERENCES users(id),
  FOREIGN KEY (origin_station_id)      REFERENCES stations(id),
  FOREIGN KEY (destination_station_id) REFERENCES stations(id),
  INDEX idx_requests_passenger (passenger_id),
  INDEX idx_requests_destination_status (destination_station_id, status)
);

CREATE TABLE IF NOT EXISTS proposals (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  request_id      INT UNSIGNED NOT NULL,
  driver_id       INT UNSIGNED NOT NULL,
  departure_time  TIME NOT NULL,
  available_seats TINYINT UNSIGNED NOT NULL,
  status          ENUM('PENDING', 'ACCEPTED', 'REFUSED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (request_id) REFERENCES trip_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (driver_id)  REFERENCES users(id),
  INDEX idx_proposals_request (request_id),
  INDEX idx_proposals_driver (driver_id)
);
