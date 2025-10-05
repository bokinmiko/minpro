import { Router } from "express";
import * as voucherController from "../controllers/voucher.controller";

const router = Router();

// Validate voucher
router.post("/validate", (req, res, next) => {
  console.log("🔥 VOUCHER ROUTE HIT - /vouchers/validate");
  console.log("🔥 Request method:", req.method);
  console.log("🔥 Request path:", req.path);
  console.log("🔥 Request body:", req.body);
  next();
}, voucherController.validateVoucher);

export default router;
