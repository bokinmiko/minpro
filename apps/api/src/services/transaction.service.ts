import { PrismaClient } from "@prisma/client";
import { calculateFinalPrice } from "../utils/pricing";

const prisma = new PrismaClient();

/**
 * Create a new transaction
 */
export async function createTransaction(
  userId: string,
  eventId: string,
  ticketCount: number,
  pointsUsed: number = 0,
  voucherCode?: string,
) {
  // Get event info (you may have ticket price in Event model)
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!event) throw new Error("Event not found");
  if (ticketCount <= 0) throw new Error("Invalid ticket count");
  if (event.availableSeats < ticketCount) {
    throw new Error("Not enough available seats");
  }

  let totalAmount = event.price * ticketCount;
  let discount = 0;

  // Apply voucher if provided
  if (voucherCode) {
    const voucher = await prisma.voucher.findFirst({
      where: {
        code: voucherCode,
        eventId: eventId,
        startDate: { lte: new Date() },
        endDate: { gte: new Date() },
      },
    });

    if (voucher && voucher.currentUses >= voucher.maxUses) {
      throw new Error("Voucher usage limit exceeded");
    }

    if (voucher) {
      // Use safe price calculation utility
      const priceCalculation = calculateFinalPrice(
        totalAmount,
        voucher.discount,
        voucher.discountType as "PERCENTAGE" | "FIXED"
      );
      
      discount = priceCalculation.discount;
      totalAmount = priceCalculation.finalPrice;

      // Increment voucher usage
      await prisma.voucher.update({
        where: { id: voucher.id },
        data: { currentUses: { increment: 1 } },
      });
    }
  }

  // Transaction calculation logging
  console.log("💰 Transaction calculation:", {
    eventId: event.id,
    basePrice: event.price,
    quantity: ticketCount,
    subtotal: event.price * ticketCount,
    voucherDiscount: discount,
    afterVoucher: totalAmount,
    pointsUsed,
    finalAmount: Math.max(0, totalAmount - pointsUsed)
  });

  // Apply points discount and ensure non-negative total
  totalAmount = Math.max(0, totalAmount - pointsUsed);

  // Reduce available seats
  await prisma.event.update({
    where: { id: eventId },
    data: { availableSeats: { decrement: ticketCount } },
  });

  const transaction = await prisma.transaction.create({
    data: {
      userId,
      eventId,
      ticketCount,
      pointsUsed,
      totalAmount,
      status: "WAITING_PAYMENT",
      expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours expiration
    },
    include: {
      user: { select: { id: true, name: true, email: true } },
      event: { select: { id: true, name: true, price: true } },
    },
  });

  return transaction;
}

/**
 * Get transaction by ID
 */
export async function getTransactionById(transactionId: string, userId?: string) {
  const where: any = { id: transactionId };
  if (userId) {
    where.userId = userId;
  }

  const transaction = await prisma.transaction.findUnique({
    where,
    include: {
      user: { select: { id: true, name: true, email: true } },
      event: { select: { id: true, name: true, price: true } },
    },
  });

  if (!transaction) {
    throw new Error("Transaction not found");
  }

  return transaction;
}

/**
 * Upload payment proof
 */
export async function uploadPaymentProof(
  transactionId: string,
  userId: string,
  file: any,
) {
  const transaction = await prisma.transaction.findFirst({
    where: {
      id: transactionId,
      userId: userId,
      status: "WAITING_PAYMENT",
    },
  });

  if (!transaction) {
    throw new Error("Transaction not found or already processed");
  }

  // Here you would typically upload the file to a cloud storage service
  // For now, we'll just store the filename
  const paymentProofUrl = `uploads/payment-proofs/${file.filename}`;

  const updatedTransaction = await prisma.transaction.update({
    where: { id: transactionId },
    data: {
      paymentProof: paymentProofUrl,
      status: "WAITING_CONFIRMATION",
    },
    include: {
      user: { select: { id: true, name: true, email: true } },
      event: { select: { id: true, name: true, price: true, organizerId: true } },
    },
  });

  console.log("💳 Payment proof uploaded:", {
    transactionId,
    status: "WAITING_CONFIRMATION",
    event: `${updatedTransaction.event.name} (${updatedTransaction.event.organizerId})`,
    user: `${updatedTransaction.user.name} (${updatedTransaction.user.email})`
  });

  return updatedTransaction;
}

export async function getTransactions(eventId: string) {
  return prisma.transaction.findMany({
    where: { eventId: eventId },
    include: {
      user: { select: { id: true, name: true, email: true } },
      event: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Accept a transaction
 */
export async function acceptTransaction(
  transactionId: string,
  organizerId: string,
) {
  const tx = await prisma.transaction.findUnique({
    where: { id: transactionId },
    include: { event: true },
  });

  if (!tx) throw new Error("Transaction not found");
  if (tx.event.organizerId !== organizerId) throw new Error("Unauthorized");

  return prisma.transaction.update({
    where: { id: transactionId },
    data: { status: "CONFIRMED" },
    include: {
      user: true,
      event: true,
    },
  });
}

/**
 * Reject a transaction
 */
export async function rejectTransaction(
  transactionId: string,
  organizerId: string,
) {
  const tx = await prisma.transaction.findUnique({
    where: { id: transactionId },
    include: { event: true },
  });

  if (!tx) throw new Error("Transaction not found");
  if (tx.event.organizerId !== organizerId) throw new Error("Unauthorized");

  return prisma.transaction.update({
    where: { id: transactionId },
    data: { status: "REJECTED" },
    include: {
      user: true,
      event: true,
    },
  });
}

/**
 * Get payment proof URL
 */
export async function getPaymentProof(transactionId: string) {
  const tx = await prisma.transaction.findUnique({
    where: { id: transactionId },
    include: { event: true },
  });

  if (!tx) throw new Error("Transaction not found");

  return tx.paymentProof;
}
