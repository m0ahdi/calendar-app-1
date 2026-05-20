import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth"
import { generateCode } from "@/lib/utils"

export async function GET() {
  try {
    await requireAdmin()

    const codes = await prisma.subscriptionCode.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    })

    return Response.json({ codes })
  } catch (error) {
    console.error(error)
    return Response.json({ error: "حدث خطأ" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin()

    const { count = 1, maxVideos = 25, durationDays = 40 } = await request.json()

    const codes = []
    for (let i = 0; i < count; i++) {
      const code = generateCode()
      const created = await prisma.subscriptionCode.create({
        data: { code, maxVideos, durationDays },
      })
      codes.push(created)
    }

    return Response.json({ codes })
  } catch (error) {
    console.error(error)
    return Response.json({ error: "حدث خطأ" }, { status: 500 })
  }
}
