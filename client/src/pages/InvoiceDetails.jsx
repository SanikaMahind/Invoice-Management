import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";

const API = "http://localhost:5000/api";
const money = value => `₹${((Number(value) || 0) / 100).toFixed(2)}`;

function InvoiceDetails() {
    const { id } = useParams();
    const [invoice, setInvoice] = useState(null);
    const [amount, setAmount] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [saving, setSaving] = useState(false);

    const loadInvoice = async () => {
        try {
            const response = await axios.get(`${API}/invoices/${id}`);
            setInvoice(response.data);
            setError("");
        } catch (err) {
            setError(err.response?.data?.error || "Unable to load invoice. Check the backend connection.");
        }
    };

    useEffect(() => { loadInvoice(); }, [id]);

    const taxTotals = useMemo(() => (invoice?.items || []).reduce((totals, item) => ({
        cgst: totals.cgst + Number(item.cgst || 0),
        sgst: totals.sgst + Number(item.sgst || 0),
        igst: totals.igst + Number(item.igst || 0),
        taxable: totals.taxable + Number(item.taxable_value || 0)
    }), { cgst: 0, sgst: 0, igst: 0, taxable: 0 }), [invoice]);

    const recordPayment = async event => {
        event.preventDefault();
        setError("");
        setSuccess("");
        setSaving(true);
        try {
            await axios.post(`${API}/payments/${id}`, { amount });
            setAmount("");
            await loadInvoice();
            setSuccess("Payment recorded successfully.");
        } catch (err) {
            setError(err.response?.data?.error || "Payment failed.");
        } finally {
            setSaving(false);
        }
    };

    if (!invoice) return <main className="container">{error || "Loading invoice..."}</main>;

    return (
        <main className="container details-container">
            <div className="page-heading">
                <div><span className="eyebrow">INVOICE RECORD</span><h1>Invoice Details</h1><p className="page-subtitle">Review item-wise GST, invoice totals and payment history.</p></div>
                <Link className="button secondary" to="/invoices">← Back to invoices</Link>
            </div>

            <section className="detail-card invoice-meta">
                <div><span className="meta-label">Invoice number</span><strong>{invoice.invoice_number}</strong></div>
                <div><span className="meta-label">Customer</span><strong>{invoice.customer_name}</strong></div>
                <div><span className="meta-label">Customer state</span><strong>{invoice.customer_state}</strong></div>
                <div><span className="meta-label">Invoice date</span><strong>{invoice.invoice_date}</strong></div>
            </section>

            <section className="detail-section">
                <div className="section-heading"><h2>Invoice items</h2><span className="count-pill">{invoice.items.length} item(s)</span></div>
                <div className="table-wrap"><table className="data-table">
                    <thead><tr><th>Description</th><th>Quantity</th><th>Unit price</th><th>GST rate</th><th>Taxable value</th><th>CGST</th><th>SGST</th><th>IGST</th></tr></thead>
                    <tbody>{invoice.items.map(item => <tr key={item.id}>
                        <td>{item.description}</td><td>{item.quantity}</td><td>{money(item.unit_price)}</td><td>{item.gst_rate}%</td><td>{money(item.taxable_value)}</td><td>{money(item.cgst)}</td><td>{money(item.sgst)}</td><td>{money(item.igst)}</td>
                    </tr>)}</tbody>
                </table></div>
            </section>

            <section className="detail-section tax-summary-section">
                <h2>GST Summary</h2>
                <div className="tax-summary-grid">
                    <div className="summary-tile"><span>Taxable value</span><strong>{money(taxTotals.taxable)}</strong></div>
                    <div className="summary-tile"><span>Total CGST</span><strong>{money(taxTotals.cgst)}</strong></div>
                    <div className="summary-tile"><span>Total SGST</span><strong>{money(taxTotals.sgst)}</strong></div>
                    <div className="summary-tile"><span>Total IGST</span><strong>{money(taxTotals.igst)}</strong></div>
                </div>
            </section>

            <section className="detail-section invoice-summary">
                <h2>Payment summary</h2>
                <div className="summary-line"><span>Invoice total</span><strong>{money(invoice.total_amount)}</strong></div>
                <div className="summary-line"><span>Amount paid</span><strong>{money(invoice.paidAmount)}</strong></div>
                <div className="summary-line balance-line"><span>Remaining balance</span><strong>{money(invoice.balance)}</strong></div>
                <div className="summary-line"><span>Payment status</span><span className={`status-badge ${invoice.status.toLowerCase().replaceAll(" ", "-")}`}>{invoice.status}</span></div>
            </section>

            <section className="detail-section">
                <h2>Payment history</h2>
                {invoice.payments.length ? <div className="payment-list">{invoice.payments.map(payment => <div className="payment-row" key={payment.id}><span>{payment.payment_date}</span><strong>{money(payment.amount)}</strong></div>)}</div> : <p className="muted-text">No payments recorded yet.</p>}
                {invoice.balance > 0 && <form className="payment-form" onSubmit={recordPayment}>
                    <h3>Record a payment</h3>
                    <label htmlFor="payment-amount">Payment amount (₹)</label>
                    <input id="payment-amount" type="number" min="0.01" max={(invoice.balance / 100).toFixed(2)} step="0.01" value={amount} onChange={event => setAmount(event.target.value)} placeholder="Enter amount" required />
                    {error && <p className="alert error" role="alert">{error}</p>}
                    {success && <p className="alert success" role="status">{success}</p>}
                    <button type="submit" disabled={saving}>{saving ? "Saving…" : "Record Payment"}</button>
                </form>}
                {invoice.balance === 0 && <p className="alert success">This invoice is fully paid.</p>}
                {error && invoice.balance === 0 && <p className="alert error">{error}</p>}
            </section>
        </main>
    );
}

export default InvoiceDetails;
