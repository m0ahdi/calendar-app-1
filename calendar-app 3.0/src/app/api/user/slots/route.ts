import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

export async function GET() {
  try {
    const auth = await requireAuth()
    if (auth.role !== "user") {
      return Response.json({ error: "غير مصرح" }, { status: 403 })
    }

    const subscription = await prisma.subscription.findFirst({
      where: { userId: auth.id, isActive: true },
      orderBy: { createdAt: "desc" },
    })

    if (!subscription) {
      return Response.json({
        slots: [],
        usedSlots: 0,
        remainingSlots: 0,
        maxVideos: 0,
        hasSubscription: false,
        startDate: null,
        endDate: null,
        remainingDays: 0,
      })
    }

    const now = new Date()
    const remainingDays = Math.max(0, Math.ceil((new Date(subscription.endDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))

    const slots = await prisma.videoSlot.findMany({
      where: {
        userId: auth.id,
        date: {
          gte: subscription.startDate,
          lt: subscription.endDate,
        },
      },
      orderBy: { date: "asc" },
    })

    return Response.json({
      slots: slots.map((s) => ({
        id: s.id,
        date: s.date.toISOString().split("T")[0],
        status: s.status,
        notes: s.notes,
      })),
      usedSlots: slots.length,
      remainingSlots: subscription.maxVideos - slots.length,
      maxVideos: subscription.maxVideos,
      hasSubscription: true,
      subscriptionId: subscription.id,
      startDate: subscription.startDate.toISOString().split("T")[0],
      endDate: subscription.endDate.toISOString().split("T")[0],
      remainingDays,
    })
  } catch (error) {
    console.error(error)
    return Response.json({ error: "حدث خطأ" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth()
    if (auth.role !== "user") {
      return Response.json({ error: "غير مصرح" }, { status: 403 })
    }

    const { date, notes } = await request.json()
    if (!date) {
      return Response.json({ error: "التاريخ مطلوب" }, { status: 400 })
    }

    const slotDate = new Date(date + "T00:00:00.000Z")
    const now = new Date()
    const todayStr = now.toISOString().split("T")[0]
    const todayUTC = new Date(todayStr + "T00:00:00.000Z")

    if (slotDate < todayUTC) {
      return Response.json({ error: "لا يمكن الحجز في تاريخ ماضي" }, { status: 400 })
    }

    const subscription = await prisma.subscription.findFirst({
      where: { userId: auth.id, isActive: true },
      orderBy: { createdAt: "desc" },
    })
    if (!subscription) {
      return Response.json({ error: "لا يوجد اشتراك نشط" }, { status: 400 })
    }

    if (slotDate < subscription.startDate || slotDate >= subscription.endDate) {
      return Response.json({ error: "التاريخ خارج فترة الاشتراك" }, { status: 400 })
    }

    const existingSlot = await prisma.videoSlot.findUnique({
      where: { userId_date: { userId: auth.id, date: slotDate } },
    })
    if (existingSlot) {
      return Response.json({ error: "هذا اليوم محجوز بالفعل" }, { status: 400 })
    }

    const slotsCount = await prisma.videoSlot.count({
      where: {
        userId: auth.id,
        date: {
          gte: subscription.startDate,
          lt: subscription.endDate,
        },
      },
    })
    if (slotsCount >= subscription.maxVideos) {
      return Response.json({ error: `لقد استنفذت جميع الحجوزات (${subscription.maxVideos} فيديو)` }, { status: 400 })
    }

    const slot = await prisma.videoSlot.create({
      data: {
        userId: auth.id,
        subscriptionId: subscription.id,
        date: slotDate,
        notes,
      },
    })

    return Response.json({
      slot: {
        id: slot.id,
        date: slot.date.toISOString().split("T")[0],
        status: slot.status,
        notes: slot.notes,
      },
    })
  } catch (error) {
    console.error(error)
    return Response.json({ error: "حدث خطأ في الحجز" }, { status: 500 })
  }
}
