import express from "express";

import {
  createTenant,
  getMyTenants,
  getTenantById,
  updateTenant,
  moveTenantOut,
} from "../controllers/tenantController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/",
  protect,
  authorize("pg_owner","super_admin"),
  createTenant
);

router.get("/",
  protect,
  authorize("pg_owner","super_admin"),
  getMyTenants
);

router.get("/:id",
  protect,
  authorize("pg_owner","super_admin"),
  getTenantById
);

router.put("/:id",
  protect,
  authorize("pg_owner","super_admin"),
  updateTenant
);

router.put("/:id/move-out",
  protect,
  authorize("pg_owner","super_admin"),
  moveTenantOut
);

export default router;