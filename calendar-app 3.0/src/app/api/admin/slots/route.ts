import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    await requireAdmin()

    const { searchParams } = request.nextUrl
    const month = parseInt(searchParams.get("month") || "0")
    const year = parseInt(searchParams.get("year") || "0")
    const subscriptionId = parseInt(searchParams.get("subscriptionId") || "0")
    const userId = parseInt(searchParams.get("userId") || "0")

    let whereClause: any = {}

    if (subscriptionId) {
      whereClause.subscriptionId = subscriptionId
    } else if (userId) {
      whereClause.userId = userId
    } else if (month && year) {
      whereClause.date = {
        gte: new Date(year, month - 1, 1),
        lt: new Date(year, month, 1),
      }
    }

    const slots = await prisma.videoSlot.findMany({
      where: whereClause,
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        subscription: {
          select: { id: true, startDate: true, endDate: true, maxVideos: true },
        },
      },
      orderBy: [{ date: "asc" }, { userId: "asc" }],
    })

    return Response.json({ slots })
  } catch (error) {
    console.error(error)
    return Response.json({ error: "حدث خطأ" }, { status: 500 })
  }
}
