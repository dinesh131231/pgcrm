import mongoose from "mongoose";
import User from "../models/User.js";
import TenantProfile from "../models/TenantProfile.js";
import Bed from "../models/Bed.js";
import PG from "../models/PG.js";


export const createTenant = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      bedId,
      rentAmount,
      joiningDate,
      depositAmount,
    } = req.body;

    if (!name || !email || !phone || !password || !bedId || !rentAmount || !joiningDate) {
      return res.status(400).json({
        success: false,
        message:
          "Name, email, phone, password, bed ID, rent amount and joining date are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(bedId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bed ID",
      });
    }

    // Check existing user
    const existingUser = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { phone },
      ],
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number already registered",
      });
    }

    // Find bed
    const bed = await Bed.findById(bedId);

    if (!bed) {
      return res.status(404).json({
        success: false,
        message: "Bed not found",
      });
    }

    // Check PG ownership
    const pg = await PG.findOne({
      _id: bed.pgId,
      ownerId: req.user._id,
    });

    if (!pg) {
      return res.status(403).json({
        success: false,
        message: "You don't have access to this bed",
      });
    }

    // Check bed availability
    if (bed.status !== "available") {
      return res.status(400).json({
        success: false,
        message: "Bed is not available",
      });
    }

    // Create tenant user
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      phone,
      password,
      role: "tenant",
    });

    // Create tenant record
    const tenant = await TenantProfile.create({
      userId: user._id,
      pgId: bed.pgId,
      bedId: bed._id,
      rentAmount,
      depositAmount: depositAmount || 0,
      joiningDate,
      status: "active",
    });

    // Mark bed occupied
    bed.status = "occupied";
    await bed.save();

    return res.status(201).json({
      success: true,
      message: "Tenant created and bed assigned successfully",
      tenant,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Create tenant error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const getMyTenants = async (req, res) => {
  try {
    const tenants = await TenantProfile.find({
      pgId: {
        $in: await PG.find({
          ownerId: req.user._id,
        }).distinct("_id"),
      },
    })
      .populate("userId", "name email phone")
      .populate("bedId", "bedNumber roomId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tenants.length,
      tenants,
    });
  } catch (error) {
    console.error("Get tenants error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const getTenantById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant ID",
      });
    }

    const tenant = await TenantProfile.findById(id)
      .populate("userId", "name email phone")
      .populate("bedId", "bedNumber roomId");

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    // Verify owner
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

    return res.status(200).json({
      success: true,
      tenant,
    });
  } catch (error) {
    console.error("Get tenant error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const updateTenant = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      rentAmount,
      depositAmount,
      status,
      joiningDate,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant ID",
      });
    }

    const tenant = await TenantProfile.findById(id);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    // Verify owner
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

    if (rentAmount !== undefined) {
      tenant.rentAmount = rentAmount;
    }

    if (depositAmount !== undefined) {
      tenant.depositAmount = depositAmount;
    }

    if (joiningDate !== undefined) {
      tenant.joiningDate = joiningDate;
    }

    if (status !== undefined) {
      tenant.status = status;
    }

    await tenant.save();

    return res.status(200).json({
      success: true,
      message: "Tenant updated successfully",
      tenant,
    });
  } catch (error) {
    console.error("Update tenant error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const moveTenantOut = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid tenant ID",
      });
    }

    const tenant = await TenantProfile.findById(id);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    // Verify owner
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

    if (tenant.status === "inactive") {
      return res.status(400).json({
        success: false,
        message: "Tenant is already inactive",
      });
    }

    // Update tenant
    tenant.status = "inactive";
    tenant.leavingDate = new Date();

    await tenant.save();

    // Free the bed
    await Bed.findByIdAndUpdate(
      tenant.bedId,
      {
        status: "available",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Tenant moved out successfully",
    });
  } catch (error) {
    console.error("Move tenant out error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};