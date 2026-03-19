const express = require("express");
const Product = require("../models/Product");
const { auth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const products = await Product.find().populate("farmer", "name");
    res.json(
      products.map((p) => ({
        id: p._id,
        name: p.name,
        description: p.description,
        price: p.price,
        image: p.image,
        farmer: p.farmer ? p.farmer.name : "Local farmer",
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("farmer", "name");
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({
      id: product._id,
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      farmer: product.farmer ? product.farmer.name : "Local farmer",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/", auth, requireRole("farmer"), async (req, res) => {
  try {
    const { name, description, price, image } = req.body;
    if (!name || !description || !price || !image) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const product = await Product.create({
      name,
      description,
      price,
      image,
      farmer: req.user._id,
    });
    res.status(201).json({
      id: product._id,
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      farmer: req.user.name,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id", auth, requireRole("farmer"), async (req, res) => {
  try {
    const { name, description, price, image } = req.body;
    const product = await Product.findOne({ _id: req.params.id, farmer: req.user._id });
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    if (name) product.name = name;
    if (description) product.description = description;
    if (price != null) product.price = price;
    if (image) product.image = image;
    await product.save();
    res.json({
      id: product._id,
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      farmer: req.user.name,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", auth, requireRole("farmer"), async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({ _id: req.params.id, farmer: req.user._id });
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Product deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

