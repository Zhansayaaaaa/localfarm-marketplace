const express = require("express");
const { auth } = require("../middleware/auth");
const Product = require("../models/Product");

const router = express.Router();

router.use(auth);

router.get("/", async (req, res) => {
  try {
    await req.user.populate("cart.product");
    const items = req.user.cart.map((item) => ({
      productId: item.product._id,
      name: item.product.name,
      price: item.product.price,
      image: item.product.image,
      quantity: item.quantity,
    }));
    res.json({ items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/add", async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    const qty = Math.max(1, Number(quantity) || 1);
    const existing = req.user.cart.find((item) => item.product.toString() === productId);
    if (existing) {
      existing.quantity += qty;
    } else {
      req.user.cart.push({ product: productId, quantity: qty });
    }
    await req.user.save();
    await req.user.populate("cart.product");
    const items = req.user.cart.map((item) => ({
      productId: item.product._id,
      name: item.product.name,
      price: item.product.price,
      image: item.product.image,
      quantity: item.quantity,
    }));
    res.status(201).json({ items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/update", async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const item = req.user.cart.find((i) => i.product.toString() === productId);
    if (!item) {
      return res.status(404).json({ message: "Cart item not found" });
    }
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      req.user.cart = req.user.cart.filter((i) => i.product.toString() !== productId);
    } else {
      item.quantity = qty;
    }
    await req.user.save();
    await req.user.populate("cart.product");
    const items = req.user.cart.map((i) => ({
      productId: i.product._id,
      name: i.product.name,
      price: i.product.price,
      image: i.product.image,
      quantity: i.quantity,
    }));
    res.json({ items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/remove", async (req, res) => {
  try {
    const { productId } = req.body;
    req.user.cart = req.user.cart.filter((i) => i.product.toString() !== productId);
    await req.user.save();
    await req.user.populate("cart.product");
    const items = req.user.cart.map((i) => ({
      productId: i.product._id,
      name: i.product.name,
      price: i.product.price,
      image: i.product.image,
      quantity: i.quantity,
    }));
    res.json({ items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

