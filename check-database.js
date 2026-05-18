// Database status checker
// Run this with: node check-database.js

const mysql = require('mysql2/promise');

async function checkDatabase() {
    console.log('🔍 Checking database status...\n');
    
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: 'root',
            database: 'pharmacy_db'
        });

        console.log('✅ Connected to database\n');

        // Check table structure
        const [columns] = await connection.query('DESCRIBE medicines');
        
        const requiredColumns = [
            'id', 'name', 'category', 'form_type', 'dosage', 
            'quantity', 'max_stock', 'price', 'manufactured', 
            'expiration', 'status', 'created_at', 'updated_at'
        ];

        const existingColumns = columns.map(col => col.Field);
        const missingColumns = requiredColumns.filter(col => !existingColumns.includes(col));

        console.log('📋 Table Structure Check:');
        console.log('─'.repeat(50));
        
        requiredColumns.forEach(col => {
            const exists = existingColumns.includes(col);
            const icon = exists ? '✅' : '❌';
            console.log(`${icon} ${col.padEnd(20)} ${exists ? 'EXISTS' : 'MISSING'}`);
        });

        console.log('─'.repeat(50));

        if (missingColumns.length > 0) {
            console.log('\n⚠️  Missing columns detected:', missingColumns.join(', '));
            console.log('\n🔧 To fix this, run: node fix-database.js');
        } else {
            console.log('\n✅ All required columns exist!');
            
            // Show sample data
            const [rows] = await connection.query(`
                SELECT id, name, form_type, dosage, manufactured, expiration 
                FROM medicines 
                LIMIT 3
            `);
            
            if (rows.length > 0) {
                console.log('\n📊 Sample data:');
                console.table(rows);
            } else {
                console.log('\nℹ️  No medicines in database yet.');
            }
        }

        await connection.end();

    } catch (error) {
        console.error('❌ Error:', error.message);
        
        if (error.code === 'ER_NO_SUCH_TABLE') {
            console.error('\n⚠️  Table "medicines" does not exist!');
            console.error('Please run database.sql first to create the table.');
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.error('\n⚠️  Database "pharmacy_db" does not exist!');
            console.error('Please run database.sql first to create the database.');
        } else if (error.code === 'ECONNREFUSED') {
            console.error('\n⚠️  Cannot connect to MySQL!');
            console.error('Please make sure MySQL is running.');
        } else {
            console.error('\nPlease check your MySQL connection settings.');
        }
        
        process.exit(1);
    }
}

checkDatabase();
