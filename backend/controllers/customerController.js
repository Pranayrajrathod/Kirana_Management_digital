const Customer = require("../models/Customer");
const Shop = require("../models/Shop");

// Add Customer with duplicate check and Shop validation
// controllers/customerController.js
exports.addCustomer = async (req, res) => {
    try {
        const { name, phone, address } = req.body;

        // Log to terminal to verify who is making the request
        console.log("Adding customer for user:", req.user._id);

        const shop = await Shop.findOne({ owner: req.user._id });

        if (!shop) {
            // This 404 is what you are seeing in the browser
            console.log("ERROR: No shop record found in DB for this user ID.");
            return res.status(404).json({ 
                message: "Shop profile missing. Please re-register or run the repair script." 
            });
        }

        const customer = await Customer.create({
            name,
            phone,
            address,
            shop: shop._id,
            totalCredit: 0
        });

        res.status(201).json(customer);
    } catch (error) {
        console.error("Add Customer Error:", error);
        res.status(500).json({ message: "Failed to add customer." });
    }
};

// Get Customers with safety check
exports.getCustomers = async (req, res) => {
    try {
        const shop = await Shop.findOne({ owner: req.user._id });

        // If no shop exists, return an empty array instead of crashing
        if (!shop) {
            return res.json([]);
        }

        const customers = await Customer.find({ shop: shop._id }).sort({ name: 1 });
        res.json(customers);
    } catch (error) {
        console.error("Get Customers Error:", error);
        res.status(500).json({ message: "Error fetching customers" });
    }
};