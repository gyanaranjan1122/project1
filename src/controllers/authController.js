const User = require("../models/User");
const { signToken } = require("../utils/token");

const isValidPhone = (value) => /^\+\d{8,15}$/.test(value);

const register = async (req, res) => {
  try {
    const { name, phoneNumber, password } = req.body;
    const normalizedName = String(name || "").trim();
    const normalizedPhone = String(phoneNumber || "").trim();

    if (!name || !password) {
      return res.status(400).json({ message: "name and password are required." });
    }
    if (!normalizedName) {
      return res.status(400).json({ message: "Name is required." });
    }
    if (!normalizedPhone) {
      return res.status(400).json({ message: "phoneNumber is required." });
    }
    if (!isValidPhone(normalizedPhone)) {
      return res.status(400).json({
        message: "Invalid phoneNumber. Use E.164 format, e.g. +919876543210.",
      });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    const existingPhone = await User.findOne({ phoneNumber: normalizedPhone });
    if (existingPhone) {
      return res.status(409).json({ message: "Phone number already registered." });
    }

    const fallbackEmail = `${normalizedPhone.replace(/\D/g, "")}@phone.local`;

    const user = await User.create({
      name: normalizedName,
      email: fallbackEmail,
      phoneNumber: normalizedPhone,
      password,
    });
    const token = signToken({ userId: user._id });

    res.status(201).json({
      message: "User registered.",
      token,
      user: {
        id: user._id,
        name: user.name,
        phoneNumber: user.phoneNumber,
        isPhoneVerified: user.isPhoneVerified,
      },
    });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({ message: "Phone number already registered." });
    }
    if (error && error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: "Failed to register.", error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { phoneNumber, password } = req.body;
    const normalizedPhone = String(phoneNumber || "").trim();

    if (!normalizedPhone || !password) {
      return res.status(400).json({ message: "phoneNumber and password required." });
    }
    if (!isValidPhone(normalizedPhone)) {
      return res.status(400).json({
        message: "Invalid phoneNumber. Use E.164 format, e.g. +919876543210.",
      });
    }
    const user = await User.findOne({ phoneNumber: normalizedPhone });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = signToken({ userId: user._id });
    res.json({
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        phoneNumber: user.phoneNumber,
        isPhoneVerified: user.isPhoneVerified,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to login.", error: error.message });
  }
};

module.exports = { register, login };
