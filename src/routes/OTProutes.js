const express = require("express");
const OTP = require("../models/OTP");
const { protect } = require("../middleware/auth");
const { generateOTP } = require("../services/smsService");

const router = express.Router();

router.use(protect);

router.post("/send", async (req, res) => {
  try {
    const user = req.user;

    if (user.isVerified) {
      return res
        .status(400)
        .json({ error: "Your phone number is already verified." });
    }

    await OTP.deleteMany({ userId: user._id });

    const code = generateOTP();
    const expiresAt = new Date(Date.now() + 2 * 60 * 1000);
    await OTP.create({ userId: user._id, code, expiresAt });

    console.log(`OTP for ${user.phoneNumber}: ${code}`);

    res.json({
      message: `Verification code sent to ${user.phoneNumber}. It expires in 2 minutes.`,
      devOTP: code,
    });
  } catch (error) {
    console.error("Send OTP error:", error.message);
    res.status(500).json({ error: "Failed to send OTP. Please try again." });
  }
});

router.post("/verify", async (req, res) => {
  try {
    const { code } = req.body;
    const user = req.user;

    if (!code) {
      return res
        .status(400)
        .json({ error: "Please provide the verification code." });
    }

    if (user.isVerified) {
      return res
        .status(400)
        .json({ error: "Your phone number is already verified." });
    }

    const otp = await OTP.findOne({ userId: user._id });

    if (!otp) {
      return res
        .status(400)
        .json({ error: "No active code found. Please request a new one." });
    }

    if (otp.expiresAt < new Date()) {
      await otp.deleteOne();
      return res
        .status(400)
        .json({ error: "Code has expired. Please request a new one." });
    }

    if (otp.code !== code) {
      return res
        .status(400)
        .json({ error: "Incorrect code. Please try again." });
    }

    user.isVerified = true;
    await user.save({ validateBeforeSave: false });
    await otp.deleteOne();

    res.json({
      message: "Phone number verified successfully!",
      user: {
        id: user._id,
        name: user.name,
        phoneNumber: user.phoneNumber,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error("Verify OTP error:", error.message);
    res.status(500).json({ error: "Verification failed. Please try again." });
  }
});

module.exports = router;
