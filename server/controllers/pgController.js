import PG from "../models/PG.js";
import mongoose from "mongoose";

export const createPG = async (req, res) => {
  try {
    const {
      name,
      address,
      city,
      state,
      pincode,
    } = req.body;

    if (!name || !address || !city || !state || !pincode) {
      return res.status(400).json({
        success: false,
        message: "All PG details are required",
      });
    }

    const pg = await PG.create({
      ownerId: req.user._id,
      name: name.trim(),
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "PG created successfully",
      pg,
    });
  } catch (error) {
    console.error("Create PG error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getMyPGs = async (req, res) => {
  try {
    const pgs = await PG.find({
      ownerId: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: pgs.length,
      pgs,
    });
  } catch (error) {
    console.error("Get PGs error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getPGById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid PG ID",
      });
    }

    const pg = await PG.findOne({
      _id: id,
      ownerId: req.user._id,
    });

    if (!pg) {
      return res.status(404).json({
        success: false,
        message: "PG not found",
      });
    }

    return res.status(200).json({
      success: true,
      pg,
    });
  } catch (error) {
    console.error("Get PG error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const updatePG = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      address,
      city,
      state,
      pincode,
      status,
    } = req.body;

    const pg = await PG.findOne({
      _id: id,
      ownerId: req.user._id,
    });

    if (!pg) {
      return res.status(404).json({
        success: false,
        message: "PG not found",
      });
    }

    if (name !== undefined) pg.name = name.trim();
    if (address !== undefined) pg.address = address.trim();
    if (city !== undefined) pg.city = city.trim();
    if (state !== undefined) pg.state = state.trim();
    if (pincode !== undefined) pg.pincode = pincode.trim();
    if (status !== undefined) pg.status = status;

    await pg.save();

    return res.status(200).json({
      success: true,
      message: "PG updated successfully",
      pg,
    });
  } catch (error) {
    console.error("Update PG error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const deletePG = async (req, res) => {
  try {
    const { id } = req.params;

    const pg = await PG.findOneAndDelete({
      _id: id,
      ownerId: req.user._id,
    });

    if (!pg) {
      return res.status(404).json({
        success: false,
        message: "PG not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "PG deleted successfully",
    });
  } catch (error) {
    console.error("Delete PG error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};