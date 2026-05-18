# Fix "Unknown Column 'manufactured'" Error

## Problem
The database table is missing the `manufactured` column and other required columns.

## Solution - Choose ONE method:

---

### ⚡ Method 1: Quick Fix (Recommended - Keeps Your Data)

Run the automatic fix script:

```bash
node fix-database.js
```

This will:
- ✅ Add all missing columns (form_type, dosage, max_stock, manufactured)
- ✅ Keep all your existing medicine data
- ✅ Set reasonable default values for new columns
- ✅ Show you the updated table structure

---

### 📝 Method 2: Manual SQL (If you prefer SQL)

1. Open MySQL Workbench or command line
2. Run the file: `add-manufactured-column.sql`

Or copy and paste this SQL:

```sql
USE pharmacy_db;

-- Add missing columns
ALTER TABLE medicines 
ADD COLUMN IF NOT EXISTS form_type VARCHAR(50) NOT NULL DEFAULT 'tablet' AFTER category;

ALTER TABLE medicines 
ADD COLUMN IF NOT EXISTS dosage VARCHAR(50) DEFAULT NULL AFTER form_type;

ALTER TABLE medicines 
ADD COLUMN IF NOT EXISTS max_stock INT NOT NULL DEFAULT 0 AFTER quantity;

ALTER TABLE medicines 
ADD COLUMN IF NOT EXISTS manufactured DATE NOT NULL DEFAULT '2020-01-01' AFTER price;

-- Update values
UPDATE medicines SET max_stock = quantity WHERE max_stock = 0;
UPDATE medicines SET manufactured = DATE_SUB(expiration, INTERVAL 730 DAY) WHERE manufactured = '2020-01-01';
```

---

### 🔄 Method 3: Fresh Start (Deletes All Data)

If you want to start fresh with sample data:

1. Open MySQL Workbench
2. Run the entire `database.sql` file
3. This will recreate the table with all columns and sample data

⚠️ **Warning**: This will delete all your existing medicines!

---

## After Running the Fix

1. Restart your Node.js server:
   ```bash
   node server.js
   ```

2. Refresh your browser

3. Try adding a new medicine with a manufactured date

4. The manufactured date should now appear in the inventory table!

---

## What Was Fixed

✅ Added `form_type` column (tablet, capsule, syrup, etc.)
✅ Added `dosage` column (500mg, 120ml, etc.)
✅ Added `max_stock` column (for inventory tracking)
✅ Added `manufactured` column (the date the medicine was made)
✅ Updated inventory display to show manufactured date
✅ Added real-time shelf life calculator
✅ Added date validation (expiration must be after manufactured)

---

## Need Help?

If you get any errors, check:
1. MySQL is running
2. Database name is correct: `pharmacy_db`
3. MySQL credentials: user=`root`, password=`root`
