import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyPassword, signToken, setAuthCookie } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { email, password, isAdmin } = await request.json()

    if (!email || !password) {
      return Response.json({ error: "البريد الإلكتروني وكلمة المرور مطلوبان" }, { status: 400 })
    }

    if (isAdmin) {
      const admin = await prisma.admin.findUnique({ where: { email } })
      if (!admin || !(await verifyPassword(password, admin.password))) {
        return Response.json({ error: "بيانات الدخول غير صحيحة" }, { status: 401 })
      }
      const token = signToken({ id: admin.id, role: "admin" })
      await setAuthCookie(token)
      return Response.json({ user: { id: admin.id, name: admin.name, email: admin.email, role: "admin" } })
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user || !(await verifyPassword(password, user.password))) {
      return Response.json({ error: "بيانات الدخول غير صحيحة" }, { status: 401 })
    }

    const token = signToken({ id: user.id, role: "user" })
    await setAuthCookie(token)

    const currentSubscription = await prisma.subscription.findFirst({
      where: { userId: user.id, isActive: true },
      orderBy: { createdAt: "desc" },
    })

    return Response.json({
      user: { id: user.id, name: user.name, email: user.email, role: "user" },
      subscription: currentSubscription
        ? {
            id: currentSubscription.id,
            startDate: currentSubscription.startDate.toISOString(),
            endDate: currentSubscription.endDate.toISOString(),
            maxVideos: currentSubscription.maxVideos,
          }
        : null,
    })
  } catch (error) {
    console.error(error)
    return Response.json({ error: "حدث خطأ في تسجيل الدخول" }, { status: 500 })
  }
}
