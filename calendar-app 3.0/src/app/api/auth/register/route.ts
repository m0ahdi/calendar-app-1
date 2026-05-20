import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { hashPassword, signToken, setAuthCookie } from "@/lib/auth"
import { getSubscriptionEndDate } from "@/lib/utils"

export async function POST(request: NextRequest) {
  try {
    const { name, email, phone, password, code } = await request.json()

    if (!name || !email || !password || !code) {
      return Response.json({ error: "جميع الحقول مطلوبة" }, { status: 400 })
    }

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return Response.json({ error: "البريد الإلكتروني مستخدم بالفعل" }, { status: 400 })
    }

    const subscriptionCode = await prisma.subscriptionCode.findUnique({
      where: { code },
    })
    if (!subscriptionCode || subscriptionCode.isUsed) {
      return Response.json({ error: "الكود غير صالح أو مستخدم بالفعل" }, { status: 400 })
    }

    const hashedPassword = await hashPassword(password)
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
      },
    })

    await prisma.subscriptionCode.update({
      where: { id: subscriptionCode.id },
      data: {
        isUsed: true,
        usedByUserId: user.id,
        usedAt: new Date(),
      },
    })

    const startDate = new Date()
    const endDate = getSubscriptionEndDate(startDate, subscriptionCode.durationDays)

    const subscription = await prisma.subscription.create({
      data: {
        userId: user.id,
        startDate,
        endDate,
        maxVideos: subscriptionCode.maxVideos,
      },
    })

    const token = signToken({ id: user.id, role: "user" })
    await setAuthCookie(token)

    return Response.json({
      user: { id: user.id, name: user.name, email: user.email },
      subscription: {
        id: subscription.id,
        startDate: subscription.startDate.toISOString(),
        endDate: subscription.endDate.toISOString(),
        maxVideos: subscription.maxVideos,
        remainingDays: Math.ceil((endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
      },
    })
  } catch (error) {
    console.error(error)
    return Response.json({ error: "حدث خطأ في التسجيل" }, { status: 500 })
  }
}
