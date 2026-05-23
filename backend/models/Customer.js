// backend/models/Customer.js

const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
    {
        shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
        name: { type: String, required: true },
        phone: String,
        totalCredit: { type: Number, default: 0 },
        // Credit limit helps calculate utilization
        creditLimit: { type: Number, default: 5000 }, 
        khataScore: { type: Number, default: 600 },
        lastPaymentDate: { type: Date, default: Date.now }
    },
    { timestamps: true }
);

// DYNAMIC LOGIC METHOD
customerSchema.methods.updateScore = function() {
    let score = 600; // Starting neutral score

    // 1. Utilization Factor (Debt vs Limit)
    const utilization = this.totalCredit / this.creditLimit;
    if (utilization > 0.8) score -= 150; // High risk
    else if (utilization < 0.2) score += 50; // Low risk

    // 2. Payment Punctuality (Days since last activity)
    const daysLate = Math.floor((Date.now() - new Date(this.lastPaymentDate)) / (1000 * 60 * 60 * 24));
    if (daysLate > 30 && this.totalCredit > 0) {
        score -= (daysLate * 2); // Daily penalty for old debt
    } else if (this.totalCredit === 0) {
        score += 100; // Reward for clear account
    }

    // Clamp between 300 and 900
    this.khataScore = Math.max(300, Math.min(900, Math.round(score)));
    return this.save();
};

module.exports = mongoose.model("Customer", customerSchema);