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
  authorize("pg_owner"),
  createRoom
);

// Get all rooms of a PG
router.get("/pg/:pgId",
  protect,
  authorize("pg_owner"),
  getRoomsByPG
);

// Get single room
router.get("/:id",
  protect,
  authorize("pg_owner"),
  getRoomById
);

// Update room
router.put("/:id",
  protect,
  authorize("pg_owner"),
  updateRoom
);

// Delete room
router.delete("/:id",
  protect,
  authorize("pg_owner"),
  deleteRoom
);

export default router;