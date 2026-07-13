import { Router } from "express";
import {
  createBudget,
  deleteBudget,
  listBudgets,
  updateBudget,
} from "../controllers/budgetController.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { validate } from "../middleware/validate.js";
import {
  budgetSchema,
  budgetUpdateSchema,
  monthQuerySchema,
} from "../validators/schemas.js";

const router = Router();

router.get("/", validate(monthQuerySchema, "query"), asyncHandler(listBudgets));
router.post("/", validate(budgetSchema), asyncHandler(createBudget));
router.patch(
  "/:id",
  validate(budgetUpdateSchema),
  asyncHandler(updateBudget)
);
router.delete("/:id", asyncHandler(deleteBudget));

export default router;
