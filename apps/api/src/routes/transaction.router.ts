import { Router } from "express";
import multer from "multer";
import * as transactionController from "../controllers/transaction.controller";
import { authenticate, authorize } from "../middleware/auth";

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/payment-proofs/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix + "." + file.originalname.split(".").pop());
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

const router = Router();

router.post(
  "/",
  authenticate,
  authorize("CUSTOMER", "ORGANIZER"),
  transactionController.createTransaction,
);

// Get transaction by ID
router.get(
  "/:id",
  authenticate,
  transactionController.getTransactionById,
);

// Upload payment proof
router.post(
  "/upload-payment",
  authenticate,
  authorize("CUSTOMER", "ORGANIZER"),
  upload.single("paymentProof") as any,
  transactionController.uploadPaymentProof,
);

router.get(
  "/",
  authenticate,
  authorize("ORGANIZER"),
  transactionController.getTransactions,
);
router.put(
  "/:id/accept",
  authenticate,
  authorize("ORGANIZER"),
  transactionController.acceptTransaction,
);
router.put(
  "/:id/reject",
  authenticate,
  authorize("ORGANIZER"),
  transactionController.rejectTransaction,
);
router.get(
  "/:id/payment-proof",
  authenticate,
  authorize("ORGANIZER"),
  transactionController.getPaymentProof,
);

export default router;
