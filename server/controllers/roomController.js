import mongoose from "mongoose";
import Room from "../models/Room.js";
import PG from "../models/PG.js";


export const createRoom = async (req, res) => {
  try {
    const { pgId } = req.body;
    const { roomNumber, floor, type, capacity } = req.body;

    if (!pgId || !roomNumber || floor === undefined || !type || !capacity) {
      return res.status(400).json({
        success: false,
        message: "PG ID, room number, floor, type and capacity are required",
      });
    }

    // Validate PG ID
    if (!mongoose.Types.ObjectId.isValid(pgId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid PG ID",
      });
    }

    // Check PG ownership
    const pg = await PG.findOne({
      _id: pgId,
      ownerId: req.user._id,
    });

    if (!pg) {
      return res.status(404).json({
        success: false,
        message: "PG not found or you don't have access",
      });
    }

    // Check duplicate room number in same PG
    const existingRoom = await Room.findOne({
      pgId,
      roomNumber: roomNumber.trim(),
    });

    if (existingRoom) {
      return res.status(409).json({
        success: false,
        message: "Room number already exists in this PG",
      });
    }

    const room = await Room.create({
      pgId,
      roomNumber: roomNumber.trim(),
      floor,
      type,
      capacity,
    });

    return res.status(201).json({
      success: true,
      message: "Room created successfully",
      room,
    });
  } catch (error) {
    console.error("Create room error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const getRoomsByPG = async (req, res) => {
  try {
    const { pgId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(pgId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid PG ID",
      });
    }

    // Verify ownership
    const pg = await PG.findOne({
      _id: pgId,
      ownerId: req.user._id,
    });

    if (!pg) {
      return res.status(404).json({
        success: false,
        message: "PG not found or you don't have access",
      });
    }

    const rooms = await Room.find({ pgId }).sort({
      floor: 1,
      roomNumber: 1,
    });

    return res.status(200).json({
      success: true,
      count: rooms.length,
      rooms,
    });
  } catch (error) {
    console.error("Get rooms error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const getRoomById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID",
      });
    }

    const room = await Room.findById(id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Verify PG ownership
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

    return res.status(200).json({
      success: true,
      room,
    });
  } catch (error) {
    console.error("Get room error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const updateRoom = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      roomNumber,
      floor,
      type,
      capacity,
      status,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID",
      });
    }

    const room = await Room.findById(id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Verify PG ownership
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

    
    if (roomNumber !== undefined) {
      const existingRoom = await Room.findOne({
        pgId: room.pgId,
        roomNumber: roomNumber.trim(),
        _id: { $ne: id },
      });

      if (existingRoom) {
        return res.status(409).json({
          success: false,
          message: "Room number already exists in this PG",
        });
      }

      room.roomNumber = roomNumber.trim();
    }

    if (floor !== undefined) room.floor = floor;
    if (type !== undefined) room.type = type;
    if (capacity !== undefined) room.capacity = capacity;
    if (status !== undefined) room.status = status;

    await room.save();

    return res.status(200).json({
      success: true,
      message: "Room updated successfully",
      room,
    });
  } catch (error) {
    console.error("Update room error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const deleteRoom = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid room ID",
      });
    }

    const room = await Room.findById(id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Verify PG ownership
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

    await Room.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Room deleted successfully",
    });
  } catch (error) {
    console.error("Delete room error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};