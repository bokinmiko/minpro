import { body, check } from "express-validator";

export const createEventValidation = [
  body("name")
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage("Event name must be between 3 and 200 characters"),
  body("description")
    .trim()
    .isLength({ min: 10 })
    .withMessage("Description must be at least 10 characters long"),
  body("price")
    .isNumeric({ no_symbols: true })
    .custom((value) => {
      const num = Number(value);
      if (isNaN(num) || num < 0) {
        throw new Error("Price must be a non-negative number");
      }
      return true;
    }),
  body("startDate")
    .isISO8601()
    .toDate()
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error("Start date must be in the future");
      }
      return true;
    }),
  body("endDate")
    .isISO8601()
    .toDate()
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.startDate)) {
        throw new Error("End date must be after start date");
      }
      return true;
    }),
  body("totalSeats")
    .isNumeric({ no_symbols: true })
    .custom((value) => {
      const num = Number(value);
      if (isNaN(num) || num < 1) {
        throw new Error("Total seats must be at least 1");
      }
      return true;
    }),
  body("location")
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage("Location must be between 3 and 200 characters"),
  body("category")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Category must be between 2 and 50 characters"),
  body("imageUrl")
    .optional()
    .custom((value) => {
      if (!value) return true; // Allow empty/undefined
      
      // Check if it's a valid URL
      try {
        new URL(value);
        return true;
      } catch {
        // If not a URL, check if it's a local file path (starts with /)
        if (typeof value === 'string' && value.startsWith('/')) {
          return true;
        }
        throw new Error("Image URL must be a valid URL or local file path");
      }
    }),
  body("vouchers")
    .optional()
    .isArray()
    .withMessage("Vouchers must be an array")
    .custom((vouchers) => {
      if (vouchers && Array.isArray(vouchers)) {
        for (const voucher of vouchers) {
          if (!voucher.code || typeof voucher.code !== 'string' || voucher.code.trim().length < 3) {
            throw new Error("Voucher code must be at least 3 characters");
          }
          if (!voucher.discount || isNaN(parseInt(voucher.discount)) || parseInt(voucher.discount) <= 0) {
            throw new Error("Voucher discount must be a positive number");
          }
          if (!voucher.discountType || !["PERCENTAGE", "FIXED"].includes(voucher.discountType)) {
            throw new Error("Voucher discount type must be PERCENTAGE or FIXED");
          }
          // Validate discount limits
          if (voucher.discountType === "PERCENTAGE" && parseInt(voucher.discount) > 100) {
            throw new Error("Percentage discount cannot exceed 100%");
          }
          if (!voucher.maxUses || isNaN(parseInt(voucher.maxUses)) || parseInt(voucher.maxUses) <= 0) {
            throw new Error("Voucher max uses must be a positive number");
          }
          if (!voucher.startDate || isNaN(Date.parse(voucher.startDate))) {
            throw new Error("Voucher start date must be a valid date");
          }
          if (!voucher.endDate || isNaN(Date.parse(voucher.endDate))) {
            throw new Error("Voucher end date must be a valid date");
          }
          if (new Date(voucher.endDate) <= new Date(voucher.startDate)) {
            throw new Error("Voucher end date must be after start date");
          }
          // Note: Voucher dates can be in the past, present, or future for flexibility
        }
      }
      return true;
    }),
];

export const updateEventValidation = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage("Event name must be between 3 and 200 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ min: 10 })
    .withMessage("Description must be at least 10 characters long"),
  body("price")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Price must be a non-negative integer"),
  body("startDate")
    .optional()
    .isISO8601()
    .toDate()
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error("Start date must be in the future");
      }
      return true;
    }),
  body("endDate").optional().isISO8601().toDate(),
  body("totalSeats")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Total seats must be at least 1"),
  body("location")
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage("Location must be between 3 and 200 characters"),
  body("category")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Category must be between 2 and 50 characters"),
  body("imageUrl")
    .optional()
    .isURL()
    .withMessage("Image URL must be a valid URL"),
];
