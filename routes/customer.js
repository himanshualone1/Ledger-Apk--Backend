const express = require("express");
const mongoose = require("mongoose");
const Customer = require("../models/Customer");

const router = express.Router();

// ✅ Add a New Customer
router.post("/add", async (req, res) => {
  try {
    const { name, phone, email, address, amountDue, dueDate, paymentMode } =
      req.body;

    // Simple validation
    if (!name || !phone || !email || !amountDue || !dueDate || !paymentMode) {
      return res.status(400).json({ message: "All fields are required" });
    }

    let paymentStatus = "Pending";
    if (amountDue === 0) paymentStatus = "Paid";

    const customer = new Customer({
      name,
      phone,
      email,
      address,
      amountDue,
      dueDate,
      paymentMode,
      paymentStatus,
    });

    await customer.save();
    res.status(201).json({ message: "Customer added successfully", customer });
  } catch (error) {
    console.error("Error adding customer:", error);
    res
      .status(500)
      .json({ message: "Error adding customer", error: error.message });
  }
});

// ✅ Get All Customers
router.get("/", async (req, res) => {
  try {
    const customers = await Customer.find();
    res.json(customers);
  } catch (error) {
    console.error("Error fetching customers:", error);
    res
      .status(500)
      .json({ message: "Error fetching customers", error: error.message });
  }
});

// ✅ Get a Single Customer by ID
router.get("/:id", async (req, res) => {
  try {
    let { id } = req.params;
    id = id.trim(); // Remove any unwanted spaces or newlines

    // Validate ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Customer ID format" });
    }

    const customer = await Customer.findById(id);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.json(customer);
  } catch (error) {
    console.error("Error fetching customer:", error);
    res
      .status(500)
      .json({ message: "Error fetching customer", error: error.message });
  }
});

// ✅ Update a Customer
router.put("/:id", async (req, res) => {
  try {
    let { id } = req.params;
    id = id.trim();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Customer ID format" });
    }

    const customer = await Customer.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.json({ message: "Customer updated successfully", customer });
  } catch (error) {
    console.error("Error updating customer:", error);
    res
      .status(500)
      .json({ message: "Error updating customer", error: error.message });
  }
});

// ✅ Delete a Customer
router.delete("/:id", async (req, res) => {
  try {
    let { id } = req.params;
    id = id.trim();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Customer ID format" });
    }

    const customer = await Customer.findByIdAndDelete(id);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.json({ message: "Customer deleted successfully" });
  } catch (error) {
    console.error("Error deleting customer:", error);
    res
      .status(500)
      .json({ message: "Error deleting customer", error: error.message });
  }
});
// update as mark as received
router.put("/:id/updateStatus", async (req, res) => {
  const { id } = req.params;
  try {
    const customer = await Customer.findByIdAndUpdate(
      id,
      { paymentStatus: req.body.paymentStatus },
      { new: true }
    );
    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
