import mongoose from "mongoose";
import Payment from "../models/Payment.js";
import Rent from "../models/Rent.js";
import PG from "../models/PG.js";


export const createPayment = async (req, res) => {
  try {
    const {
      rentId,
      amount,
      paymentMethod,
      transactionId,
      paidAt,
    } = req.body;

    if (!rentId || !amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "Rent ID, amount and payment method are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(rentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid rent ID",
      });
    }

    // Find rent
    const rent = await Rent.findById(rentId);

    if (!rent) {
      return res.status(404).json({
        success: false,
        message: "Rent not found",
      });
    }

    // Verify PG ownership
    const pg = await PG.findOne({
      _id: rent.pgId,
      ownerId: req.user._id,
    });

    if (!pg) {
      return res.status(403).json({
        success: false,
        message: "You don't have access to this rent",
      });
    }

    // Prevent payment greater than rent
    if (amount > rent.amount) {
      return res.status(400).json({
        success: false,
        message: "Payment amount cannot be greater than rent amount",
      });
    }

    const payment = await Payment.create({
      rentId,
      tenantId: rent.tenantId,
      pgId: rent.pgId,
      amount,
      paymentMethod,
      transactionId: transactionId || null,
      paidAt: paidAt || new Date(),
      status: "success",
    });

    // Mark rent paid if full amount is paid
    if (amount >= rent.amount) {
      rent.status = "paid";
      rent.paidAt = paidAt || new Date();

      await rent.save();
    }

    return res.status(201).json({
      success: true,
      message: "Payment recorded successfully",
      payment,
    });
  } catch (error) {
    console.error("Create payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const getMyPayments = async (req, res) => {
  try {
    const pgIds = await PG.find({
      ownerId: req.user._id,
    }).distinct("_id");

    const payments = await Payment.find({
      pgId: { $in: pgIds },
    })
      .populate("tenantId")
      .populate("rentId")
      .sort({ paidAt: -1 });

    return res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    console.error("Get payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID",
      });
    }

    const payment = await Payment.findById(id)
      .populate("tenantId")
      .populate("rentId");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    // Verify ownership
    const pg = await PG.findOne({
      _id: payment.pgId,
      ownerId: req.user._id,
    });

    if (!pg) {
      return res.status(403).json({
        success: false,
        message: "You don't have access to this payment",
      });
    }

    return res.status(200).json({
      success: true,
      payment,
    });
  } catch (error) {
    console.error("Get payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const getTenantPayments = async (req, res) => {
  try {
    const { tenantId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(tenantId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant ID",
      });
    }

    const payments = await Payment.find({
      tenantId,
    })
      .populate("rentId")
      .sort({ paidAt: -1 });

    if (!payments.length) {
      return res.status(200).json({
        success: true,
        count: 0,
        payments: [],
      });
    }

    // Verify ownership using first payment's PG
    const pg = await PG.findOne({
      _id: payments[0].pgId,
      ownerId: req.user._id,
    });

    if (!pg) {
      return res.status(403).json({
        success: false,
        message: "You don't have access to these payments",
      });
    }

    return res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    console.error("Get tenant payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const updatePayment = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      paymentMethod,
      transactionId,
      status,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID",
      });
    }

    const payment = await Payment.findById(id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    // Verify ownership
    const pg = await PG.findOne({
      _id: payment.pgId,
      ownerId: req.user._id,
    });

    if (!pg) {
      return res.status(403).json({
        success: false,
        message: "You don't have access to this payment",
      });
    }

    if (paymentMethod !== undefined) {
      payment.paymentMethod = paymentMethod;
    }

    if (transactionId !== undefined) {
      payment.transactionId = transactionId;
    }

    if (status !== undefined) {
      payment.status = status;
    }

    await payment.save();

    return res.status(200).json({
      success: true,
      message: "Payment updated successfully",
      payment,
    });
  } catch (error) {
    console.error("Update payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};