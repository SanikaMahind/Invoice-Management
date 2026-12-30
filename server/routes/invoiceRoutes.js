const express = require("express");

const router = express.Router();

const {
    createInvoice,
    getAllInvoices,
    getInvoiceDetails
} = require("../controllers/invoiceController");

router.post("/", createInvoice);

router.get("/", getAllInvoices);

router.get("/:id", getInvoiceDetails);

module.exports = router;