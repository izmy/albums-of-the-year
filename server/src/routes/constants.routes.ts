import express from "express";
import { getConstants, patchConstants } from "../controllers/constants";
import { auth } from "../middleware/auth";

const router = express.Router();

router.get("/", auth, getConstants);
router.patch("/", auth, patchConstants);

export default router;
