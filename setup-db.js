// Run once: node setup-db.js
const mysql = require('mysql2/promise');

async function setup() {
    const conn = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: 'root',
        database: 'pharmacy_db'
    });

    // ── medicines table ───────────────────────────────────────────────────────
    await conn.query(`
        CREATE TABLE IF NOT EXISTS medicines (
            id          INT AUTO_INCREMENT PRIMARY KEY,
            name        VARCHAR(100)   NOT NULL,
            category    VARCHAR(100)   NOT NULL,
            form_type   ENUM('tablet','capsule','syrup','drops','cream','other') NOT NULL DEFAULT 'tablet',
            dosage      VARCHAR(50)    DEFAULT NULL,
            quantity    INT            NOT NULL DEFAULT 0,
            max_stock   INT            NOT NULL DEFAULT 0,
            price       DECIMAL(10,2)  NOT NULL DEFAULT 0.00,
            expiration  DATE           NOT NULL,
            status      ENUM('active','expired','near-expiry','inactive') NOT NULL DEFAULT 'active',
            created_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
            updated_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
    `);
    console.log('✅  medicines table ready');

    const [medRows] = await conn.query('SELECT COUNT(*) AS cnt FROM medicines');
    if (medRows[0].cnt === 0) {
        await conn.query(`
            INSERT INTO medicines (name, category, form_type, dosage, quantity, max_stock, price, expiration, status) VALUES
            ('Paracetamol', 'Pain Relief',  'tablet',  '500mg',  50,  50,  5.00, '2025-12-01', 'active'),
            ('Amoxicillin', 'Antibiotic',   'capsule', '250mg',   8,   8, 15.00, '2022-08-10', 'expired'),
            ('Cough Syrup', 'Cold & Flu',   'syrup',   '60ml',   32,  32,  8.50, '2023-11-22', 'near-expiry'),
            ('Vitamin C',   'Supplements',  'tablet',  '1000mg', 100, 100,  6.00, '2026-06-15', 'active'),
            ('Ibuprofen',   'Pain Relief',  'tablet',  '400mg',   3,   3,  7.00, '2025-09-20', 'active')
        `);
        console.log('✅  medicines seed data inserted (5 records)');
    } else {
        // Add columns if upgrading existing table
        await conn.query(`ALTER TABLE medicines ADD COLUMN IF NOT EXISTS form_type ENUM('tablet','capsule','syrup','drops','cream','other') NOT NULL DEFAULT 'tablet' AFTER category`).catch(()=>{});
        await conn.query(`ALTER TABLE medicines ADD COLUMN IF NOT EXISTS dosage VARCHAR(50) DEFAULT NULL AFTER form_type`).catch(()=>{});
        await conn.query(`ALTER TABLE medicines ADD COLUMN IF NOT EXISTS max_stock INT NOT NULL DEFAULT 0 AFTER quantity`).catch(()=>{});
        // Backfill max_stock = quantity for existing rows where max_stock is 0
        await conn.query(`UPDATE medicines SET max_stock = quantity WHERE max_stock = 0`).catch(()=>{});
        console.log('ℹ️   medicines already has data — skipped seed (columns ensured)');
    }

    // ── users table ───────────────────────────────────────────────────────────
    await conn.query(`
        CREATE TABLE IF NOT EXISTS users (
            id           INT AUTO_INCREMENT PRIMARY KEY,
            full_name    VARCHAR(100)  NOT NULL,
            username     VARCHAR(50)   NOT NULL UNIQUE,
            password     VARCHAR(255)  NOT NULL,
            role         ENUM('admin','staff') NOT NULL DEFAULT 'staff',
            status       ENUM('active','inactive') NOT NULL DEFAULT 'active',
            last_login   DATETIME      DEFAULT NULL,
            created_at   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
            updated_at   TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
    `);
    console.log('✅  users table ready');

    const [userRows] = await conn.query('SELECT COUNT(*) AS cnt FROM users');
    if (userRows[0].cnt === 0) {
        await conn.query(`
            INSERT INTO users (full_name, username, password, role, status) VALUES
            ('Administrator', 'admin',   'admin1234',  'admin', 'active'),
            ('Staff Member',  'staff',   'staff1234',  'staff', 'active'),
            ('John Doe',      'johndoe', 'john2024',   'staff', 'inactive')
        `);
        console.log('✅  users seed data inserted (3 records)');
    } else {
        console.log('ℹ️   users already has data — skipped seed');
    }

    // ── activity_log table ────────────────────────────────────────────────────
    await conn.query(`
        CREATE TABLE IF NOT EXISTS activity_log (
            id          INT AUTO_INCREMENT PRIMARY KEY,
            type        VARCHAR(30)   NOT NULL,
            title       VARCHAR(150)  NOT NULL,
            description VARCHAR(255)  NOT NULL,
            performed_by VARCHAR(50)  DEFAULT 'system',
            created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
        )
    `);
    console.log('✅  activity_log table ready');

    // ── sales table ───────────────────────────────────────────────────────────
    await conn.query(`
        CREATE TABLE IF NOT EXISTS sales (
            id           INT AUTO_INCREMENT PRIMARY KEY,
            medicine_id  INT           NOT NULL,
            medicine_name VARCHAR(100) NOT NULL,
            form_type    VARCHAR(30)   DEFAULT NULL,
            dosage       VARCHAR(50)   DEFAULT NULL,
            quantity     INT           NOT NULL,
            unit_price   DECIMAL(10,2) NOT NULL,
            subtotal     DECIMAL(10,2) NOT NULL,
            discount_type ENUM('none','pwd','senior','pregnancy') DEFAULT 'none',
            discount_amount DECIMAL(10,2) DEFAULT 0,
            total_amount DECIMAL(10,2) NOT NULL,
            customer_id  VARCHAR(100)  DEFAULT NULL,
            payment_method ENUM('cash','cashless') NOT NULL DEFAULT 'cash',
            sold_by      VARCHAR(50)   DEFAULT 'system',
            sold_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
        )
    `);
    console.log('✅  sales table ready');

    await conn.end();
    console.log('\nDone. Run: node server.js');
}

setup().catch(err => {
    console.error('❌  Setup failed:', err.message);
    process.exit(1);
});
