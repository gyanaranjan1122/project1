const User = require("../models/User");
const VerificationCode = require("../models/VerificationCode");
const generateOtp = require("../utils/generateOtp");
const env = require("../config/env");
const { sendVerificationCode } = require("../services/smsService");

const isValidPhone = (phoneNumber) => /^\+\d{8,15}$/.test(phoneNumber);

const sendCode = async (req, res) => {
  try {
    const { phoneNumber } = req.body;
    if (!phoneNumber) {
      return res.status(400).json({ message: "phoneNumber is required." });
    }
    if (!isValidPhone(phoneNumber)) {
      return res.status(400).json({
        message: "Invalid phoneNumber. Use E.164 format, e.g. +919876543210.",
      });
    }

    const userId = req.user._id;
    const code = generateOtp();
    const expiresAt = new Date(Date.now() + env.verificationCodeTtlSeconds * 1000);

    await VerificationCode.deleteMany({ userId, consumed: false });
    await VerificationCode.create({
      userId,
      phoneNumber,
      code,
      expiresAt,
      consumed: false,
    });

    await sendVerificationCode({ phoneNumber, code });

    await User.findByIdAndUpdate(userId, {
      phoneNumber,
      isPhoneVerified: false,
    });

    res.json({
      message: "Verification code sent.",
      expiresInSeconds: env.verificationCodeTtlSeconds,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to send verification code.",
      error: error.message,
    });
  }
};

const verifyCode = async (req, res) => {
  try {
    const { phoneNumber, code } = req.body;
    if (!phoneNumber || !code) {
      return res.status(400).json({ message: "phoneNumber and code required." });
    }
    if (!isValidPhone(phoneNumber)) {
      return res.status(400).json({
        message: "Invalid phoneNumber. Use E.164 format, e.g. +919876543210.",
      });
    }
    if (!/^\d{6}$/.test(String(code))) {
      return res.status(400).json({ message: "Invalid code. Enter 6 digits." });
    }

    const verification = await VerificationCode.findOne({
      userId: req.user._id,
      phoneNumber,
      code,
      consumed: false,
    }).sort({ createdAt: -1 });

    if (!verification) {
      return res.status(400).json({ message: "Invalid verification code." });
    }

    if (verification.expiresAt.getTime() < Date.now()) {
      return res.status(400).json({ message: "Verification code expired." });
    }

    verification.consumed = true;
    await verification.save();

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { isPhoneVerified: true, phoneNumber },
      { new: true }
    ).select("-password");

    res.json({
      message: "Phone number verified successfully.",
      user,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to verify code.", error: error.message });
  }
};

const profile = async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");
  res.json({ user });
};

module.exports = { sendCode, verifyCode, profile };
