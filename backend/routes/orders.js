const express = require("express");
const { auth } = require("../middleware/auth");
const Product = require("../models/Product");
const Order = require("../models/Order");

const router = express.Router();

router.post("/", auth, async (req, res) => {
  try {
    const { items, address, phone, full_name, payment_method } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "No items in order" });
    }
    if (!address || !phone || !full_name || !payment_method) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const productIds = items.map((i) => i.productId);
    const dbProducts = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));

    const orderItems = [];
    let total = 0;
    for (const item of items) {
      const prod = productMap.get(item.productId);
      if (!prod) continue;
      const qty = Math.max(1, Number(item.quantity) || 1);
      const lineTotal = prod.price * qty;
      total += lineTotal;
      orderItems.push({
        product: prod._id,
        name: prod.name,
        price: prod.price,
        quantity: qty,
      });
    }

    if (!orderItems.length) {
      return res.status(400).json({ message: "No valid products in order" });
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      total_price: total,
      address,
      phone,
      full_name,
      payment_method,
      status: payment_method === "cod" ? "pending" : "paid",
    });

    req.user.cart = [];
    await req.user.save();

    res.status(201).json({
      id: order._id,
      total_price: order.total_price,
      created_at: order.created_at,
      status: order.status,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

