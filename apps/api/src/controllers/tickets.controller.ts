import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Get user's tickets
export const getUserTickets = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const tickets = await prisma.ticket.findMany({
      where: {
        userId: userId
      },
      include: {
        event: {
          select: {
            name: true,
            startDate: true,
            endDate: true,
            location: true,
            description: true,
            imageUrl: true
          }
        },
        transaction: {
          select: {
            status: true,
            createdAt: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    res.json({ tickets });
  } catch (error) {
    console.error("Error fetching user tickets:", error);
    res.status(500).json({ error: "Failed to fetch tickets" });
  }
};
