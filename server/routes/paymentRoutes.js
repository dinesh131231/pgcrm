import express from "express";

import {
  createPayment,
  getMyPayments,
  getPaymentById,
  getTenantPayments,
  updatePayment,
} from "../controllers/paymentController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/",
  protect,
  authorize("pg_owner","super_admin"),
  createPayment
);

router.get("/",
  protect,
  authorize("pg_owner","super_admin"),
  getMyPayments
);

router.get("/tenant/:tenantId",
  protect,
  authorize("pg_owner","super_admin"),
  getTenantPayments
);

router.get("/:id",
  protect,
  authorize("pg_owner","super_admin"),
  getPaymentById
);

router.put("/:id",
  protect,
  authorize("pg_owner","super_admin"),
  updatePayment
);

export default router;