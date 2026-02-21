const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const { createBill } = require("../controllers/billingController");

router.post("/", protect, createBill);

module.exports = router;
