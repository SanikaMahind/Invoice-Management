import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

function CreateInvoice() {

    const navigate = useNavigate();

    const [customerName, setCustomerName] = useState("");
    const [customerState, setCustomerState] = useState("Maharashtra");

    const [invoiceDate, setInvoiceDate] = useState(
        new Date().toISOString().slice(0, 10)
    );

    const [items, setItems] = useState([
        {
            description: "",
            quantity: 1,
            unitPrice: "",
            gstRate: 18
        }
    ]);

    const [error, setError] = useState("");

    const addItem = () => {

        setItems([
            ...items,
            {
                description: "",
                quantity: 1,
                unitPrice: "",
                gstRate: 18
            }
        ]);

    };

    const updateItem = (index, field, value) => {

        const updated = [...items];

        updated[index][field] = value;

        setItems(updated);

    };

    const removeItem = index => {

        setItems(items.filter((_, i) => i !== index));

    };

    const submitInvoice = async event => {

        event.preventDefault();

        setError("");

        try {

            const response = await axios.post(
                `${API}/invoices`,
                {
                    customerName,
                    customerState,
                    invoiceDate,
                    items
                }
            );

            alert(
                `Invoice created: ${response.data.invoiceNumber}`
            );

            navigate("/invoices");

        } catch (err) {

            setError(
                err.response?.data?.error ||
                "Unable to create invoice"
            );

        }

    };

    return (

        <div className="container">

            <h1>Create GST Invoice</h1>

            <form onSubmit={submitInvoice}>

                <label>Customer Name</label>

                <input
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    required
                />

                <label>Customer State</label>

                <select
                    value={customerState}
                    onChange={e => setCustomerState(e.target.value)}
                >

                    <option>Maharashtra</option>
                    <option>Karnataka</option>
                    <option>Gujarat</option>
                    <option>Delhi</option>
                    <option>Goa</option>
                    <option>Other</option>

                </select>

                <label>Invoice Date</label>

                <input
                    type="date"
                    value={invoiceDate}
                    onChange={e => setInvoiceDate(e.target.value)}
                    required
                />

                <h2>Invoice Items</h2>

                {items.map((item, index) => (

                    <div className="item-box" key={index}>

                        <h3>Item {index + 1}</h3>

                        <label>Description</label>

                        <input
                            value={item.description}
                            onChange={e =>
                                updateItem(index, "description", e.target.value)
                            }
                            required
                        />

                        <label>Quantity</label>

                        <input
                            type="number"
                            min="1"
                            step="1"
                            value={item.quantity}
                            onChange={e =>
                                updateItem(index, "quantity", e.target.value)
                            }
                            required
                        />

                        <label>Unit Price (₹)</label>

                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.unitPrice}
                            onChange={e =>
                                updateItem(index, "unitPrice", e.target.value)
                            }
                            required
                        />

                        <label>GST Rate</label>

                        <select
                            value={item.gstRate}
                            onChange={e =>
                                updateItem(index, "gstRate", Number(e.target.value))
                            }
                        >

                            <option value="0">0%</option>
                            <option value="5">5%</option>
                            <option value="18">18%</option>
                            <option value="40">40%</option>

                        </select>

                        <button
                            type="button"
                            className="danger"
                            onClick={() => removeItem(index)}
                            disabled={items.length === 1}
                        >
                            Remove Item
                        </button>

                    </div>

                ))}

                <button
                    type="button"
                    onClick={addItem}
                    className="secondary"
                >
                    + Add Item
                </button>

                {error && <p className="error">{error}</p>}

                <br /><br />

                <button type="submit">
                    Create Invoice
                </button>

            </form>

        </div>

    );

}

export default CreateInvoice;