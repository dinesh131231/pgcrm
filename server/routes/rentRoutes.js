import express from "express";

import {
  createRent,
  getMyRents,
  getTenantRents,
  getRentById,
  updateRent,
  markRentAsPaid,
} from "../controllers/rentController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/",
  protect,
  authorize("pg_owner"),
  createRent
);

router.get("/",
  protect,
  authorize("pg_owner"),
  getMyRents
);

router.get("/tenant/:tenantId",
  protect,
  authorize("pg_owner"),
  getTenantRents
);

router.get("/:id",
  protect,
  authorize("pg_owner"),
  getRentById
);

router.put("/:id",
  protect,
  authorize("pg_owner"),
  updateRent
);

router.put("/:id/paid",
  protect,
  authorize("pg_owner"),
  markRentAsPaid
);

export default router;