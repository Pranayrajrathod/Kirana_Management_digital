const mongoose = require("mongoose");

const shopSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        shopName: {
            type: String,
            required: true
        },
        address: String,
        phone: String,
        language: {
            type: String,
            default: "English"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Shop", shopSchema);
