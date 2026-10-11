import mongoose from "mongoose";
import Rent from "../models/Rent.js";
import TenantProfile from "../models/TenantProfile.js";
import PG from "../models/PG.js";


export const createRent = async (req, res) => {
  try {
    const {
      tenantId,
      amount,
      dueDate,
      month,
      year,
    } = req.body;

    if (!tenantId || !amount || !dueDate || !month || !year) {
      return res.status(400).json({
        success: false,
        message:
          "Tenant ID, amount, due date, month and year are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(tenantId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant ID",
      });
    }

    // Find tenant
    const tenant = await TenantProfile.findById(tenantId);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    // Check PG ownership
    const pg = await PG.findOne({
      _id: tenant.pgId,
      ownerId: req.user._id,
    });

    if (!pg) {
      return res.status(403).json({
        success: false,
        message: "You don't have access to this tenant",
      });
    }

    // Prevent duplicate rent
    const existingRent = await Rent.findOne({
      tenantId,
      month,
      year,
    });

    if (existingRent) {
      return res.status(409).json({
        success: false,
        message: "Rent already created for this month",
      });
    }

    const rent = await Rent.create({
      tenantId,
      pgId: tenant.pgId,
      amount,
      dueDate,
      month,
      year,
      status: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Rent created successfully",
      rent,
    });
  } catch (error) {
    console.error("Create rent error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const getMyRents = async (req, res) => {
  try {
    const pgIds = await PG.find({
      ownerId: req.user._id,
    }).distinct("_id");

    const rents = await Rent.find({
      pgId: { $in: pgIds },
    })
      .populate("tenantId")
      .sort({ dueDate: -1 });

    return res.status(200).json({
      success: true,
      count: rents.length,
      rents,
    });
  } catch (error) {
    console.error("Get rents error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const getTenantRents = async (req, res) => {
  try {
    const { tenantId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(tenantId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant ID",
      });
    }

    const tenant = await TenantProfile.findById(tenantId);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    // Verify PG ownership
    const pg = await PG.findOne({
      _id: tenant.pgId,
      ownerId: req.user._id,
    });

    if (!pg) {
      return res.status(403).json({
        success: false,
        message: "You don't have access to this tenant",
      });
    }

    const rents = await Rent.find({
      tenantId,
    }).sort({
      year: -1,
      month: -1,
    });

    return res.status(200).json({
      success: true,
      count: rents.length,
      rents,
    });
  } catch (error) {
    console.error("Get tenant rents error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const getRentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid rent ID",
      });
    }

    const rent = await Rent.findById(id).populate("tenantId");

    if (!rent) {
      return res.status(404).json({
        success: false,
        message: "Rent not found",
      });
    }

    // Verify ownership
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

    return res.status(200).json({
      success: true,
      rent,
    });
  } catch (error) {
    console.error("Get rent error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const updateRent = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      amount,
      dueDate,
      status,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid rent ID",
      });
    }

    const rent = await Rent.findById(id);

    if (!rent) {
      return res.status(404).json({
        success: false,
        message: "Rent not found",
      });
    }

    // Verify ownership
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

    if (amount !== undefined) {
      rent.amount = amount;
    }

    if (dueDate !== undefined) {
      rent.dueDate = dueDate;
    }

    if (status !== undefined) {
      rent.status = status;
    }

    await rent.save();

    return res.status(200).json({
      success: true,
      message: "Rent updated successfully",
      rent,
    });
  } catch (error) {
    console.error("Update rent error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const markRentAsPaid = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid rent ID",
      });
    }

    const rent = await Rent.findById(id);

    if (!rent) {
      return res.status(404).json({
        success: false,
        message: "Rent not found",
      });
    }

    // Verify ownership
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

    if (rent.status === "paid") {
      return res.status(400).json({
        success: false,
        message: "Rent is already marked as paid",
      });
    }

    rent.status = "paid";
    rent.paidAt = new Date();

    await rent.save();

    return res.status(200).json({
      success: true,
      message: "Rent marked as paid",
      rent,
    });
  } catch (error) {
    console.error("Mark rent paid error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};