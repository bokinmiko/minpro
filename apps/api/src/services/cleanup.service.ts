import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Cleanup expired transactions that haven't been paid within 2 hours
 */
export async function cleanupExpiredTransactions() {
  console.log('🔄 Starting cleanup of expired transactions...');
  
  try {
    // Find transactions that are expired (older than 2 hours and still WAITING_PAYMENT)
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000); // 2 hours ago
    
    const expiredTransactions = await prisma.transaction.findMany({
      where: {
        status: 'WAITING_PAYMENT',
        createdAt: {
          lt: twoHoursAgo
        }
      },
      include: {
        event: true,
        user: true
      }
    });

    console.log(`📋 Cleanup scan: ${expiredTransactions.length} expired transactions found`);

    if (expiredTransactions.length === 0) {
      console.log('✅ Cleanup complete: No expired transactions');
      return { processed: 0, restored: 0 };
    }

    let processedCount = 0;
    let restoredSeats = 0;

    // Process each expired transaction
    for (const transaction of expiredTransactions) {
      try {
        // Update transaction status to EXPIRED
        await prisma.transaction.update({
          where: { id: transaction.id },
          data: { 
            status: 'EXPIRED',
            expiresAt: new Date() // Set actual expiration time
          }
        });

        // Restore available seats to the event
        await prisma.event.update({
          where: { id: transaction.eventId },
          data: {
            availableSeats: {
              increment: transaction.ticketCount
            }
          }
        });

        // Restore user points if any were used
        if (transaction.pointsUsed && transaction.pointsUsed > 0) {
          await prisma.user.update({
            where: { id: transaction.userId },
            data: {
              pointsBalance: {
                increment: transaction.pointsUsed
              }
            }
          });

          // Log the points restoration
          await prisma.pointsHistory.create({
            data: {
              userId: transaction.userId,
              points: transaction.pointsUsed,
              type: 'EARNED',
              description: `Points restored from expired transaction #${transaction.id}`
            }
          });
        }

        processedCount++;
        restoredSeats += transaction.ticketCount;

      } catch (error) {
        console.error(`❌ Error processing expired transaction ${transaction.id}:`, error);
      }
    }

    console.log(`🎯 Cleanup results: ${processedCount} transactions expired, ${restoredSeats} seats restored`);
    
    return {
      processed: processedCount,
      restored: restoredSeats,
      transactions: expiredTransactions.map(t => ({
        id: t.id,
        eventName: t.event.name,
        customerName: t.user.name,
        ticketCount: t.ticketCount,
        pointsUsed: t.pointsUsed || 0
      }))
    };

  } catch (error) {
    console.error('❌ Error in cleanup service:', error);
    throw error;
  }
}

/**
 * Start periodic cleanup job (runs every 30 minutes)
 */
export function startCleanupJob() {
  console.log('🚀 Starting periodic cleanup job (every 30 minutes)...');
  
  // Run immediately on startup
  cleanupExpiredTransactions().catch(console.error);
  
  // Then run every 30 minutes
  setInterval(async () => {
    try {
      await cleanupExpiredTransactions();
    } catch (error) {
      console.error('❌ Scheduled cleanup failed:', error);
    }
  }, 30 * 60 * 1000); // 30 minutes
}
