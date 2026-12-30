const express = require("express");
const mongoose = require("mongoose");
const Checkout = require("../models/Checkout");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");
const {protect} = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, async(req, res) => {
  const {checkoutItems, shippingAddress, paymentMethod} = req.body;

  if(
    !Array.isArray(checkoutItems) ||
    checkoutItems.length === 0 ||
    checkoutItems.some((item) => !item || typeof item !== "object")
  ) {
    return res.status(400).json({message: "no items in checkout"});
  }

  try {
    const productIds = checkoutItems.map((item) => item.productId);
    if(productIds.some((id) => !mongoose.isValidObjectId(id))) {
      return res.status(400).json({message: "Invalid product"});
    }
    const products = await Product.find({_id: {$in: productIds}});

    if(products.length !== new Set(productIds).size) {
      return res.status(400).json({message: "One or more products are invalid"});
    }

    const invalidItem = checkoutItems.find((item) => {
      const product = products.find(
        (candidate) => candidate._id.toString() === item.productId
      );
      const quantity = Number(item.quantity);

      return (
        !product ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        !product.sizes.includes(item.size) ||
        !product.colors.includes(item.color)
      );
    });

    if(invalidItem) {
      return res.status(400).json({message: "Invalid checkout item"});
    }

    const normalizedItems = checkoutItems.map((item) => {
      const product = products.find(
        (candidate) => candidate._id.toString() === item.productId
      );
      return {
        productId: product._id,
        name: product.name,
        image: product.images[0].url,
        price: product.price,
        quantity: Number(item.quantity),
        size: item.size,
        color: item.color,
      };
    });

    const totalPrice = normalizedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    if(
      !shippingAddress?.address ||
      !shippingAddress?.city ||
      !shippingAddress?.postalCode ||
      !shippingAddress?.country ||
      paymentMethod !== "PayPal"
    ) {
      return res.status(400).json({message: "Invalid checkout details"});
    }

    const newCheckout = await Checkout.create({
      user: req.user._id,
      checkoutItems: normalizedItems,
      shippingAddress,
      paymentMethod,
      totalPrice,
      paymentStatus: "Pending",
      isPaid: false,
    });
    console.log("Checkout created");
    res.status(201).json(newCheckout);
  } catch(error) {
    console.error("Failed to create checkout");
    res.status(500).json({message: "Server Error"});
  }
});

router.put("/:id/pay", protect, async(req, res) => {
  const {paymentStatus, paymentDetails} = req.body;

  try {
    const checkout = await Checkout.findById(req.params.id);

    if(!checkout) {
      return res.status(404).json({message: "Checkout not found"});
    }

    if(paymentStatus === "paid") {
      checkout.isPaid = true;
      checkout.paymentStatus = paymentStatus;
      checkout.paymentDetails = paymentDetails;
      checkout.paidAt = Date.now();
      await checkout.save();

      res.status(200).json(checkout);
    } else {
      res.status(400).json({message: "Invalid payment status"});
    }
  } catch(error) {
    console.error(error.message);
    res.status(500).json({message: "Server Error"});
  }
});

router.post("/:id/finalize", protect, async(req, res) => {
  try {
    const checkout = await Checkout.findById(req.params.id);

    if(!checkout) {
      return res.status(404).json({message: "Checkout not found"});
    }

    if(checkout.isPaid && !checkout.isFinalized) {
      const finalOrder = await Order.create({
        user: checkout.user,
        orderItems: checkout.checkoutItems,
        shippingAddress: checkout.shippingAddress,
        paymentMethod: checkout.paymentMethod,
        totalPrice: checkout.totalPrice,
        isPaid: true,
        paidAt: checkout.paidAt,
        isDelivered: false,
        paymentStatus: "paid",
        paymentDetails: checkout.paymentDetails,
      })

      checkout.isFinalized = true;
      checkout.finalizedAt = Date.now();
      await checkout.save();

      await Cart.findOneAndDelete({user: checkout.user});
      res.status(201).json(finalOrder);
    } else if(checkout.isFinalized) {
      res.status(400).json({message: "Checkout already finalized"});
    } else {
      res.status(400).json({message: "Checkout is not paid"});
    }
  } catch(error) {
    console.error("Server operation failed");
    res.status(500).json({message: "Server Error"});
  }
});

module.exports = router;