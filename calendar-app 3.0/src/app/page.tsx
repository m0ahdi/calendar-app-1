import { getAuth } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function Home() {
  const auth = await getAuth()

  if (auth?.role === "admin") {
    redirect("/admin")
  } else if (auth?.role === "user") {
    redirect("/dashboard")
  }

  redirect("/login")
}
