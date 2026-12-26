import express from "express";

import {
  createComplaint,
  getMyComplaints,
  getMyPGComplaints,
  getComplaintById,
  updateComplaint,
} from "../controllers/complaintController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/",
  protect,
  authorize("tenant"),
  createComplaint
);

router.get("/my",
  protect,
  authorize("tenant"),
  getMyComplaints
);


router.get("/pg",
  protect,
  authorize("pg_owner","super_admin"),
  getMyPGComplaints
);


router.get("/:id",
  protect,
  authorize("tenant", "pg_owner"),
  getComplaintById
);


router.put("/:id",
  protect,
  authorize("pg_owner","super_admin"),
  updateComplaint
);

export default router;