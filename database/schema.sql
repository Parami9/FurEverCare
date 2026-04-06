-- ============================================================
--  FurEverCare Database Schema
--  Run: mysql -u root -p < database/schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS furevercare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE furevercare;

-- ─── USERS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  name         VARCHAR(100)  NOT NULL,
  email        VARCHAR(100)  NOT NULL UNIQUE,
  password     VARCHAR(255)  NOT NULL,
  phone        VARCHAR(20),
  address      TEXT,
  role         ENUM('user','admin') DEFAULT 'user',
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─── PETS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pets (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  owner_id     INT NOT NULL,
  name         VARCHAR(100) NOT NULL,
  species      VARCHAR(50)  NOT NULL,
  breed        VARCHAR(100),
  age          INT,
  weight       DECIMAL(5,2),
  gender       ENUM('Male','Female','Unknown') DEFAULT 'Unknown',
  color        VARCHAR(50),
  health_notes TEXT,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─── APPOINTMENTS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS appointments (
  id                INT PRIMARY KEY AUTO_INCREMENT,
  pet_id            INT NOT NULL,
  owner_id          INT NOT NULL,
  vet_name          VARCHAR(100),
  appointment_date  DATE NOT NULL,
  appointment_time  TIME NOT NULL,
  reason            TEXT,
  status            ENUM('pending','approved','completed','cancelled') DEFAULT 'pending',
  notes             TEXT,
  created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (pet_id)   REFERENCES pets(id)  ON DELETE CASCADE,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─── TREATMENTS / MEDICAL RECORDS ───────────────────────────
CREATE TABLE IF NOT EXISTS treatments (
  id              INT PRIMARY KEY AUTO_INCREMENT,
  pet_id          INT NOT NULL,
  appointment_id  INT,
  diagnosis       TEXT,
  treatment       TEXT,
  prescribed_meds TEXT,
  vet_name        VARCHAR(100),
  treatment_date  DATE NOT NULL,
  follow_up_date  DATE,
  notes           TEXT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (pet_id)         REFERENCES pets(id)         ON DELETE CASCADE,
  FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
);

-- ─── VACCINATIONS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS vaccinations (
  id               INT PRIMARY KEY AUTO_INCREMENT,
  pet_id           INT NOT NULL,
  vaccine_name     VARCHAR(100) NOT NULL,
  administered_date DATE NOT NULL,
  next_due_date    DATE,
  vet_name         VARCHAR(100),
  batch_number     VARCHAR(50),
  notes            TEXT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
);

-- ─── SERVICES (Grooming / Boarding) ─────────────────────────
CREATE TABLE IF NOT EXISTS services (
  id             INT PRIMARY KEY AUTO_INCREMENT,
  owner_id       INT NOT NULL,
  pet_id         INT NOT NULL,
  service_type   ENUM('Grooming','Boarding','Training','Daycare') NOT NULL,
  service_date   DATE NOT NULL,
  service_time   TIME NOT NULL,
  duration_hours DECIMAL(4,1),
  price          DECIMAL(10,2),
  status         ENUM('pending','confirmed','completed','cancelled') DEFAULT 'pending',
  notes          TEXT,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (pet_id)   REFERENCES pets(id)  ON DELETE CASCADE
);

-- ─── PAYMENTS ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS payments (
  id               INT PRIMARY KEY AUTO_INCREMENT,
  owner_id         INT NOT NULL,
  reference_type   ENUM('appointment','service','product') NOT NULL,
  reference_id     INT NOT NULL,
  amount           DECIMAL(10,2) NOT NULL,
  payment_method   ENUM('cash','card','gcash','maya') DEFAULT 'cash',
  status           ENUM('pending','paid','failed','refunded') DEFAULT 'pending',
  payment_date     DATETIME,
  transaction_id   VARCHAR(100),
  notes            TEXT,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─── PRODUCTS (Pet Food & Inventory) ────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  name        VARCHAR(150) NOT NULL,
  category    VARCHAR(50),
  description TEXT,
  price       DECIMAL(10,2) NOT NULL,
  stock       INT DEFAULT 0,
  unit        VARCHAR(20) DEFAULT 'piece',
  image_url   VARCHAR(255),
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─── SEED DATA ───────────────────────────────────────────────
-- Admin account is created by running: node backend/seed.js

INSERT INTO products (name, category, description, price, stock, unit) VALUES
  ('Premium Dog Food 5kg',   'Dog Food',      'High-quality dry kibble for adult dogs',        850.00, 50, 'bag'),
  ('Cat Kibbles 2kg',        'Cat Food',      'Nutritious dry food for cats of all ages',      450.00, 30, 'bag'),
  ('Puppy Starter Pack 1kg', 'Dog Food',      'Specially formulated for puppies under 1 year', 380.00, 20, 'bag'),
  ('Salmon Cat Wet Food',    'Cat Food',      'Grain-free wet food with real salmon',          120.00, 60, 'can'),
  ('All-Purpose Dog Shampoo','Grooming',      'Gentle, tearless shampoo for all coat types',   250.00, 100,'bottle'),
  ('Cat Litter Clumping 5L', 'Cat Supplies',  'Premium clumping litter, odour control',        300.00, 40, 'bag'),
  ('Pet Multi-Vitamins',     'Health',        'Daily supplement for dogs and cats',            550.00, 60, 'bottle'),
  ('Flea & Tick Spray',      'Health',        'Fast-acting protection against parasites',      420.00, 35, 'bottle'),
  ('Stainless Steel Bowl Set','Accessories',  'Non-slip double bowl set (food + water)',        180.00, 45, 'set'),
  ('Adjustable Pet Collar',  'Accessories',   'Soft padded collar with quick-release buckle',  150.00, 80, 'piece');
