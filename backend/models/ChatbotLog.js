const mongoose = require("mongoose");

const chatbotLogSchema = new mongoose.Schema({
    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
    question: { type: String, required: true },
    response: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model("ChatbotLog", chatbotLogSchema);
