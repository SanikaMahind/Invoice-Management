import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API = "http://localhost:5000/api";
const money = value => `₹${((Number(value) || 0) / 100).toFixed(2)}`;

function StateInvoiceTable({ title, invoices, accent }) {
    return (
        <section className={`state-panel ${accent}`}>
            <div className="state-panel-heading">
                <div>
                    <span className="eyebrow">CUSTOMER STATE</span>
                    <h2>{title}</h2>
                </div>
                <span className="count-pill">{invoices.length} invoice{invoices.length === 1 ? "" : "s"}</span>
            </div>
            {invoices.length === 0 ? (
                <div className="empty-state">No invoices recorded for {title} yet.</div>
            ) : (
                <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Invoice number</th>
                                <th>Customer</th>
                                <th>State</th>
                                <th>Total amount</th>
                                <th>Paid</th>
                                <th>Balance</th>
                                <th>Status</th>
                                <th>View</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoices.map(invoice => (
                                <tr key={invoice.id}>
                                    <td className="invoice-number">{invoice.invoice_number}</td>
                                    <td>{invoice.customer_name}</td>
                                    <td>{invoice.customer_state}</td>
                                    <td className="amount-cell">{money(invoice.total_amount)}</td>
                                    <td>{money(invoice.paid_amount)}</td>
                                    <td className="amount-cell">{money(invoice.balance)}</td>
                                    <td><span className={`status-badge ${invoice.status.toLowerCase().replaceAll(" ", "-")}`}>{invoice.status}</span></td>
                                    <td><Link className="table-link" to={`/invoices/${invoice.id}`}>Details →</Link></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

function Dashboard() {
    const [invoices, setInvoices] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        axios.get(`${API}/invoices`)
            .then(response => { if (active) setInvoices(response.data); })
            .catch(() => { if (active) setError("Unable to load invoices. Check that the backend is running."); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, []);

    const totalAmount = invoices.reduce((sum, invoice) => sum + invoice.total_amount, 0);
    const totalBalance = invoices.reduce((sum, invoice) => sum + invoice.balance, 0);
    const paidInvoices = invoices.filter(invoice => invoice.status === "Paid").length;
    const maharashtraInvoices = useMemo(() => invoices.filter(invoice => invoice.customer_state.trim().toLowerCase() === "maharashtra"), [invoices]);
    const karnatakaInvoices = useMemo(() => invoices.filter(invoice => invoice.customer_state.trim().toLowerCase() === "karnataka"), [invoices]);
    const otherStates = useMemo(() => [...new Set(invoices
        .filter(invoice => !["maharashtra", "karnataka"].includes(invoice.customer_state.trim().toLowerCase()))
        .map(invoice => invoice.customer_state))].sort(), [invoices]);

    return (
        <main className="container dashboard-container">
            <div className="page-heading">
                <div><span className="eyebrow">OVERVIEW</span><h1>Dashboard</h1><p className="page-subtitle">A clear view of your invoices and outstanding payments.</p></div>
                <Link className="button primary-button" to="/create-invoice">＋ Create New Invoice</Link>
            </div>

            {error && <div className="alert error" role="alert">{error}</div>}

            <div className="cards">
                <div className="card"><span className="card-label">Total Invoices</span><strong>{loading ? "—" : invoices.length}</strong><span className="card-note">All customer invoices</span></div>
                <div className="card"><span className="card-label">Total Amount</span><strong>{loading ? "—" : money(totalAmount)}</strong><span className="card-note">Combined invoice value</span></div>
                <div className="card"><span className="card-label">Paid Invoices</span><strong>{loading ? "—" : paidInvoices}</strong><span className="card-note">Fully settled invoices</span></div>
                <div className="card"><span className="card-label">Outstanding Balance</span><strong>{loading ? "—" : money(totalBalance)}</strong><span className="card-note">Amount yet to be received</span></div>
            </div>

            <div className="section-heading"><div><span className="eyebrow">STATE-WISE RECORDS</span><h2>Invoices by customer state</h2><p className="page-subtitle">Maharashtra and Karnataka invoices are listed separately.</p></div><Link className="button secondary" to="/invoices">View All Invoices</Link></div>

            <StateInvoiceTable title="Maharashtra" invoices={maharashtraInvoices} accent="maharashtra-panel" />
            <StateInvoiceTable title="Karnataka" invoices={karnatakaInvoices} accent="karnataka-panel" />
            {otherStates.map(state => <StateInvoiceTable key={state} title={state} invoices={invoices.filter(invoice => invoice.customer_state === state)} accent="other-panel" />)}
            {!loading && invoices.length === 0 && <div className="empty-state main-empty">No invoices yet. Create your first GST invoice to see it here.</div>}
        </main>
    );
}

export default Dashboard;
