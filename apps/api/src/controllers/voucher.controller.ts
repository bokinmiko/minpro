import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { calculateFinalPrice } from "../utils/pricing";

const prisma = new PrismaClient();

/**
 * POST /vouchers/validate
 * Validate voucher code
 */
export async function validateVoucher(req: Request, res: Response) {
  try {
    console.log("Validate voucher request body:", JSON.stringify(req.body, null, 2));
    
    const { eventId, code, totalAmount } = req.body;

    if (!eventId || !code || !totalAmount) {
      console.log("Missing required fields:", { eventId, code, totalAmount });
      return res.status(400).json({
        error: "eventId, code, and totalAmount are required",
      });
    }

    // First try to find voucher for this specific event
    let voucher = await prisma.voucher.findFirst({
      where: {
        code: code,
        eventId: eventId,
        startDate: { lte: new Date() },
        endDate: { gte: new Date() },
      },
    });

    console.log("Voucher search result (event-specific):", voucher);
    
    // If not found for this event, try to find any voucher with this code (global voucher)
    if (!voucher) {
      voucher = await prisma.voucher.findFirst({
        where: {
          code: code,
          startDate: { lte: new Date() },
          endDate: { gte: new Date() },
        },
      });
      
      console.log("Voucher search result (global):", voucher);
    }
    
    if (!voucher) {
      // Let's also check if voucher exists without date restrictions
      const voucherExists = await prisma.voucher.findFirst({
        where: {
          code: code,
        },
      });
      
      console.log("Voucher exists (no date filter):", voucherExists);
      
      return res.status(404).json({
        error: "Invalid or expired voucher code",
      });
    }

    if (voucher.currentUses >= voucher.maxUses) {
      return res.status(400).json({
        error: "Voucher usage limit exceeded",
      });
    }

    // Use safe price calculation utility
    const priceCalculation = calculateFinalPrice(
      totalAmount,
      voucher.discount,
      voucher.discountType as "PERCENTAGE" | "FIXED"
    );

    res.json({
      valid: true,
      discount: priceCalculation.discount,
      finalPrice: priceCalculation.finalPrice,
      originalPrice: priceCalculation.originalPrice,
      discountPercentage: priceCalculation.discountPercentage,
      discountType: voucher.discountType,
      message: `Voucher applied! You save ${voucher.discountType === "PERCENTAGE" ? voucher.discount + "%" : "Rp " + priceCalculation.discount.toLocaleString()}`,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}
