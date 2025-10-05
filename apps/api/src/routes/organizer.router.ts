import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { 
  getPendingTransactions, 
  approvePayment, 
  rejectPayment 
} from "../controllers/organizer.controller";

const router = Router();

// Get pending payment confirmations for organizer's events
router.get('/pending-payments', authenticate, getPendingTransactions);

// Approve payment
router.put('/payment/:transactionId/approve', authenticate, approvePayment);

// Reject payment
router.put('/payment/:transactionId/reject', authenticate, rejectPayment);

export default router;
