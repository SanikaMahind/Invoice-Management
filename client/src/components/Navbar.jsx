import { Link } from "react-router-dom";

function Navbar() {

    return (

        <nav className="navbar">

            <h2>GST Invoice System</h2>

            <div>

                <Link to="/">Dashboard</Link>

                <Link to="/create-invoice">
                    Create Invoice
                </Link>

                <Link to="/invoices">
                    All Invoices
                </Link>

            </div>

        </nav>

    );

}

export default Navbar;