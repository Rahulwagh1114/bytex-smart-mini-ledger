import { Router } from "express";
import {
  getCategoryBreakdown,
  getSummary,
  getTrends,
} from "../controllers/dashboardController.js";
import { validate } from "../middleware/validate.js";
import { monthQuerySchema } from "../validators/schemas.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get(
  "/summary",
  validate(monthQuerySchema, "query"),
  asyncHandler(getSummary)
);
router.get(
  "/categories",
  validate(monthQuerySchema, "query"),
  asyncHandler(getCategoryBreakdown)
);
router.get("/trends", asyncHandler(getTrends));

export default router;
