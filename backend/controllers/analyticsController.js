const Bill = require("../models/Bill");
const Customer = require("../models/Customer");
const Shop = require("../models/Shop");

exports.getDashboardStats = async (req, res) => {
    const shop = await Shop.findOne({ owner: req.user._id });

    const totalSales = await Bill.aggregate([
        { $match: { shop: shop._id } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } }
    ]);

    const totalCredit = await Customer.aggregate([
        { $match: { shop: shop._id } },
        { $group: { _id: null, total: { $sum: "$totalCredit" } } }
    ]);

    res.json({
        totalSales: totalSales[0]?.total || 0,
        totalCredit: totalCredit[0]?.total || 0
    });
};
