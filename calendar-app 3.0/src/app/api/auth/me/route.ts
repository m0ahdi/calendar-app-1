import { getAuth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const auth = await getAuth()
    if (!auth) {
      return Response.json({ user: null })
    }

    if (auth.role === "admin") {
      const admin = await prisma.admin.findUnique({ where: { id: auth.id } })
      if (!admin) return Response.json({ user: null })
      return Response.json({
        user: { id: admin.id, name: admin.name, email: admin.email, role: "admin" },
      })
    }

    const user = await prisma.user.findUnique({
      where: { id: auth.id },
      include: {
        subscriptions: {
          where: { isActive: true },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    })
    if (!user) return Response.json({ user: null })

    const sub = user.subscriptions[0]
    const remainingDays = sub
      ? Math.ceil((new Date(sub.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      : 0

    return Response.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: "user",
      },
      subscription: sub
        ? {
            id: sub.id,
            startDate: sub.startDate.toISOString(),
            endDate: sub.endDate.toISOString(),
            maxVideos: sub.maxVideos,
            remainingDays: Math.max(0, remainingDays),
          }
        : null,
    })
  } catch {
    return Response.json({ user: null })
  }
}
