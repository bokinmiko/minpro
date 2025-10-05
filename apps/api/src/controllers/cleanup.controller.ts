import { Request, Response } from "express";
import { cleanupExpiredTransactions } from "../services/cleanup.service";

/**
 * POST /admin/cleanup-expired
 * Manually trigger cleanup of expired transactions
 */
export async function triggerCleanup(req: Request, res: Response) {
  try {
    // Basic admin check (in production, implement proper admin authentication)
    const adminKey = req.headers["x-admin-key"];
    if (adminKey !== process.env.ADMIN_KEY && adminKey !== "dev-admin-key") {
      return res.status(401).json({ error: "Unauthorized - Admin access required" });
    }

    console.log("🔧 Manual cleanup triggered by admin");
    const result = await cleanupExpiredTransactions();
    
    res.json({
      message: "Cleanup completed successfully",
      ...result,
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error("❌ Manual cleanup failed:", error);
    res.status(500).json({ 
      error: "Cleanup failed",
      message: error.message 
    });
  }
}

/**
 * GET /admin/expired-transactions
 * Get list of expired transactions (for monitoring)
 */
export async function getExpiredTransactions(req: Request, res: Response) {
  try {
    // Basic admin check
    const adminKey = req.headers["x-admin-key"];
    if (adminKey !== process.env.ADMIN_KEY && adminKey !== "dev-admin-key") {
      return res.status(401).json({ error: "Unauthorized - Admin access required" });
    }

    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    
    const expiredTransactions = await prisma.transaction.findMany({
      where: {
        status: 'WAITING_PAYMENT',
        createdAt: {
          lt: twoHoursAgo
        }
      },
      include: {
        event: { select: { name: true, price: true } },
        user: { select: { name: true, email: true } }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      count: expiredTransactions.length,
      transactions: expiredTransactions.map(t => ({
        id: t.id,
        eventName: t.event.name,
        customerName: t.user.name,
        email: t.user.email,
        ticketCount: t.ticketCount,
        totalAmount: t.totalAmount,
        pointsUsed: t.pointsUsed || 0,
        createdAt: t.createdAt,
        hoursOverdue: Math.round((Date.now() - t.createdAt.getTime()) / (1000 * 60 * 60 * 100)) / 100
      }))
    });

  } catch (error: any) {
    console.error("❌ Error fetching expired transactions:", error);
    res.status(500).json({ 
      error: "Failed to fetch expired transactions",
      message: error.message 
    });
  }
}
