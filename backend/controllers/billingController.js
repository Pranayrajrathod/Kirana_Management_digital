const Bill = require("../models/Bill");
const Product = require("../models/Product");
const Customer = require("../models/Customer");
const Shop = require("../models/Shop");
const KhataTransaction = require("../models/KhataTransaction");

exports.createBill = async (req, res) => {
    try {
        const shop = await Shop.findOne({ owner: req.user._id });
        const { items, customerId, paymentMode } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: "No products found in request" });
        }

        let totalAmount = 0;
        const finalItems = [];

        for (let item of items) {
            // This now matches the 'productId' sent from the frontend above
            const product = await Product.findById(item.productId);
            console.log(item.productId)
            if (!product) {
                return res.status(404).json({ message: "Product not found in database" });
            }

            if (product.stockQuantity < item.quantity) {
                return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
            }

            // Update Stock
            product.stockQuantity -= item.quantity;
            await product.save();

            const itemTotal = product.price * item.quantity;
            totalAmount += itemTotal;

            // Push to a clean array to save in the Bill model
            finalItems.push({
                product: product._id,
                name: product.name,
                quantity: item.quantity,
                price: product.price,
                total: itemTotal
            });
        }

        const bill = await Bill.create({
            shop: shop._id,
            customer: customerId || null,
            items: finalItems,
            totalAmount,
            paymentMode,
            status: paymentMode === "credit" ? "pending" : "paid",
            type: "sale" // Explicitly mark as sale
        });

        if (paymentMode === "credit" && customerId) {
            await KhataTransaction.create({
                shop: shop._id,
                customer: customerId,
                bill: bill._id,
                amount: totalAmount,
                type: "credit"
            });

            const customer = await Customer.findById(customerId);
            if (customer) {
                customer.totalCredit += totalAmount;
                await customer.save();
            }
        }
        if (paymentMode === "credit" && customerId) {
            const customer = await Customer.findById(customerId);
            customer.totalCredit += totalAmount;
            await customer.save();
        }
        res.status(201).json(bill);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

exports.getBillHistory = async (req, res) => {
    try {
        const shop = await Shop.findOne({ owner: req.user._id });
        const bills = await Bill.find({ shop: shop._id })
            .populate('customer', 'name phone') // Get customer details
            .sort({ createdAt: -1 }); // Newest first

        res.json(bills);
    } catch (error) {
        res.status(500).json({ message: "Error fetching history" });
    }
};

exports.recordPayment = async (req, res) => {
    try {
        const { customerId, amount, paymentMode } = req.body;
        const shop = await Shop.findOne({ owner: req.user._id });

        const customer = await Customer.findById(customerId);
        if (!customer) return res.status(404).json({ message: "Customer not found" });

        // CREATE A HISTORY RECORD FOR THE PAYMENT
        const paymentRecord = await Bill.create({
            shop: shop._id,
            customer: customerId,
            items: [], // No items for a debt payment
            totalAmount: amount,
            paymentMode: paymentMode, // upi or cash
            status: "paid",
            type: "payment" // Marked as payment
        });

        // REDUCE THE CUSTOMER'S DEBT
        customer.totalCredit -= amount;
        await customer.save();

        res.status(200).json({ message: "Payment recorded in history", paymentRecord });
    } catch (error) {
        res.status(500).json({ message: "Error recording payment" });
    }
};