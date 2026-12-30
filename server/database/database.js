const Database = require("better-sqlite3");
const path = require("path");

// Create database connection
const dbPath = path.join(__dirname, "gst_invoice.db");

const db = new Database(dbPath);

// Enable foreign key support
db.pragma("foreign_keys = ON");

// Create invoices table
db.exec(`
    CREATE TABLE IF NOT EXISTS invoices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_number TEXT UNIQUE NOT NULL,
        customer_name TEXT NOT NULL,
        customer_state TEXT NOT NULL,
        invoice_date TEXT NOT NULL,
        total_amount INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

// Create invoice items table
db.exec(`
    CREATE TABLE IF NOT EXISTS invoice_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_id INTEGER NOT NULL,
        description TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price INTEGER NOT NULL,
        gst_rate INTEGER NOT NULL,
        taxable_value INTEGER NOT NULL,
        cgst INTEGER DEFAULT 0,
        sgst INTEGER DEFAULT 0,
        igst INTEGER DEFAULT 0,

        FOREIGN KEY (invoice_id)
        REFERENCES invoices(id)
        ON DELETE CASCADE
    );
`);

// Create payments table
db.exec(`
    CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_id INTEGER NOT NULL,
        amount INTEGER NOT NULL,
        payment_date TEXT NOT NULL,

        FOREIGN KEY (invoice_id)
        REFERENCES invoices(id)
        ON DELETE CASCADE
    );
`);

console.log("Database connected successfully!");
console.log("All tables created successfully!");

module.exports = db;