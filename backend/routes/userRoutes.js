const express = require("express");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if(
    typeof name !== "string" ||
    name.trim().length < 2 ||
    typeof email !== "string" ||
    !/.+\@.+\..+/.test(email) ||
    typeof password !== "string" ||
    password.length < 6
  ) {
    return res.status(400).json({message: "Invalid registration details"});
  }

  try {
    let user = await User.findOne({ email: email.toLowerCase() });

    if (user) return res.status(400).json({ message: "User already exist" });

    user = new User({ name: name.trim(), email: email.toLowerCase(), password });
    await user.save();

    const payload = { user: { id: user._id, role: user.role } };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "40h" },
      (err, token) => {
        if (err) {
          console.log("JWT signing failed");
          return res.status(500).send("Server Error");
        }
        res.status(201).json({
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
          token,
        });
      },
    );
  } catch (error) {
    console.log("Server operation failed");
    res.status(500).send("Server Error");
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if(
    typeof email !== "string" ||
    !/.+\@.+\..+/.test(email) ||
    typeof password !== "string"
  ) {
    return res.status(400).json({message: "Invalid login details"});
  }

  try {
    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user) return res.status(400).json({ message: "Invalid Credentials" });
    const isMatch = await user.matchPassword(password);

    if (!isMatch)
      return res.status(400).json({ message: "Invalid Credentials" });

    const payload = { user: { id: user._id, role: user.role } };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "40h" },
      (err, token) => {
        if (err) {
          console.log("JWT signing failed");
          return res.status(500).send("Server Error");
        }
        res.json({
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
          token,
        });
      },
    );
  } catch (error) {
    console.error("Server operation failed");
    res.status(500).send("Server Error");
  }
});

router.get("/profile", protect, async (req, res) => {
  res.json(req.user);
});

module.exports = router;
