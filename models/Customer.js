const mongoose = require("mongoose");

const CustomerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    address: { type: String },
    amountDue: { type: Number, required: true },
    dueDate: { type: Date, required: true },
    paymentMode: {
      type: String,
      enum: ["Cash", "Credit", "UPI"],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Overdue"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

// ✅ Auto-update payment status before saving
CustomerSchema.pre("save", function (next) {
  if (this.amountDue === 0) {
    this.paymentStatus = "Paid";
  }
  next();
});

module.exports = mongoose.model("Customer", CustomerSchema);
