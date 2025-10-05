import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Get all pending transactions for organizer's events
export const getPendingTransactions = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    console.log("🔍 Fetching pending transactions for organizer:", userId);

    // Debug: Check all transactions with WAITING_CONFIRMATION status
    const allWaitingTransactions = await prisma.transaction.findMany({
      where: {
        status: "WAITING_CONFIRMATION"
      },
      include: {
        event: {
          select: {
            id: true,
            name: true,
            price: true,
            organizerId: true
          }
        },
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    console.log("📊 All WAITING_CONFIRMATION transactions:", allWaitingTransactions.length);
    allWaitingTransactions.forEach(t => {
      console.log(`- Transaction ${t.id}: Event ${t.event.name} (Organizer: ${t.event.organizerId})`);
    });

    // Check organizer's events
    const organizerEvents = await prisma.event.findMany({
      where: { organizerId: userId },
      select: { id: true, name: true }
    });

    console.log("🎯 Organizer's events:", organizerEvents);

    const transactions = await prisma.transaction.findMany({
      where: {
        event: {
          organizerId: userId
        },
        status: "WAITING_CONFIRMATION"
      },
      include: {
        event: {
          select: {
            name: true,
            price: true
          }
        },
        user: {
          select: {
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    console.log("✅ Found matching transactions for organizer:", transactions.length);

    res.json({ transactions });
  } catch (error) {
    console.error("Error fetching pending transactions:", error);
    res.status(500).json({ error: "Failed to fetch pending transactions" });
  }
};

// Approve payment
export const approvePayment = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { transactionId } = req.params;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Verify this transaction belongs to organizer's event
    const transaction = await prisma.transaction.findFirst({
      where: {
        id: transactionId,
        event: {
          organizerId: userId
        }
      },
      include: {
        event: true
      }
    });

    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    if (transaction.status !== "WAITING_CONFIRMATION") {
      return res.status(400).json({ error: "Transaction is not pending confirmation" });
    }

    // Update transaction status to approved
    const updatedTransaction = await prisma.transaction.update({
      where: { id: transactionId },
      data: { 
        status: "CONFIRMED"
      }
    });

    // Create ticket records for the user
    const tickets = [];
    for (let i = 0; i < transaction.ticketCount; i++) {
      const ticket = await prisma.ticket.create({
        data: {
          transactionId: transaction.id,
          eventId: transaction.eventId,
          userId: transaction.userId,
          ticketCode: `TKT-${Date.now()}-${i + 1}`,
          status: "ACTIVE"
        }
      });
      tickets.push(ticket);
    }

    res.json({ 
      message: "Payment approved successfully",
      transaction: updatedTransaction,
      tickets
    });
  } catch (error) {
    console.error("Error approving payment:", error);
    res.status(500).json({ error: "Failed to approve payment" });
  }
};

// Reject payment
export const rejectPayment = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { transactionId } = req.params;
    const { reason } = req.body;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Verify this transaction belongs to organizer's event
    const transaction = await prisma.transaction.findFirst({
      where: {
        id: transactionId,
        event: {
          organizerId: userId
        }
      },
      include: {
        event: true
      }
    });

    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    if (transaction.status !== "WAITING_CONFIRMATION") {
      return res.status(400).json({ error: "Transaction is not pending confirmation" });
    }

    // Update transaction status to rejected
    const updatedTransaction = await prisma.transaction.update({
      where: { id: transactionId },
      data: { 
        status: "REJECTED"
      }
    });

    // Return the seats to available count
    await prisma.event.update({
      where: { id: transaction.eventId },
      data: {
        availableSeats: {
          increment: transaction.ticketCount
        }
      }
    });

    res.json({ 
      message: "Payment rejected successfully",
      transaction: updatedTransaction
    });
  } catch (error) {
    console.error("Error rejecting payment:", error);
    res.status(500).json({ error: "Failed to reject payment" });
  }
};
