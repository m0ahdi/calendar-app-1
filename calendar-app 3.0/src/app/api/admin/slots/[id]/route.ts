import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth"

export async function PUT(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin()

    const { id } = await params
    const slot = await prisma.videoSlot.findUnique({
      where: { id: parseInt(id) },
    })

    if (!slot) {
      return Response.json({ error: "الحجز غير موجود" }, { status: 404 })
    }

    const newStatus = slot.status === "completed" ? "pending" : "completed"
    const updated = await prisma.videoSlot.update({
      where: { id: slot.id },
      data: { status: newStatus },
    })

    return Response.json({
      slot: {
        id: updated.id,
        date: updated.date.toISOString().split("T")[0],
        status: updated.status,
        notes: updated.notes,
      },
    })
  } catch (error) {
    console.error(error)
    return Response.json({ error: "حدث خطأ" }, { status: 500 })
  }
}
