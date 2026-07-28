-- =====================================================
-- MEDIFLOW — Schéma de base de données MySQL
-- À exécuter une seule fois sur ton serveur MySQL.
-- =====================================================

CREATE DATABASE IF NOT EXISTS mediflow
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mediflow;

-- ---------- Comptes cabinet ----------
CREATE TABLE IF NOT EXISTS accounts (
  id            VARCHAR(40)   PRIMARY KEY,
  email         VARCHAR(255)  NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,
  prenom        VARCHAR(120)  NOT NULL,
  nom           VARCHAR(120)  NOT NULL,
  role          VARCHAR(120)  DEFAULT 'Médecine générale',
  created_at    DATETIME      DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------- Patients ----------
CREATE TABLE IF NOT EXISTS patients (
  id               VARCHAR(40)   PRIMARY KEY,
  account_id       VARCHAR(40)   NOT NULL,
  nom              VARCHAR(120)  NOT NULL,
  prenom           VARCHAR(120)  NOT NULL,
  naissance        DATE,
  tel              VARCHAR(40),
  email            VARCHAR(255),
  secu             VARCHAR(60),
  adresse          VARCHAR(255),
  allergies        VARCHAR(255)  DEFAULT 'Aucune connue',
  antecedents      VARCHAR(255)  DEFAULT 'RAS',
  notes            TEXT,
  derniere_visite  DATE,
  created_at       DATETIME      DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
  INDEX idx_patients_account (account_id)
) ENGINE=InnoDB;

-- ---------- Rendez-vous ----------
CREATE TABLE IF NOT EXISTS appointments (
  id             VARCHAR(40)   PRIMARY KEY,
  account_id     VARCHAR(40)   NOT NULL,
  patient_id     VARCHAR(40)   NOT NULL,
  date           DATE          NOT NULL,
  heure          VARCHAR(5)    NOT NULL,
  motif          VARCHAR(255),
  type           VARCHAR(60)   DEFAULT 'Consultation',
  statut         VARCHAR(30)   DEFAULT 'En attente',
  rappel_envoye  TINYINT(1)    DEFAULT 0,
  created_at     DATETIME      DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  INDEX idx_appointments_account (account_id),
  INDEX idx_appointments_date (date)
) ENGINE=InnoDB;

-- ---------- Consultations ----------
CREATE TABLE IF NOT EXISTS consultations (
  id           VARCHAR(40)   PRIMARY KEY,
  account_id   VARCHAR(40)   NOT NULL,
  patient_id   VARCHAR(40)   NOT NULL,
  date         DATE          NOT NULL,
  motif        VARCHAR(255),
  diagnostic   VARCHAR(255),
  traitement   TEXT,
  duree        INT           DEFAULT 15,
  notes        TEXT,
  tarif        DECIMAL(8,2)  DEFAULT 25.00,
  paye         TINYINT(1)    DEFAULT 0,
  created_at   DATETIME      DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  INDEX idx_consultations_account (account_id),
  INDEX idx_consultations_date (date)
) ENGINE=InnoDB;
