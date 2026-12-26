import express from "express";

import {
    createPG,
    getMyPGs,
    getPGById,
    updatePG,
    deletePG,
} from "../controllers/pgController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/",
    protect,
    authorize("pg_owner","super_admin"),
    createPG
);

router.get("/",
    protect,
    authorize("pg_owner","super_admin"),
    getMyPGs
);

router.get("/:id",
    protect,
    authorize("pg_owner","super_admin"),
    getPGById
);

router.put("/:id",
    protect,
    authorize("pg_owner","super_admin"),
    updatePG
);

router.delete("/:id",
    protect,
    authorize("pg_owner","super_admin"),
    deletePG
);

export default router;