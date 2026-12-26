import express from "express";

import {
  createBed,
  getBedsByRoom,
  getBedById,
  updateBed,
  deleteBed,
} from "../controllers/bedController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/",
  protect,
  authorize("pg_owner","super_admin"),
  createBed
);

router.get("/room/:roomId",
  protect,
  authorize("pg_owner","super_admin"),
  getBedsByRoom
);

router.get("/:id",
  protect,
  authorize("pg_owner","super_admin"),
  getBedById
);

router.put("/:id",
  protect,
  authorize("pg_owner","super_admin"),
  updateBed
);

router.delete("/:id",
  protect,
  authorize("pg_owner","super_admin"),
  deleteBed
);

export default router;