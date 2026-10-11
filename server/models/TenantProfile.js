import mongoose from "mongoose";

const tenantProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    pgId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PG",
      required: true,
      index: true,
    },

    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      default: null,
    },

    bedId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bed",
      default: null,
    },

    joiningDate: {
      type: Date,
      required: true,
    },

    leavingDate: {
      type: Date,
      default: null,
    },

    monthlyRent: {
      type: Number,
      required: true,
      min: 0,
    },

    securityDeposit: {
      type: Number,
      default: 0,
      min: 0,
    },

    emergencyContact: {
      name: {
        type: String,
        trim: true,
      },

      phone: {
        type: String,
        trim: true,
      },

      relation: {
        type: String,
        trim: true,
      },
    },

    documents: {
      aadhaar: {
        type: String,
        default: null,
      },

      photo: {
        type: String,
        default: null,
      },
    },

    status: {
      type: String,
      enum: ["active", "notice", "left"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

const TenantProfile = mongoose.model(
  "TenantProfile",
  tenantProfileSchema
);

export default TenantProfile;