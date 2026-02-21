const mongoose = require("mongoose");

const khataSchema = new mongoose.Schema(
    {
        shop: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Shop"
        },
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer"
        },
        bill: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Bill"
        },
        amount: Number,
        type: {
            type: String,
            enum: ["credit", "payment"]
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("KhataTransaction", khataSchema);
