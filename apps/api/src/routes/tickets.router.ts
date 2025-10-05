import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { getUserTickets } from "../controllers/tickets.controller";

const router = Router();

// Get user's tickets
router.get('/my-tickets', authenticate, getUserTickets);

export default router;
