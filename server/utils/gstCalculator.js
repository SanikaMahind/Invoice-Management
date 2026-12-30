const Decimal = require("decimal.js");

Decimal.set({
    precision: 30,
    rounding: Decimal.ROUND_HALF_UP
});

const ALLOWED_GST_RATES = [0, 5, 18, 40];

function calculateGST(item, customerState) {

    const quantity = Number(item.quantity);
    const unitPrice = new Decimal(String(item.unitPrice));
    const gstRate = Number(item.gstRate);

    if (!item.description || !item.description.trim()) {
        throw new Error("Item description is required");
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new Error("Quantity must be a positive integer");
    }

    if (!unitPrice.isFinite() || unitPrice.isNegative()) {
        throw new Error("Unit price cannot be negative");
    }

    if (!ALLOWED_GST_RATES.includes(gstRate)) {
        throw new Error("Invalid GST rate");
    }

    // Convert rupees to paise
    const unitPricePaise = unitPrice
        .mul(100)
        .toDecimalPlaces(0, Decimal.ROUND_HALF_UP);

    // Taxable value in paise
    const taxable = unitPricePaise.mul(quantity);

    let cgst = new Decimal(0);
    let sgst = new Decimal(0);
    let igst = new Decimal(0);

    function roundPaise(value) {
        return value.toDecimalPlaces(
            0,
            Decimal.ROUND_HALF_UP
        );
    }

    if (customerState.trim().toLowerCase() === "maharashtra") {

        cgst = roundPaise(
            taxable.mul(gstRate).div(200)
        );

        sgst = roundPaise(
            taxable.mul(gstRate).div(200)
        );

    } else {

        igst = roundPaise(
            taxable.mul(gstRate).div(100)
        );
    }

    const total = taxable.plus(cgst).plus(sgst).plus(igst);

    return {
        description: item.description.trim(),
        quantity,
        unit_price: unitPricePaise.toNumber(),
        gst_rate: gstRate,
        taxable_value: taxable.toNumber(),
        cgst: cgst.toNumber(),
        sgst: sgst.toNumber(),
        igst: igst.toNumber(),
        total: total.toNumber()
    };
}

module.exports = calculateGST;