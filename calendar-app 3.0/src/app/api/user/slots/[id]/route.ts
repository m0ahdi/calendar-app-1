import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAuth()
    if (auth.role !== "user") {
      return Response.json({ error: "غير مصرح" }, { status: 403 })
    }

    const { id } = await params
    const slot = await prisma.videoSlot.findUnique({
      where: { id: parseInt(id) },
    })

    if (!slot || slot.userId !== auth.id) {
      return Response.json({ error: "الحجز غير موجود" }, { status: 404 })
    }

    const now = new Date()
    const todayStr = now.toISOString().split("T")[0]
    const todayUTC = new Date(todayStr + "T00:00:00.000Z")
    const slotDate = new Date(slot.date)
    const slotDateStr = slotDate.toISOString().split("T")[0]
    const slotDateUTC = new Date(slotDateStr + "T00:00:00.000Z")
    if (slotDateUTC < todayUTC) {
      return Response.json({ error: "لا يمكن إلغاء حجز تاريخ مضى" }, { status: 400 })
    }

    await prisma.videoSlot.delete({
      where: { id: slot.id },
    })

    return Response.json({ success: true })
  } catch (error) {
    console.error(error)
    return Response.json({ error: "حدث خطأ في إلغاء الحجز" }, { status: 500 })
  }
}
