const Customer = require("../models/Customer");
const Shop = require("../models/Shop");

exports.addCustomer = async (req, res) => {
    const shop = await Shop.findOne({ owner: req.user._id });

    const customer = await Customer.create({
        shop: shop._id,
        name: req.body.name,
        phone: req.body.phone
    });

    res.json(customer);
};

exports.getCustomers = async (req, res) => {
    const shop = await Shop.findOne({ owner: req.user._id });

    const customers = await Customer.find({ shop: shop._id });

    res.json(customers);
};
