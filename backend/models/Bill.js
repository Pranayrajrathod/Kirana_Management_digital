const mongoose = require("mongoose");

const billSchema = new mongoose.Schema(
    {
        shop: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Shop",
            required: true
        },
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer"
        },
        items: [
            {
                    product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product"
                },
                name: String,
                quantity: Number,
                price: Number,
                total: Number
            }
        ],
        totalAmount: {
            type: Number,
            required: true
        },
        paymentMode: {
            type: String,
            enum: ["cash", "upi", "credit"],
            required: true
        },
        status: {
            type: String,
            default: "paid"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Bill", billSchema);