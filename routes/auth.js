const express = require("express");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
const { check, validationResult } = require("express-validator");
const rateLimit = require("express-rate-limit");

require("dotenv").config();

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret";
const JWT_EXPIRES_IN = "1h";

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
};

// 🚀 Rate Limiting for Login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { message: "Too many login attempts. Try again later." },
});

// 🚀 **1️⃣ SIGNUP API**
router.post(
  "/signup",
  [
    check("email", "Please include a valid email").isEmail(),
    check("password", "Password must be at least 6 characters").isLength({
      min: 6,
    }),
  ],
  async (req, res) => {
    console.log("Signup API Called");
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { name, email, password } = req.body;
      let user = await User.findOne({ email: email.toLowerCase() });
      if (user) return res.status(400).json({ message: "User already exists" });

      user = new User({
        name,
        email: email.toLowerCase(),
        password,
      });

      await user.save();
      console.log("User Created:", user);

      const token = generateToken(user);
      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Strict",
      });

      res.status(201).json({ message: "User registered", token });
    } catch (error) {
      console.error("Signup Error:", error.message);
      res.status(500).json({ message: "Server Error" });
    }
  }
);

//

router.post("/login", loginLimiter, async (req, res) => {
  console.log("Login API Called");
  console.log("Request Body:", req.body);

  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      console.log("Login Failed: User not found");
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // ✅ Check if the password matches
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log("Login Failed: Incorrect password");
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // ✅ Generate Token
    const token = generateToken(user);
    console.log("Generated Token:", token);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Strict",
    });

    console.log("Set-Cookie Header:", res.getHeaders()["set-cookie"]);
    res.status(200).json({ message: "Login successful", token });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

// 🚀 **3️⃣ FORGOT PASSWORD API**
router.post("/forgot-password", async (req, res) => {
  console.log("Forgot Password API Called");
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ message: "User not found" });

    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: { user: process.env.EMAIL, pass: process.env.EMAIL_PASS },
    });

    const mailOptions = {
      from: process.env.EMAIL,
      to: email,
      subject: "Password Reset Link",
      text: `Click here to reset your password: ${resetUrl}`,
    };

    await transporter.sendMail(mailOptions);
    console.log("Reset email sent to:", email);

    res.status(200).json({ message: "Password reset link sent!" });
  } catch (error) {
    console.error("Forgot Password Error:", error.message);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
