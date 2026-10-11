import mongoose from "mongoose";
import Complaint from "../models/Complaint.js";
import TenantProfile from "../models/TenantProfile.js";
import PG from "../models/PG.js";

// ============================
// CREATE COMPLAINT
// Tenant creates complaint
// ============================
export const createComplaint = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      priority,
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required",
      });
    }

    // Find tenant profile of logged-in user
    const tenant = await TenantProfile.findOne({
      userId: req.user._id,
      status: "active",
    });

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Active tenant profile not found",
      });
    }

    const complaint = await Complaint.create({
      tenantId: tenant._id,
      pgId: tenant.pgId,
      title: title.trim(),
      description: description.trim(),
      category: category || "other",
      priority: priority || "medium",
      status: "open",
    });

    return res.status(201).json({
      success: true,
      message: "Complaint created successfully",
      complaint,
    });
  } catch (error) {
    console.error("Create complaint error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// ============================
// GET MY COMPLAINTS
// Tenant
// ============================
export const getMyComplaints = async (req, res) => {
  try {
    const tenant = await TenantProfile.findOne({
      userId: req.user._id,
    });

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant profile not found",
      });
    }

    const complaints = await Complaint.find({
      tenantId: tenant._id,
    }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    console.error("Get my complaints error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// ============================
// GET ALL COMPLAINTS OF MY PG
// PG Owner
// ============================
export const getMyPGComplaints = async (req, res) => {
  try {
    const pgIds = await PG.find({
      ownerId: req.user._id,
    }).distinct("_id");

    const complaints = await Complaint.find({
      pgId: {
        $in: pgIds,
      },
    })
      .populate({
        path: "tenantId",
        populate: {
          path: "userId",
          select: "name email phone",
        },
      })
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    console.error("Get PG complaints error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// ============================
// GET COMPLAINT BY ID
// ============================
export const getComplaintById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    const complaint = await Complaint.findById(id)
      .populate({
        path: "tenantId",
        populate: {
          path: "userId",
          select: "name email phone",
        },
      });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    // Tenant can only see own complaint
    if (req.user.role === "tenant") {
      const tenant = await TenantProfile.findOne({
        userId: req.user._id,
      });

      if (
        !tenant ||
        complaint.tenantId._id.toString() !== tenant._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You don't have access to this complaint",
        });
      }
    }

    // Owner can only see complaints from their PG
    if (req.user.role === "pg_owner") {
      const pg = await PG.findOne({
        _id: complaint.pgId,
        ownerId: req.user._id,
      });

      if (!pg) {
        return res.status(403).json({
          success: false,
          message: "You don't have access to this complaint",
        });
      }
    }

    return res.status(200).json({
      success: true,
      complaint,
    });
  } catch (error) {
    console.error("Get complaint error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// ============================
// UPDATE COMPLAINT STATUS
// PG Owner
// ============================
export const updateComplaint = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      status,
      priority,
      response,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    // Verify PG owner
    const pg = await PG.findOne({
      _id: complaint.pgId,
      ownerId: req.user._id,
    });

    if (!pg) {
      return res.status(403).json({
        success: false,
        message: "You don't have access to this complaint",
      });
    }

    if (status !== undefined) {
      complaint.status = status;
    }

    if (priority !== undefined) {
      complaint.priority = priority;
    }

    if (response !== undefined) {
      complaint.response = response.trim();
    }

    if (status === "resolved") {
      complaint.resolvedAt = new Date();
    }

    await complaint.save();

    return res.status(200).json({
      success: true,
      message: "Complaint updated successfully",
      complaint,
    });
  } catch (error) {
    console.error("Update complaint error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};