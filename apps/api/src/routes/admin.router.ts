import { Router } from "express";
import * as cleanupController from "../controllers/cleanup.controller";

const router = Router();

// Admin endpoints for managing expired transactions
router.post("/cleanup-expired", cleanupController.triggerCleanup);
router.get("/expired-transactions", cleanupController.getExpiredTransactions);

export default router;
