const Product = require("../models/Product");
const Shop = require("../models/Shop");

exports.addProduct = async (req, res) => {
    const shop = await Shop.findOne({ owner: req.user._id });

    const product = await Product.create({
        shop: shop._id,
        name: req.body.name,
        price: req.body.price,
        stockQuantity: req.body.stockQuantity
    });

    res.json(product);
};

exports.getProducts = async (req, res) => {
    const shop = await Shop.findOne({ owner: req.user._id });

    const products = await Product.find({ shop: shop._id });

    res.json(products);
};
