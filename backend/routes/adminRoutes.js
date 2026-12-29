const express = require("express");
const User = require("../models/User");
const {protect, admin} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, admin, async(req, res) => {
  try{
    const users = await User.find();
    res.json(users);
  } catch(error) {
    console.error("Server operation failed");
    res.status(500).json({message: "Server Error"});
  }
});

router.post("/", protect, admin, async(req, res) => {
  const {name, email, password, role} = req.body;

  if(
    typeof name !== "string" ||
    name.trim().length < 2 ||
    typeof email !== "string" ||
    !/.+\@.+\..+/.test(email) ||
    typeof password !== "string" ||
    password.length < 6 ||
    !["customer", "admin"].includes(role)
  ) {
    return res.status(400).json({message: "Invalid user details"});
  }

  try {
    let user = await User.findOne({email: email.toLowerCase()});

    if(user) {
      return res.status(409).json({
        message: "User already exists"
      });
    }

    user = new User({
      name,
      email: email.toLowerCase(),
      password,
      role: role || "customer",
    });

    await user.save();

    res.status(201).json({
      message: "User created successfully",
      user
    });

  } catch(error) {
    console.error("Server operation failed");
    res.status(500).json({
      message: "Server Error"
    });
  }
});


router.put("/:id", protect, admin, async(req, res) => {
  try {
    if(
      req.body.email &&
      (typeof req.body.email !== "string" || !/.+\@.+\..+/.test(req.body.email))
    ) {
      return res.status(400).json({message: "Invalid email"});
    }

    if(req.body.role && !["customer", "admin"].includes(req.body.role)) {
      return res.status(400).json({message: "Invalid role"});
    }

    const user = await User.findById(req.params.id);

    if (user) {
      const normalizedEmail = req.body.email?.toLowerCase();

      if (normalizedEmail && normalizedEmail !== user.email) {
        const emailExists = await User.findOne({
          email: normalizedEmail
        });

        if (emailExists) {
          return res.status(409).json({
            message: "Email already exists"
          });
        }
      }

      user.name = req.body.name || user.name;
      user.email = normalizedEmail || user.email;
      user.role = req.body.role || user.role;

      const updatedUser = await user.save();

      res.json({
        message: "User updated successfully",
        user: updatedUser
      });

    } else {
      res.status(404).json({
        message: "User not found"
      });
    }

  } catch(error) {
    console.error("Server operation failed");
    res.status(500).json({
      message: "Server Error"
    });
  }
});

router.delete("/:id", protect, admin, async(req, res) => {
  try{
    const user = await User.findById(req.params.id);
    if(user) {
      await user.deleteOne();
      res.json({message: "User deleted succesfully"});
    } else {
      res.status(404).json({message: "User not found"});
    }
  } catch(error) {
    console.error("Server operation failed");
    res.status(500).json({message: "Server Error"});
  }
});

module.exports = router;