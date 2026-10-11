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
  authorize("pg_owner"),
  createBed
);

router.get("/room/:roomId",
  protect,
  authorize("pg_owner"),
  getBedsByRoom
);

router.get("/:id",
  protect,
  authorize("pg_owner"),
  getBedById
);

router.put("/:id",
  protect,
  authorize("pg_owner"),
  updateBed
);

router.delete("/:id",
  protect,
  authorize("pg_owner"),
  deleteBed
);

export default router;