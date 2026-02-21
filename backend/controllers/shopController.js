const Shop = require("../models/Shop");

exports.createShop = async (req, res) => {
    const { shopName, address, phone, language } = req.body;

    const shop = await Shop.create({
        owner: req.user._id,
        shopName,
        address,
        phone,
        language
    });

    res.json(shop);
};

exports.getMyShop = async (req, res) => {
    const shop = await Shop.findOne({ owner: req.user._id });

    if (!shop) {
        return res.status(404).json({ message: "Shop not found" });
    }

    res.json(shop);
};
