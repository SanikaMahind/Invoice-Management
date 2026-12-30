import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API = "http://localhost:5000/api";

function InvoiceList() {

    const [invoices, setInvoices] = useState([]);

    useEffect(() => {

        axios.get(`${API}/invoices`)
            .then(response => {
                setInvoices(response.data);
            })
            .catch(error => console.error(error));

    }, []);

    return (

        <div className="container">

            <h1>All Invoices</h1>

            <table>

                <thead>

                    <tr>
                        <th>Invoice No.</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Balance</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>

                </thead>

                <tbody>

                    {invoices.map(invoice => (

                        <tr key={invoice.id}>

                            <td>{invoice.invoice_number}</td>

                            <td>{invoice.customer_name}</td>

                            <td>{invoice.invoice_date}</td>

                            <td>
                                ₹{(invoice.total_amount / 100).toFixed(2)}
                            </td>

                            <td>
                                ₹{(invoice.balance / 100).toFixed(2)}
                            </td>

                            <td>{invoice.status}</td>

                            <td>
                                <Link to={`/invoices/${invoice.id}`}>
                                    View Details
                                </Link>
                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

            {invoices.length === 0 && (
                <p>No invoices created yet.</p>
            )}

        </div>

    );

}

export default InvoiceList;