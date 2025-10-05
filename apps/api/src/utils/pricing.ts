/**
 * Utility functions for safe price calculations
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
  // Validate inputs - ensure no negative values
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
 * Validate voucher discount limits
 */
export function validateVoucherDiscount(
  discount: number,
  discountType: "PERCENTAGE" | "FIXED",
  maxPrice?: number
): { isValid: boolean; error?: string } {
  if (discount <= 0) {
    return { isValid: false, error: "Discount must be positive" };
  }

  if (discountType === "PERCENTAGE") {
    if (discount > 100) {
      return { isValid: false, error: "Percentage discount cannot exceed 100%" };
    }
  } else {
    // FIXED discount
    if (maxPrice && discount > maxPrice * 2) {
      return { 
        isValid: false, 
        error: `Fixed discount seems too high (${discount.toLocaleString()}). Please verify the amount.` 
      };
    }
  }

  return { isValid: true };
}

/**
 * Format price for display
 */
export function formatPrice(price: number): string {
  return `Rp ${price.toLocaleString()}`;
}

/**
 * Calculate multiple ticket prices with voucher
 */
export function calculateMultipleTickets(
  ticketPrice: number,
  quantity: number,
  voucherDiscount?: number,
  discountType?: "PERCENTAGE" | "FIXED"
): PriceCalculationResult {
  const totalOriginalPrice = ticketPrice * quantity;

  if (!voucherDiscount || !discountType) {
    return {
      originalPrice: totalOriginalPrice,
      discount: 0,
      finalPrice: totalOriginalPrice,
      discountPercentage: 0,
    };
  }

  return calculateFinalPrice(totalOriginalPrice, voucherDiscount, discountType);
}
