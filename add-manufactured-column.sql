-- Migration script to add missing columns to existing medicines table
-- Run this in MySQL Workbench or command line

USE pharmacy_db;

-- Add form_type column if it doesn't exist
ALTER TABLE medicines 
ADD COLUMN IF NOT EXISTS form_type VARCHAR(50) NOT NULL DEFAULT 'tablet' AFTER category;

-- Add dosage column if it doesn't exist
ALTER TABLE medicines 
ADD COLUMN IF NOT EXISTS dosage VARCHAR(50) DEFAULT NULL AFTER form_type;

-- Add max_stock column if it doesn't exist
ALTER TABLE medicines 
ADD COLUMN IF NOT EXISTS max_stock INT NOT NULL DEFAULT 0 AFTER quantity;

-- Add manufactured column if it doesn't exist
ALTER TABLE medicines 
ADD COLUMN IF NOT EXISTS manufactured DATE NOT NULL DEFAULT '2020-01-01' AFTER price;

-- Update max_stock to match current quantity for existing records
UPDATE medicines 
SET max_stock = quantity
WHERE max_stock = 0;

-- Update existing records with reasonable manufactured dates (2 years before expiration)
UPDATE medicines 
SET manufactured = DATE_SUB(expiration, INTERVAL 730 DAY)
WHERE manufactured = '2020-01-01';

-- Show the updated table structure
DESCRIBE medicines;

-- Show sample data
SELECT id, name, form_type, dosage, quantity, max_stock, manufactured, expiration FROM medicines LIMIT 5;
