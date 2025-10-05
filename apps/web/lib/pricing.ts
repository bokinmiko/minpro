/**
 * Frontend utility functions for safe price calculations
 */

export interface PriceCalculationResult {
  originalPrice: number;
  discount: number;
  finalPrice: number;
  discountPercentage?: number;
}

/**
 * Safely calculate final price with voucher discount
 * Ensures final price is never negative
 */
export function calculateFinalPrice(
  originalPrice: number,
  voucherDiscount: number,
  discountType: "PERCENTAGE" | "FIXED"
): PriceCalculationResult {
  // Validate inputs
  if (originalPrice < 0) {
    originalPrice = 0;
  }
  
  if (voucherDiscount < 0) {
    voucherDiscount = 0;
  }

  let actualDiscount = 0;

  if (discountType === "PERCENTAGE") {
    // Ensure percentage doesn't exceed 100%
    const safePercentage = Math.min(voucherDiscount, 100);
    actualDiscount = Math.floor((originalPrice * safePercentage) / 100);
  } else {
    // FIXED discount
    actualDiscount = voucherDiscount;
  }

  // Ensure discount doesn't exceed original price
  actualDiscount = Math.min(actualDiscount, originalPrice);

  // Calculate final price (never negative)
  const finalPrice = Math.max(0, originalPrice - actualDiscount);

  // Calculate actual discount percentage applied
  const discountPercentage = originalPrice > 0 ? (actualDiscount / originalPrice) * 100 : 0;

  return {
    originalPrice,
    discount: actualDiscount,
    finalPrice,
    discountPercentage: Math.round(discountPercentage * 100) / 100, // Round to 2 decimal places
  };
}

/**
 * Format price for display in Rupiah
 */
export function formatPrice(price: number): string {
  return `Rp ${price.toLocaleString()}`;
}

/**
 * Calculate safe total price for display
 */
export function calculateSafeTotalPrice(
  unitPrice: number,
  quantity: number,
  discount: number = 0
): number {
  const subtotal = unitPrice * quantity;
  return Math.max(0, subtotal - discount);
}
