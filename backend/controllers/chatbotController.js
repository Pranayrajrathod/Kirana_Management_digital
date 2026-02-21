const { GoogleGenerativeAI } = require("@google/generative-ai");
const Product = require("../models/Product");
const Bill = require("../models/Bill");
const Customer = require("../models/Customer");
const Shop = require("../models/Shop");
const ChatbotLog = require("../models/ChatbotLog");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.askBot = async (req, res) => {
    try {
        // --- FIX: Extract message from the request body ---
        const { message } = req.body;

        if (!message || message.trim().length === 0) {
            return res.status(400).json({ message: "Please provide a valid message." });
        }

        const shop = await Shop.findOne({ owner: req.user._id });
        if (!shop) {
            return res.status(404).json({ message: "Shop not found. Please create a shop first." });
        }

        // --- Fetch Business Context ---
        const totalSalesData = await Bill.aggregate([
            { $match: { shop: shop._id } },
            { $group: { _id: null, total: { $sum: "$totalAmount" } } }
        ]);
        const totalSales = totalSalesData[0]?.total || 0;

        const creditData = await Customer.aggregate([
            { $match: { shop: shop._id } },
            { $group: { _id: null, total: { $sum: "$totalCredit" } } }
        ]);
        const totalCredit = creditData[0]?.total || 0;

        const products = await Product.find({ shop: shop._id });
        const inventoryData = products.map(p => ({
            name: p.name,
            stock: p.stockQuantity,
            price: p.price
        }));

        const prompt = `
            You are KiranaLink AI for ${shop.shopName}.
            Sales: ₹${totalSales}, Credit: ₹${totalCredit}.
            Inventory: ${JSON.stringify(inventoryData)}
            Keep answers under 2 sentences. Only use the data provided.
            User Question: ${message}
        `;

        // --- Use the Working Model String ---
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // --- Log and Reply ---
        await ChatbotLog.create({ shop: shop._id, question: message, response: text });
        res.json({ reply: text });

    } catch (error) {
        console.error("Chatbot Controller Error:", error);
        res.status(500).json({ message: "Chatbot encountered an internal error." });
    }
};