const express = require("express");
const cors = require("cors");

const db = require("./database/database");

const invoiceRoutes = require("./routes/invoiceRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();

const PORT = 5000;

app.use(cors());

app.use(express.json());

app.get("/", (req, res) => {

    res.json({
        message: "GST Invoice Management API is running"
    });

});

app.use("/api/invoices", invoiceRoutes);

app.use("/api/payments", paymentRoutes);

app.use((req, res) => {

    res.status(404).json({
        error: "API endpoint not found"
    });

});

app.listen(PORT, () => {

    console.log("Database connected successfully!");

    console.log(
        `GST Invoice Backend running on http://localhost:${PORT}`
    );

});