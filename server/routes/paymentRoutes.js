const express = require("express");

const router = express.Router();

const {
    recordPayment
} = require("../controllers/paymentController");

router.post("/:id", recordPayment);

module.exports = router;