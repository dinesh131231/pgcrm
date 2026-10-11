import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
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

    type: {
      type: String,
      enum: [
        "rent_reminder",
        "payment_success",
        "payment_failed",
        "rent_overdue",
        "complaint_update",
        "announcement",
      ],
      required: true,
    },

    channel: {
      type: String,
      enum: ["whatsapp", "email", "sms", "in_app"],
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["queued", "sent", "failed"],
      default: "queued",
    },

    providerMessageId: {
      type: String,
      default: null,
    },

    sentAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Notification = mongoose.model(
  "Notification",
  notificationSchema
);

export default Notification;