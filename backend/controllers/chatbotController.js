const { GoogleGenerativeAI } = require("@google/generative-ai");
const Product = require("../models/Product");
const Bill = require("../models/Bill");
const Customer = require("../models/Customer");
const Shop = require("../models/Shop");
const ChatbotLog = require("../models/ChatbotLog");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.askBot = async (req, res) => {
    try {
        if (!message || message.trim().length === 0 || message.length > 500) {
            return res.status(400).json({ message: "Invalid message" });
        }

        const shop = await Shop.findOne({ owner: req.user._id });

        if (!shop) {
            return res.status(404).json({ message: "Shop not found" });
        }

        // Fetch sales
        const totalSalesData = await Bill.aggregate([
            { $match: { shop: shop._id } },
            { $group: { _id: null, total: { $sum: "$totalAmount" } } }
        ]);
        const totalSales = totalSalesData[0]?.total || 0;

        // Fetch credit
        const creditData = await Customer.aggregate([
            { $match: { shop: shop._id } },
            { $group: { _id: null, total: { $sum: "$totalCredit" } } }
        ]);
        const totalCredit = creditData[0]?.total || 0;

        const lowerMessage = message.toLowerCase();

        // Keyword Shortcuts
        if (lowerMessage.includes("total sales") || lowerMessage.includes("how much did i sell")) {
            const reply = `Your total sales are ₹${totalSales}.`;
            await ChatbotLog.create({ shop: shop._id, question: message, response: reply });
            return res.json({ reply });
        }

        if (lowerMessage.includes("total credit") || lowerMessage.includes("pending credit") || lowerMessage.includes("how much money is pending")) {
            const reply = `Your total pending credit is ₹${totalCredit}.`;
            await ChatbotLog.create({ shop: shop._id, question: message, response: reply });
            return res.json({ reply });
        }

        // Fetch inventory
        const products = await Product.find({ shop: shop._id });

        const inventoryData = products.map(p => ({
            name: p.name,
            stock: p.stockQuantity,
            price: p.price
        }));

        const businessContext = {
            totalSales,
            totalCredit,
            inventory: inventoryData
        };

        const prompt = `
You are a smart, concise assistant for a rural kirana store.

Business Data:
${JSON.stringify(businessContext, null, 2)}

Rules:
- Be concise (under 2 sentences if possible).
- Answer clearly and simply.
- Do not invent data. Use ONLY the provided Business Data.
- If the user asks something unrelated to the shop, politely guide them back.

User Question: ${message}
`;

        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash",
            generationConfig: {
                temperature: 0.2, // Lower temperature to reduce hallucination
                maxOutputTokens: 300
            }
        });

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000); // 10 second timeout

        try {
            const result = await model.generateContent(
                { contents: [{ role: "user", parts: [{ text: prompt }] }] }, // Required newer format
                { signal: controller.signal }
            );
            clearTimeout(timeout);

            const response = await result.response;
            const text = response.text();

            // Log the interaction
            await ChatbotLog.create({
                shop: shop._id,
                question: message,
                response: text
            });

            res.json({ reply: text });

        } catch (apiError) {
            clearTimeout(timeout);
            if (apiError.name === 'AbortError') {
                console.error("Gemini API Timeout");
                return res.status(504).json({ message: "Chatbot request timed out. Please try again." });
            }
            throw apiError; // re-throw to outer catch block
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Chatbot error" });
    }
};
