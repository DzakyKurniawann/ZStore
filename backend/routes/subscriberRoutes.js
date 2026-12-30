const express = require("express");
const router = express.Router();
const Subscriber = require("../models/Subscriber");

router.post("/subscriber", async(req, res) => {
  const {email} = req.body;

  if(typeof email !== "string" || !/.+\@.+\..+/.test(email)) {
    return res.status(400).json({message: "Valid email is required"});
  }

  try {
    let subscriber = await Subscriber.findOne({email: email.toLowerCase()});

    if(subscriber) {
      return res.status(409).json({message: "Email is already subscribed"});
    }

    subscriber = new Subscriber({email: email.toLowerCase()});
    await subscriber.save();

    res.status(201).json({message: "Succesfully subscribed to the newslatter"});
  } catch(error) {
    console.error("Server operation failed");
    res.status(500).json({message: "Server Error"});
  }
});

module.exports = router;