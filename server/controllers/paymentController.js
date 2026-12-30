const db = require("../database/database");

exports.recordPayment = (req, res) => {

    try {

        const invoiceId = Number(req.params.id);
        const { amount, paymentDate } = req.body;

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

        if (
            amount === undefined ||
            amount === null ||
            String(amount).trim() === ""
        ) {
            return res.status(400).json({
                error: "Payment amount is required"
            });
        }

        const paymentAmount = Number(amount);

        if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
            return res.status(400).json({
                error: "Payment must be greater than zero"
            });
        }

        const amountPaise = Math.round(paymentAmount * 100);

        if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
            return res.status(400).json({
                error: "Invalid payment amount"
            });
        }

        const date = paymentDate ||
            new Date().toISOString().slice(0, 10);

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                error: "Invalid payment date"
            });
        }

        const dateObject = new Date(date + "T00:00:00Z");

        if (
            Number.isNaN(dateObject.getTime()) ||
            dateObject.toISOString().slice(0, 10) !== date
        ) {
            return res.status(400).json({
                error: "Invalid payment date"
            });
        }

        const transaction = db.transaction(() => {

            const paid = db.prepare(`
                SELECT COALESCE(SUM(amount), 0) AS total
                FROM payments
                WHERE invoice_id = ?
            `).get(invoiceId).total;

            const balance = invoice.total_amount - paid;

            if (amountPaise > balance) {
                throw new Error(
                    "Payment cannot exceed remaining balance"
                );
            }

            db.prepare(`
                INSERT INTO payments
                (invoice_id, amount, payment_date)
                VALUES (?, ?, ?)
            `).run(invoiceId, amountPaise, date);

            return balance - amountPaise;

        });

        const remainingBalance = transaction();

        res.status(201).json({
            message: "Payment recorded successfully",
            remainingBalance
        });

    } catch (error) {

        res.status(400).json({
            error: error.message
        });

    }
};