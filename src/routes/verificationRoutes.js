const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const {
  sendCode,
  verifyCode,
  profile,
} = require("../controllers/verificationController");

const router = express.Router();

router.get("/me", authMiddleware, profile);
router.post("/send-code", authMiddleware, sendCode);
router.post("/verify-code", authMiddleware, verifyCode);

module.exports = router;
