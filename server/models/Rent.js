import mongoose from "mongoose";

const rentSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    pgId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PG",
      required: true,
      index: true,
    },

    month: {
      type: String,
      required: true,
      match: /^\d{4}-(0[1-9]|1[0-2])$/,
    },

    baseRent: {
      type: Number,
      required: true,
      min: 0,
    },

    electricity: {
      type: Number,
      default: 0,
      min: 0,
    },

    food: {
      type: Number,
      default: 0,
      min: 0,
    },

    fine: {
      type: Number,
      default: 0,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    dueDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "partial", "paid", "overdue"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

rentSchema.index(
  { tenantId: 1, month: 1 },
  { unique: true }
);

const Rent = mongoose.model("Rent", rentSchema);

export default Rent;