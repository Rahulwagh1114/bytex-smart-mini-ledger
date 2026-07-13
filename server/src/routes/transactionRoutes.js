import { Router } from "express";
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from "../controllers/transactionController.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { validate } from "../middleware/validate.js";
import {
  transactionCreateSchema,
  transactionUpdateSchema,
} from "../validators/schemas.js";

const router = Router();

router.get("/", asyncHandler(listTransactions));
router.post(
  "/",
  validate(transactionCreateSchema),
  asyncHandler(createTransaction)
);
router.patch(
  "/:id",
  validate(transactionUpdateSchema),
  asyncHandler(updateTransaction)
);
router.delete("/:id", asyncHandler(deleteTransaction));

export default router;
