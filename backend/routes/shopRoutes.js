const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const { createShop, getMyShop } = require("../controllers/shopController");

router.post("/", protect, createShop);
router.get("/my", protect, getMyShop);

module.exports = router;
