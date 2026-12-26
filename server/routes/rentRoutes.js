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
  authorize("pg_owner","super_admin"),
  createRent
);

router.get("/",
  protect,
  authorize("pg_owner","super_admin"),
  getMyRents
);

router.get("/tenant/:tenantId",
  protect,
  authorize("pg_owner","super_admin"),
  getTenantRents
);

router.get("/:id",
  protect,
  authorize("pg_owner","super_admin"),
  getRentById
);

router.put("/:id",
  protect,
  authorize("pg_owner","super_admin"),
  updateRent
);

router.put("/:id/paid",
  protect,
  authorize("pg_owner","super_admin"),
  markRentAsPaid
);

export default router;