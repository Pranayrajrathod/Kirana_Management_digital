const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const { addProduct, getProducts } = require("../controllers/inventoryController");

router.post("/", protect, addProduct);
router.get("/", protect, getProducts);

module.exports = router;
