import express from "express";

import {
  createNotification,
  getMyNotifications,
  getNotificationById,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from "../controllers/notificationController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Create notification
router.post("/",
  protect,
  authorize("pg_owner","super_admin"),
  createNotification
);

// My notifications
router.get("/",
  protect,
  getMyNotifications
);

// Mark all as read
router.put("/read-all",
  protect,
  markAllAsRead
);

// Single notification
router.get("/:id",
  protect,
  getNotificationById
);

// Mark as read
router.put("/:id/read",
  protect,
  markAsRead
);

// Delete
router.delete("/:id",
  protect,
  deleteNotification
);

export default router;