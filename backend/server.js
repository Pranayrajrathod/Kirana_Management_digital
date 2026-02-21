const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");

// Import Models for Repair Script
const Shop = require("./models/Shop");
const User = require("./models/User");

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// --- TEMPORARY REPAIR ROUTE ---
// Run this once by visiting http://localhost:5000/api/repair-shops
app.get("/api/repair-shops", async (req, res) => {
    try {
        const users = await User.find();
        let createdCount = 0;

        for (let user of users) {
            const shopExists = await Shop.findOne({ owner: user._id });
            if (!shopExists) {
                await Shop.create({
                    owner: user._id,
                    shopName: `${user.name}'s Shop`,
                    address: "Default Address",
                    language: "English"
                });
                createdCount++;
            }
        }
        res.send(`Success! Created ${createdCount} missing shop profiles. You can now add customers.`);
    } catch (error) {
        res.status(500).send("Repair failed: " + error.message);
    }
});

// --- EXISTING ROUTES ---
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

const shopRoutes = require("./routes/shopRoutes");
app.use("/api/shops", shopRoutes);

const customerRoutes = require("./routes/customerRoutes");
app.use("/api/customers", customerRoutes);

const inventoryRoutes = require("./routes/inventoryRoutes");
app.use("/api/products", inventoryRoutes);

const chatbotRoutes = require("./routes/chatbotRoutes");
app.use("/api/chatbot", chatbotRoutes);

const billingRoutes = require("./routes/billingRoutes");
app.use("/api/billing", billingRoutes);

const analyticsRoutes = require("./routes/analyticsRoutes");
app.use("/api/analytics", analyticsRoutes);

app.get("/", (req, res) => {
    res.send("Kirana Link API Running");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});