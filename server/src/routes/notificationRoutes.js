import { Router } from "express";
import {
  listNotifications,
  markAllRead,
  markRead,
} from "../controllers/notificationController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/", asyncHandler(listNotifications));
router.patch("/read-all", asyncHandler(markAllRead));
router.patch("/:id/read", asyncHandler(markRead));

export default router;
