const Bill = require("../models/Bill");
const Product = require("../models/Product");
const Customer = require("../models/Customer");
const Shop = require("../models/Shop");
const KhataTransaction = require("../models/KhataTransaction");

exports.createBill = async (req, res) => {
    const shop = await Shop.findOne({ owner: req.user._id });

    const { items, customerId, paymentMode } = req.body;

    let totalAmount = 0;

    for (let item of items) {
        const product = await Product.findById(item.productId);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (product.stockQuantity < item.quantity) {
            return res.status(400).json({ message: "Insufficient stock" });
        }

        product.stockQuantity -= item.quantity;
        await product.save();

        totalAmount += product.price * item.quantity;
    }

    const bill = await Bill.create({
        shop: shop._id,
        customer: customerId,
        items,
        totalAmount,
        paymentMode,
        status: paymentMode === "credit" ? "pending" : "paid"
    });

    if (paymentMode === "credit") {
        await KhataTransaction.create({
            shop: shop._id,
            customer: customerId,
            bill: bill._id,
            amount: totalAmount,
            type: "credit"
        });

        const customer = await Customer.findById(customerId);
        customer.totalCredit += totalAmount;
        await customer.save();
    }

    res.json(bill);
};
