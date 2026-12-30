const db = require("../database/database");
const calculateGST = require("../utils/gstCalculator");
const crypto = require("crypto");

exports.createInvoice = (req, res) => {

    try {

        const {
            customerName,
            customerState,
            invoiceDate,
            items
        } = req.body;

        if (!customerName || !customerName.trim()) {
            return res.status(400).json({
                error: "Customer name is required"
            });
        }

        if (!customerState || !customerState.trim()) {
            return res.status(400).json({
                error: "Customer state is required"
            });
        }

        if (!invoiceDate || !/^\d{4}-\d{2}-\d{2}$/.test(invoiceDate)) {
            return res.status(400).json({
                error: "Valid invoice date is required"
            });
        }

        const parsedDate = new Date(invoiceDate + "T00:00:00Z");

        if (
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== invoiceDate
        ) {
            return res.status(400).json({
                error: "Invalid invoice date"
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                error: "Invoice must contain at least one item"
            });
        }

        const calculatedItems = items.map(item =>
            calculateGST(item, customerState)
        );

        const totalAmount = calculatedItems.reduce(
            (sum, item) => sum + item.total,
            0
        );

        const transaction = db.transaction(() => {

            const temporaryNumber = "TEMP-" + crypto.randomUUID();

            const invoiceResult = db.prepare(`
                INSERT INTO invoices
                (
                    invoice_number,
                    customer_name,
                    customer_state,
                    invoice_date,
                    total_amount
                )
                VALUES (?, ?, ?, ?, ?)
            `).run(
                temporaryNumber,
                customerName.trim(),
                customerState.trim(),
                invoiceDate,
                totalAmount
            );

            const invoiceId = invoiceResult.lastInsertRowid;

            const invoiceNumber =
                `INV-${new Date().getFullYear()}-${String(invoiceId).padStart(5, "0")}`;

            db.prepare(`
                UPDATE invoices
                SET invoice_number = ?
                WHERE id = ?
            `).run(invoiceNumber, invoiceId);

            const insertItem = db.prepare(`
                INSERT INTO invoice_items
                (
                    invoice_id,
                    description,
                    quantity,
                    unit_price,
                    gst_rate,
                    taxable_value,
                    cgst,
                    sgst,
                    igst
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `);

            calculatedItems.forEach(item => {

                insertItem.run(
                    invoiceId,
                    item.description,
                    item.quantity,
                    item.unit_price,
                    item.gst_rate,
                    item.taxable_value,
                    item.cgst,
                    item.sgst,
                    item.igst
                );

            });

            return {
                invoiceId,
                invoiceNumber,
                totalAmount
            };
        });

        const result = transaction();

        res.status(201).json({
            message: "Invoice created successfully",
            ...result
        });

    } catch (error) {

        res.status(400).json({
            error: error.message
        });

    }
};


exports.getAllInvoices = (req, res) => {

    try {

        const invoices = db.prepare(`
            SELECT
                i.*,
                COALESCE(
                    (SELECT SUM(p.amount)
                     FROM payments p
                     WHERE p.invoice_id = i.id), 0
                ) AS paid_amount
            FROM invoices i
            ORDER BY i.id DESC
        `).all();

        const result = invoices.map(invoice => {

            const balance =
                invoice.total_amount - invoice.paid_amount;

            let status = "Unpaid";

            if (balance === 0) {
                status = "Paid";
            } else if (invoice.paid_amount > 0) {
                status = "Partially Paid";
            }

            return {
                ...invoice,
                balance,
                status
            };

        });

        res.json(result);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }
};


exports.getInvoiceDetails = (req, res) => {

    try {

        const invoiceId = Number(req.params.id);

        if (!Number.isInteger(invoiceId) || invoiceId <= 0) {
            return res.status(400).json({
                error: "Invalid invoice ID"
            });
        }

        const invoice = db.prepare(`
            SELECT * FROM invoices WHERE id = ?
        `).get(invoiceId);

        if (!invoice) {
            return res.status(404).json({
                error: "Invoice not found"
            });
        }

        const items = db.prepare(`
            SELECT * FROM invoice_items
            WHERE invoice_id = ?
        `).all(invoiceId);

        const payments = db.prepare(`
            SELECT * FROM payments
            WHERE invoice_id = ?
            ORDER BY id DESC
        `).all(invoiceId);

        const paidAmount = payments.reduce(
            (sum, payment) => sum + payment.amount,
            0
        );

        const balance = invoice.total_amount - paidAmount;

        const status = balance === 0
            ? "Paid"
            : paidAmount > 0
                ? "Partially Paid"
                : "Unpaid";

        res.json({
            ...invoice,
            items,
            payments,
            paidAmount,
            balance,
            status
        });

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }
};