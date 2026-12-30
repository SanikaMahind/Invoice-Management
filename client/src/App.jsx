import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import CreateInvoice from "./pages/CreateInvoice";
import InvoiceList from "./pages/InvoiceList";
import InvoiceDetails from "./pages/InvoiceDetails";

function App() {

    return (
        <>
            <Navbar />

            <Routes>

                <Route path="/" element={<Dashboard />} />

                <Route
                    path="/create-invoice"
                    element={<CreateInvoice />}
                />

                <Route
                    path="/invoices"
                    element={<InvoiceList />}
                />

                <Route
                    path="/invoices/:id"
                    element={<InvoiceDetails />}
                />

            </Routes>
        </>
    );

}

export default App;