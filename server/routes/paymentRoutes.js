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
  authorize("pg_owner"),
  createPayment
);

router.get("/",
  protect,
  authorize("pg_owner"),
  getMyPayments
);

router.get("/tenant/:tenantId",
  protect,
  authorize("pg_owner"),
  getTenantPayments
);

router.get("/:id",
  protect,
  authorize("pg_owner"),
  getPaymentById
);

router.put("/:id",
  protect,
  authorize("pg_owner"),
  updatePayment
);

export default router;