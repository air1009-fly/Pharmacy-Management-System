// Quick database fix script
// Run this with: node fix-database.js

const mysql = require('mysql2/promise');

async function fixDatabase() {
    console.log('🔧 Starting database fix...\n');
    
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: 'root',
            database: 'pharmacy_db'
        });

        console.log('✅ Connected to database\n');

        // Add form_type column
        try {
            await connection.query(`
                ALTER TABLE medicines 
                ADD COLUMN form_type VARCHAR(50) NOT NULL DEFAULT 'tablet' AFTER category
            `);
            console.log('✅ Added form_type column');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log('ℹ️  form_type column already exists');
            } else {
                throw e;
            }
        }

        // Add dosage column
        try {
            await connection.query(`
                ALTER TABLE medicines 
                ADD COLUMN dosage VARCHAR(50) DEFAULT NULL AFTER form_type
            `);
            console.log('✅ Added dosage column');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log('ℹ️  dosage column already exists');
            } else {
                throw e;
            }
        }

        // Add max_stock column
        try {
            await connection.query(`
                ALTER TABLE medicines 
                ADD COLUMN max_stock INT NOT NULL DEFAULT 0 AFTER quantity
            `);
            console.log('✅ Added max_stock column');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log('ℹ️  max_stock column already exists');
            } else {
                throw e;
            }
        }

        // Add manufactured column
        try {
            await connection.query(`
                ALTER TABLE medicines 
                ADD COLUMN manufactured DATE NOT NULL DEFAULT '2020-01-01' AFTER price
            `);
            console.log('✅ Added manufactured column');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log('ℹ️  manufactured column already exists');
            } else {
                throw e;
            }
        }

        // Update max_stock to match quantity
        await connection.query(`
            UPDATE medicines 
            SET max_stock = quantity
            WHERE max_stock = 0
        `);
        console.log('✅ Updated max_stock values');

        // Update manufactured dates (2 years before expiration)
        await connection.query(`
            UPDATE medicines 
            SET manufactured = DATE_SUB(expiration, INTERVAL 730 DAY)
            WHERE manufactured = '2020-01-01'
        `);
        console.log('✅ Updated manufactured dates\n');

        // Show table structure
        const [columns] = await connection.query('DESCRIBE medicines');
        console.log('📋 Current table structure:');
        console.table(columns.map(col => ({
            Field: col.Field,
            Type: col.Type,
            Null: col.Null,
            Default: col.Default
        })));

        // Show sample data
        const [rows] = await connection.query(`
            SELECT id, name, form_type, dosage, quantity, max_stock, 
                   manufactured, expiration, status 
            FROM medicines 
            LIMIT 5
        `);
        console.log('\n📊 Sample data:');
        console.table(rows);

        await connection.end();
        console.log('\n✅ Database fix completed successfully!');
        console.log('🚀 You can now restart your server and test the application.');

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('\nPlease make sure:');
        console.error('1. MySQL is running');
        console.error('2. Database "pharmacy_db" exists');
        console.error('3. MySQL credentials are correct (user: root, password: root)');
        process.exit(1);
    }
}

fixDatabase();
