import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth"

export async function GET() {
  try {
    await requireAdmin()

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
        subscriptions: {
          select: {
            id: true,
            startDate: true,
            endDate: true,
            maxVideos: true,
            isActive: true,
          },
          orderBy: { createdAt: "desc" },
        },
        videoSlots: {
          select: {
            id: true,
            date: true,
            status: true,
          },
          orderBy: { date: "asc" },
        },
        usedCode: {
          select: { code: true, maxVideos: true, durationDays: true },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return Response.json({ users })
  } catch (error) {
    console.error(error)
    return Response.json({ error: "حدث خطأ" }, { status: 500 })
  }
}
