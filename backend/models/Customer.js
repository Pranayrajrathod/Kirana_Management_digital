const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
    {
        shop: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Shop",
            required: true
        },
        name: {
            type: String,
            required: true
        },
        phone: String,
        totalCredit: {
            type: Number,
            default: 0
        },
        khataScore: {
            type: Number,
            default: 600
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema);
