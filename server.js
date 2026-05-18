// Six D's Pharmacy — Express + MySQL Backend
const express = require('express');
const mysql   = require('mysql2/promise');
const cors    = require('cors');
const path    = require('path');

const app  = express();
const PORT = 3000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));   // serve HTML/CSS/JS files

// ── MySQL connection pool ─────────────────────────────────────────────────────
const pool = mysql.createPool({
    host:     'localhost',
    user:     'root',
    password: 'root',
    database: 'pharmacy_db',
    waitForConnections: true,
    connectionLimit:    10,
    dateStrings:        true   // return DATE columns as "YYYY-MM-DD" strings, not Date objects
});

// Test connection on startup
pool.getConnection()
    .then(conn => {
        console.log('✅  MySQL connected — pharmacy_db');
        conn.release();
    })
    .catch(err => {
        console.error('❌  MySQL connection failed:', err.message);
        console.error('    Make sure MySQL is running and you have run database.sql');
    });

// ── Helper: auto-update status based on expiration date ──────────────────────
function computeStatus(expiration, currentStatus) {
    if (currentStatus === 'inactive') return 'inactive';
    const today  = new Date();
    const expiry = new Date(expiration);
    const diff   = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
    if (diff < 0)   return 'expired';
    if (diff <= 90) return 'near-expiry';
    return 'active';
}

// ── Helper: log an activity ───────────────────────────────────────────────────
async function logActivity(type, title, description, performedBy) {
    try {
        await pool.query(
            'INSERT INTO activity_log (type, title, description, performed_by) VALUES (?,?,?,?)',
            [type, title, description, performedBy || 'system']
        );
    } catch (e) { /* non-fatal */ }
}

// ── MEDICINES API ─────────────────────────────────────────────────────────────

