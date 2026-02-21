const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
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
        price: Number,
        stockQuantity: Number,
        lowStockThreshold: {
            type: Number,
            default: 5
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
