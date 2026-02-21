const User = require("../models/User");
const Shop = require("../models/Shop"); // <--- VITAL: Ensure this import exists
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
    try {
        const { name, email, password, shopName, address } = req.body;

        // 1. Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: "User already exists" });

        // 2. Hash Password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Create User
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        // 4. Create Shop linked to this User
        // Using 'await' ensures this finishes before sending the response
        await Shop.create({
            owner: user._id,
            shopName: shopName || `${name}'s Store`,
            address: address || "Not Provided"
        });

        // 5. Generate Token
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: "7d"
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            token
        });
    } catch (error) {
        console.error("Registration Error:", error);
        res.status(500).json({ message: "Registration failed. Please check all fields." });
    }
};

// ... login function remains the same
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (user && (await bcrypt.compare(password, user.password))) {
            const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
                expiresIn: "7d"
            });

            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                token
            });
        } else {
            res.status(401).json({ message: "Invalid credentials" });
        }
    } catch (error) {
        res.status(500).json({ message: "Login failed" });
    }
};