// GET /api/medicines — list all
app.get('/api/medicines', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM medicines ORDER BY name');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/medicines/:id — single medicine
app.get('/api/medicines/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
        if (!rows.length) return res.status(404).json({ error: 'Not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/medicines — add new
app.post('/api/medicines', async (req, res) => {
    const { name, category, form_type, dosage, quantity, price, manufactured, expiration } = req.body;
    if (!name || !category || !form_type || quantity == null || price == null || !manufactured || !expiration) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    const status = computeStatus(expiration, 'active');
    try {
        const [result] = await pool.query(
            'INSERT INTO medicines (name, category, form_type, dosage, quantity, max_stock, price, manufactured, expiration, status) VALUES (?,?,?,?,?,?,?,?,?,?)',
            [name, category, form_type, dosage || null, quantity, quantity, price, manufactured, expiration, status]
        );
        const [rows] = await pool.query('SELECT * FROM medicines WHERE id = ?', [result.insertId]);
        const label = dosage ? name + ' ' + dosage + ' (' + form_type + ')' : name + ' (' + form_type + ')';
        await logActivity('medicine-add', 'Medicine Added', label + ' added — ' + quantity + ' units, ₱' + price, req.body.performed_by);
        res.status(201).json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/medicines/:id — full update
app.put('/api/medicines/:id', async (req, res) => {
    const { name, category, form_type, dosage, quantity, price, manufactured, expiration, status } = req.body;
    const finalStatus = computeStatus(expiration, status || 'active');
    try {
        await pool.query(
            'UPDATE medicines SET name=?, category=?, form_type=?, dosage=?, quantity=?, price=?, manufactured=?, expiration=?, status=? WHERE id=?',
            [name, category, form_type || 'tablet', dosage || null, quantity, price, manufactured, expiration, finalStatus, req.params.id]
        );
        const [rows] = await pool.query('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PATCH /api/medicines/:id/stock — add stock
app.patch('/api/medicines/:id/stock', async (req, res) => {
    const { addQty, expiration, availability } = req.body;
    if (!addQty || addQty < 1) return res.status(400).json({ error: 'addQty must be >= 1' });
    try {
        const [rows] = await pool.query('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
        if (!rows.length) return res.status(404).json({ error: 'Not found' });

        const med       = rows[0];
        const newQty    = med.quantity + parseInt(addQty);
        const newMax    = Math.max(med.max_stock || 0, newQty); // max_stock grows when stock is added
        const newExpiry = expiration || med.expiration;
        const newStatus = computeStatus(newExpiry, availability === 'unavailable' ? 'inactive' : 'active');

        await pool.query(
            'UPDATE medicines SET quantity=?, max_stock=?, expiration=?, status=? WHERE id=?',
            [newQty, newMax, newExpiry, newStatus, req.params.id]
        );
        const [updated] = await pool.query('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
        await logActivity('stock-add', 'Stock Added', med.name + ' restocked +' + addQty + ' units (total: ' + newQty + ')', req.body.performed_by);
        res.json(updated[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PATCH /api/medicines/:id/sell — deduct stock after a sale
app.patch('/api/medicines/:id/sell', async (req, res) => {
    const { qty } = req.body;
    if (!qty || qty < 1) return res.status(400).json({ error: 'qty must be >= 1' });
    try {
        const [rows] = await pool.query('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
        if (!rows.length) return res.status(404).json({ error: 'Not found' });
        const med    = rows[0];
        const newQty = Math.max(0, med.quantity - parseInt(qty));
        const status = computeStatus(med.expiration, newQty === 0 ? 'inactive' : (med.status === 'inactive' ? 'inactive' : 'active'));
        await pool.query('UPDATE medicines SET quantity=?, status=? WHERE id=?', [newQty, status, req.params.id]);
        const [updated] = await pool.query('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
        res.json(updated[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
app.patch('/api/medicines/:id/availability', async (req, res) => {
    const { availability } = req.body;
    try {
        const [rows] = await pool.query('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
        if (!rows.length) return res.status(404).json({ error: 'Not found' });

        const med    = rows[0];
        const status = availability === 'unavailable'
            ? 'inactive'
            : computeStatus(med.expiration, 'active');

        await pool.query('UPDATE medicines SET status=? WHERE id=?', [status, req.params.id]);
        const [updated] = await pool.query('SELECT * FROM medicines WHERE id = ?', [req.params.id]);
        await logActivity('medicine-update', 'Availability Changed', med.name + ' set to ' + (availability === 'unavailable' ? 'Unavailable' : 'Available'), req.body.performed_by);
        res.json(updated[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/medicines/:id
app.delete('/api/medicines/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT name FROM medicines WHERE id = ?', [req.params.id]);
        const name = rows.length ? rows[0].name : 'Unknown';
        await pool.query('DELETE FROM medicines WHERE id = ?', [req.params.id]);
        await logActivity('medicine-delete', 'Medicine Removed', name + ' removed from inventory', req.query.by);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ── Start server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`🚀  Server running at http://localhost:${PORT}`);
    console.log(`    Open http://localhost:${PORT}/dashboard.html`);
});

// ── USERS API ─────────────────────────────────────────────────────────────────

// POST /api/login — authenticate against DB
app.post('/api/login', async (req, res) => {
    const { username, password, role } = req.body;
    if (!username || !password || !role) {
        return res.status(400).json({ error: 'username, password and role are required' });
    }
    try {
        const [rows] = await pool.query(
            'SELECT * FROM users WHERE username = ? AND role = ?',
            [username, role]
        );
        if (!rows.length || rows[0].password !== password) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }
        const user = rows[0];
        if (user.status === 'inactive') {
            return res.status(403).json({ error: 'Account is inactive. Contact administrator.' });
        }
        await pool.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);
        await logActivity('login', 'User Logged In', user.full_name + ' (' + user.role + ') logged in', user.username);
        res.json({ id: user.id, username: user.username, fullName: user.full_name, role: user.role });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/users — list all
app.get('/api/users', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, full_name, username, password, role, status, last_login FROM users ORDER BY id'
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/users — add new user
app.post('/api/users', async (req, res) => {
    const { full_name, username, password, role } = req.body;
    if (!full_name || !username || !password || !role) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    try {
        const [result] = await pool.query(
            'INSERT INTO users (full_name, username, password, role, status) VALUES (?,?,?,?,?)',
            [full_name, username, password, role, 'active']
        );
        const [rows] = await pool.query(
            'SELECT id, full_name, username, password, role, status, last_login FROM users WHERE id = ?',
            [result.insertId]
        );
        await logActivity('user-add', 'User Added', full_name + ' (@' + username + ') added as ' + role, req.body.performed_by);
        res.status(201).json(rows[0]);
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Username already exists' });
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/users/:id — update user
app.put('/api/users/:id', async (req, res) => {
    const { full_name, username, password, role, status } = req.body;
    if (!full_name || !username || !role) {
        return res.status(400).json({ error: 'full_name, username and role are required' });
    }
    try {
        if (password) {
            await pool.query(
                'UPDATE users SET full_name=?, username=?, password=?, role=?, status=? WHERE id=?',
                [full_name, username, password, role, status || 'active', req.params.id]
            );
        } else {
            await pool.query(
                'UPDATE users SET full_name=?, username=?, role=?, status=? WHERE id=?',
                [full_name, username, role, status || 'active', req.params.id]
            );
        }
        const [rows] = await pool.query(
            'SELECT id, full_name, username, password, role, status, last_login FROM users WHERE id = ?',
            [req.params.id]
        );
        await logActivity('user-update', 'User Updated', full_name + ' (@' + username + ') account updated', req.body.performed_by);
        res.json(rows[0]);
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Username already exists' });
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/users/:id
app.delete('/api/users/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT full_name, username FROM users WHERE id = ?', [req.params.id]);
        const u = rows.length ? rows[0] : { full_name: 'Unknown', username: '' };
        await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
        await logActivity('user-delete', 'User Removed', u.full_name + ' (@' + u.username + ') removed', req.query.by);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ── SALES API ─────────────────────────────────────────────────────────────────

// POST /api/sales — record a completed sale
app.post('/api/sales', async (req, res) => {
    const { medicine_id, medicine_name, form_type, dosage, quantity, unit_price, subtotal, discount_type, discount_amount, total_amount, customer_id, payment_method, sold_by } = req.body;
    if (!medicine_id || !medicine_name || !quantity || !unit_price || !total_amount || !payment_method) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    try {
        const [result] = await pool.query(
            `INSERT INTO sales (medicine_id, medicine_name, form_type, dosage, quantity, unit_price, subtotal, discount_type, discount_amount, total_amount, customer_id, payment_method, sold_by)
             VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
            [medicine_id, medicine_name, form_type || null, dosage || null, quantity, unit_price, subtotal || total_amount, discount_type || 'none', discount_amount || 0, total_amount, customer_id || null, payment_method, sold_by || 'system']
        );
        const [rows] = await pool.query('SELECT * FROM sales WHERE id = ?', [result.insertId]);
        const discountLabel = discount_type && discount_type !== 'none' ? ` [${discount_type.toUpperCase()} -₱${parseFloat(discount_amount || 0).toFixed(2)}]` : '';
        await logActivity('sale', 'Sale Completed',
            medicine_name + ' \u00d7' + quantity + ' \u2014 \u20b1' + parseFloat(total_amount).toFixed(2) + ' (' + payment_method + ')' + discountLabel,
            sold_by);
        res.status(201).json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/sales/today — all sales for today
app.get('/api/sales/today', async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT * FROM sales WHERE DATE(sold_at) = CURDATE() ORDER BY sold_at DESC`
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/sales/today/summary — total amount + count for today
app.get('/api/sales/today/summary', async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT COUNT(*) AS count, COALESCE(SUM(total_amount),0) AS total FROM sales WHERE DATE(sold_at) = CURDATE()`
        );
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/sales — all sales (optional ?limit=N)
app.get('/api/sales', async (req, res) => {
    const limit = parseInt(req.query.limit) || 100;
    try {
        const [rows] = await pool.query('SELECT * FROM sales ORDER BY sold_at DESC LIMIT ?', [limit]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/activity — log a sale or custom activity from frontend
app.post('/api/activity', async (req, res) => {
    const { type, title, description, performed_by } = req.body;
    if (!type || !title || !description) {
        return res.status(400).json({ error: 'type, title and description are required' });
    }
    try {
        await logActivity(type, title, description, performed_by);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/activity — fetch recent activities
app.get('/api/activity', async (req, res) => {
    const limit = parseInt(req.query.limit) || 30;
    try {
        const [rows] = await pool.query(
            'SELECT * FROM activity_log ORDER BY created_at DESC LIMIT ?',
            [limit]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
