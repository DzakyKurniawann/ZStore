const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const optionalProtect = (req, res, next) => {
  if(req.headers.authorization) {
    return protect(req, res, next);
  }
  next();
};

const verifyUserId = (req, res, userId) => {
  if(
    userId &&
    (!req.user || req.user._id.toString() !== userId)
  ) {
    res.status(403).json({message: "Not authorized"});
    return false;
  }
  return true;
};

const getCart = async (userId, guestId) => {
  if (userId) {
    return await Cart.findOne({ user: userId });
  } else if (guestId) {
    return await Cart.findOne({ guestId });
  }
  return null;
};

router.post("/", optionalProtect, async (req, res) => {
  const { productId, quantity, size, color, guestId, userId } = req.body;
  const parsedQuantity = Number(quantity);

  if(
    !mongoose.isValidObjectId(productId) ||
    !Number.isInteger(parsedQuantity) ||
    parsedQuantity < 1
  ) {
    return res.status(400).json({message: "Invalid cart item"});
  }

  if(!verifyUserId(req, res, userId)) return;

  try {
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if(!product.sizes.includes(size) || !product.colors.includes(color)) {
      return res.status(400).json({message: "Invalid size or color"});
    }

    let cart = await getCart(userId, guestId);

    if (cart) {
      const productIndex = cart.products.findIndex(
        (p) =>
          p.productId.toString() === productId &&
          p.size === size &&
          p.color === color,
      );

      if (productIndex > -1) {
        cart.products[productIndex].quantity += parsedQuantity;
      } else {
        cart.products.push({
          productId,
          name: product.name,
          image: product.images[0].url,
          price: product.price,
          size,
          color,
          quantity: parsedQuantity,
        });
      }

      cart.totalPrice = cart.products.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0,
      );

      await cart.save();
      return res.status(200).json(cart);
    } else {
      const newCart = await Cart.create({
        user: userId ? userId : undefined,
        guestId: guestId ? guestId : "guest_" + new Date().getTime(),
        products: [
          {
            productId,
            name: product.name,
            image: product.images[0].url,
            price: product.price,
            size,
            color,
            quantity
          }
        ],
        totalPrice: product.price * parsedQuantity,
      });
      return res.status(201).json(newCart);
    }
  } catch (error) {
    console.error("Server operation failed");
    res.status(500).json({message: "Server Error"})
  }
});

router.put("/", optionalProtect, async(req, res) => {
  const {productId, quantity, size, color, guestId, userId} = req.body;
  const parsedQuantity = Number(quantity);

  if(
    !mongoose.isValidObjectId(productId) ||
    !Number.isInteger(parsedQuantity) ||
    parsedQuantity < 0
  ) {
    return res.status(400).json({message: "Invalid cart item"});
  }

  if(!verifyUserId(req, res, userId)) return;

  try{
    let cart = await getCart(userId, guestId);
    if(!cart) return res.status(404).json({message: "Cart not found"})

    const productIndex = cart.products.findIndex((p) => p.productId.toString() === productId && p.size === size && p.color === color) 

    if(productIndex > -1) {
      if(parsedQuantity > 0) {
        cart.products[productIndex].quantity = parsedQuantity;
      } else {
        cart.products.splice(productIndex, 1);
      }

      cart.totalPrice = cart.products.reduce (
        (acc, item) => acc + item.price * item.quantity,
        0
      );
      await cart.save();
      return res.status(200).json(cart);
    } else {
      return res.status(404).json({message: "Product not found in cart"})
    }
  } catch(error) {
    console.error("Server operation failed");
    res.status(500).json({message: "Server Error"});
  }
})

router.delete("/", optionalProtect, async(req, res) => {
  const {productId, size, color, guestId, userId} = req.body;
  if(!verifyUserId(req, res, userId)) return;
  try {
    let cart = await getCart(userId, guestId);

    if(!cart) return res.status(404).json({message: "Cart not found"});

    const productIndex = cart.products.findIndex(
      (p) => p.productId.toString() === productId && p.size === size && p.color === color
    );

    if(productIndex > -1) {
      cart.products.splice(productIndex, 1);

      cart.totalPrice = cart.products.reduce(
        (acc, item) => acc + item.price * item.quantity, 0
      );
      await cart.save();
      return res.status(200).json(cart);
    } else{
      return res.status(404).json({message: "Product not found in cart"})
    }
  } catch(error) {
    console.error("Server operation failed");
    res.status(500).json({message: "Server Error"});
  }
})

router.get("/", optionalProtect, async(req, res) => {
  const {userId, guestId} = req.query;
  if(!verifyUserId(req, res, userId)) return;

  try {
    const cart = await getCart(userId, guestId);
    if(cart) {
      res.json(cart);
    } else {
      res.json({products: [], totalPrice: 0});
    } 
  } catch (error) {
    console.error("Server operation failed");
    res.status(500).json({message: "Server Error"});
  }
})

router.post("/merge", protect, async(req, res) => {
  const {guestId} = req.body;
  try {
    const guestCart = await Cart.findOne({guestId});
    const userCart = await Cart.findOne({user: req.user._id});

    if(guestCart) {
      if(guestCart.products.length === 0) {
        return res.status(400).json({message: "Guest cart is empty"});
      } 

      if(userCart) {
        guestCart.products.forEach((guestItem) => {
          const productIndex = userCart.products.findIndex(
            (item) => 
              item.productId.toString() === guestItem.productId.toString() && item.size === guestItem.size && item.color === guestItem.color
          );

          if(productIndex > -1) {
            userCart.products[productIndex].quantity += guestItem.quantity;
          } else {
            userCart.products.push(guestItem);
          }
        });

        userCart.totalPrice = userCart.products.reduce((acc, item) => acc + item.price * item.quantity, 0);
        await userCart.save();
  
        try {
          await Cart.findOneAndDelete({guestId});
        } catch(error) {
          console.error("Failed to delete guest cart");
        }
        res.status(200).json(userCart);
      } else {
        guestCart.user = req.user._id;
        guestCart.guestId = undefined;
        await guestCart.save();

        res.status(200).json(guestCart);
      }
    } else {
      if(userCart) {
        return res.status(200).json(userCart);
      }
      res.status(404).json({message: "Guest cart not found"})
    }
  } catch(error) {
    console.error("Server operation failed");
    res.status(500).json({message: "Server Error"});
  }
})

module.exports = router;