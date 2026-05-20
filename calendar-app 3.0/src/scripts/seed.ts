import { PrismaClient } from "../generated/prisma/client"
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3"
import bcrypt from "bcryptjs"

const adapter = new PrismaBetterSqlite3({ url: "file:./dev.db" })
const prisma = new PrismaClient({ adapter })

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let code = ""
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

async function seed() {
  const adminPassword = await bcrypt.hash("admin123", 10)
  const admin = await prisma.admin.upsert({
    where: { email: "admin@calendar.app" },
    update: {},
    create: {
      email: "admin@calendar.app",
      name: "Admin",
      password: adminPassword,
    },
  })
  console.log("Admin created:", admin.email)

  for (let i = 0; i < 10; i++) {
    const code = generateCode()
    await prisma.subscriptionCode.create({
      data: { code, maxVideos: 25, durationDays: 40 },
    })
    console.log(`Code ${i + 1}: ${code} (25 videos, 40 days)`)
  }

  console.log("Seed completed!")
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
