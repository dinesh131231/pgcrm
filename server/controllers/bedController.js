import mongoose from "mongoose";
import Bed from "../models/Bed.js";
import Room from "../models/Room.js";
import PG from "../models/PG.js";


export const createBed = async (req, res) => {
  try {
    const { roomId, bedNumber } = req.body;

    if (!roomId || !bedNumber) {
      return res.status(400).json({
        success: false,
        message: "Room ID and bed number are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(roomId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID",
      });
    }

    // Find room
    const room = await Room.findById(roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Check PG ownership
    const pg = await PG.findOne({
      _id: room.pgId,
      ownerId: req.user._id,
    });

    if (!pg) {
      return res.status(403).json({
        success: false,
        message: "You don't have access to this room",
      });
    }

    // Check duplicate bed number
    const existingBed = await Bed.findOne({
      roomId,
      bedNumber: bedNumber.trim(),
    });

    if (existingBed) {
      return res.status(409).json({
        success: false,
        message: "Bed number already exists in this room",
      });
    }

    // Check room capacity
    const totalBeds = await Bed.countDocuments({
      roomId,
    });

    if (totalBeds >= room.capacity) {
      return res.status(400).json({
        success: false,
        message: "Room capacity is full",
      });
    }

    const bed = await Bed.create({
      pgId: room.pgId,
      roomId,
      bedNumber: bedNumber.trim(),
      status: "available",
    });

    return res.status(201).json({
      success: true,
      message: "Bed created successfully",
      bed,
    });
  } catch (error) {
    console.error("Create bed error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const getBedsByRoom = async (req, res) => {
  try {
    const { roomId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(roomId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID",
      });
    }

    const room = await Room.findById(roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Verify ownership
    const pg = await PG.findOne({
      _id: room.pgId,
      ownerId: req.user._id,
    });

    if (!pg) {
      return res.status(403).json({
        success: false,
        message: "You don't have access to this room",
      });
    }

    const beds = await Bed.find({
      roomId,
    }).sort({
      bedNumber: 1,
    });

    return res.status(200).json({
      success: true,
      count: beds.length,
      beds,
    });
  } catch (error) {
    console.error("Get beds error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const getBedById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bed ID",
      });
    }

    const bed = await Bed.findById(id);

    if (!bed) {
      return res.status(404).json({
        success: false,
        message: "Bed not found",
      });
    }

    // Verify ownership through PG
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

    return res.status(200).json({
      success: true,
      bed,
    });
  } catch (error) {
    console.error("Get bed error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const updateBed = async (req, res) => {
  try {
    const { id } = req.params;
    const { bedNumber, status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bed ID",
      });
    }

    const bed = await Bed.findById(id);

    if (!bed) {
      return res.status(404).json({
        success: false,
        message: "Bed not found",
      });
    }

    // Verify ownership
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

    // Update bed number
    if (bedNumber !== undefined) {
      const existingBed = await Bed.findOne({
        roomId: bed.roomId,
        bedNumber: bedNumber.trim(),
        _id: { $ne: id },
      });

      if (existingBed) {
        return res.status(409).json({
          success: false,
          message: "Bed number already exists in this room",
        });
      }

      bed.bedNumber = bedNumber.trim();
    }

    if (status !== undefined) {
      bed.status = status;
    }

    await bed.save();

    return res.status(200).json({
      success: true,
      message: "Bed updated successfully",
      bed,
    });
  } catch (error) {
    console.error("Update bed error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const deleteBed = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bed ID",
      });
    }

    const bed = await Bed.findById(id);

    if (!bed) {
      return res.status(404).json({
        success: false,
        message: "Bed not found",
      });
    }

    // Verify ownership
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

    // Don't allow deleting occupied bed
    if (bed.status === "occupied") {
      return res.status(400).json({
        success: false,
        message: "Cannot delete an occupied bed",
      });
    }

    await Bed.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Bed deleted successfully",
    });
  } catch (error) {
    console.error("Delete bed error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};