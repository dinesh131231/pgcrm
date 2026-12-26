import express from "express";

import {
  createRoom,
  getRoomsByPG,
  getRoomById,
  updateRoom,
  deleteRoom,
} from "../controllers/roomController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Create room
router.post("/",
  protect,
  authorize("pg_owner","super_admin"),
  createRoom
);

// Get all rooms of a PG
router.get("/pg/:pgId",
  protect,
  authorize("pg_owner","super_admin"),
  getRoomsByPG
);

// Get single room
router.get("/:id",
  protect,
  authorize("pg_owner","super_admin"),
  getRoomById
);

// Update room
router.put("/:id",
  protect,
  authorize("pg_owner","super_admin"),
  updateRoom
);

// Delete room
router.delete("/:id",
  protect,
  authorize("pg_owner","super_admin"),
  deleteRoom
);

export default router;