-- Six D's Pharmacy Database Setup
-- Run this in MySQL Workbench before starting the server

CREATE DATABASE IF NOT EXISTS pharmacy_db;
USE pharmacy_db;

-- Medicines table
CREATE TABLE IF NOT EXISTS medicines (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100)   NOT NULL,
    category        VARCHAR(100)   NOT NULL,
    form_type       VARCHAR(50)    NOT NULL DEFAULT 'tablet',
    dosage          VARCHAR(50)    DEFAULT NULL,
    quantity        INT            NOT NULL DEFAULT 0,
    max_stock       INT            NOT NULL DEFAULT 0,
    price           DECIMAL(10,2)  NOT NULL DEFAULT 0.00,
    manufactured    DATE           NOT NULL,
    expiration      DATE           NOT NULL,
    status          ENUM('active','expired','near-expiry','inactive') NOT NULL DEFAULT 'active',
    created_at      TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Seed data
INSERT INTO medicines (name, category, form_type, dosage, quantity, max_stock, price, manufactured, expiration, status) VALUES
('Paracetamol', 'Pain Relief',  'tablet', '500mg', 50,  50,  5.00,  '2024-01-15', '2025-12-01', 'active'),
('Amoxicillin', 'Antibiotic',   'capsule', '500mg', 8,   8,  15.00, '2021-06-10', '2022-08-10', 'expired'),
('Cough Syrup', 'Cold & Flu',   'syrup', '120ml', 32,  32,  8.50,  '2022-05-20', '2023-11-22', 'near-expiry'),
('Vitamin C',   'Supplements',  'tablet', '1000mg', 100, 100, 6.00,  '2025-01-10', '2026-06-15', 'active'),
('Ibuprofen',   'Pain Relief',  'tablet', '200mg', 3,   3,   7.00,  '2024-03-15', '2025-09-20', 'active');
