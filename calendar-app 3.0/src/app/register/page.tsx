"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", code: "" })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.id]: e.target.value })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error)
        return
      }

      router.push("/dashboard")
      router.refresh()
    } catch {
      setError("حدث خطأ في الاتصال")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl" />
      </div>

      <Card className="w-full max-w-md relative animate-fade-in shadow-2xl border-indigo-800/20 bg-white/95 backdrop-blur-sm">
        <CardHeader className="text-center space-y-2 pb-6">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 flex items-center justify-center mb-3 shadow-lg">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <CardTitle className="text-2xl font-bold text-indigo-950">إنشاء حساب جديد</CardTitle>
          <CardDescription className="text-indigo-600/70">أدخل الكود الشهري لتفعيل اشتراكك</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-indigo-950 font-medium">الاسم</Label>
              <Input id="name" value={form.name} onChange={handleChange} placeholder="الاسم الكامل" required
                className="h-11 border-indigo-200 focus:border-indigo-500 focus:ring-indigo-500/20 transition-all bg-white/80" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-indigo-950 font-medium">البريد الإلكتروني</Label>
              <Input id="email" type="email" value={form.email} onChange={handleChange} placeholder="example@mail.com" required
                className="h-11 border-indigo-200 focus:border-indigo-500 focus:ring-indigo-500/20 transition-all bg-white/80" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-indigo-950 font-medium">رقم الجوال (اختياري)</Label>
              <Input id="phone" value={form.phone} onChange={handleChange} placeholder="05xxxxxxxx"
                className="h-11 border-indigo-200 focus:border-indigo-500 focus:ring-indigo-500/20 transition-all bg-white/80" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-indigo-950 font-medium">كلمة المرور</Label>
              <Input id="password" type="password" value={form.password} onChange={handleChange} placeholder="أدخل كلمة المرور" required
                className="h-11 border-indigo-200 focus:border-indigo-500 focus:ring-indigo-500/20 transition-all bg-white/80" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="code" className="text-indigo-950 font-medium">الكود الشهري</Label>
              <Input id="code" value={form.code} onChange={handleChange} placeholder="مثلاً: UG6LMMTT" required dir="ltr"
                className="h-11 border-indigo-200 focus:border-indigo-500 focus:ring-indigo-500/20 transition-all bg-white/80 text-center font-mono tracking-widest" />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl animate-scale-in">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full h-11 text-base bg-gradient-to-l from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 shadow-lg shadow-emerald-600/25 transition-all duration-200" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  جاري إنشاء الحساب...
                </span>
              ) : "إنشاء حساب"}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-indigo-600/60">
            <span>لديك حساب بالفعل؟ </span>
            <Link href="/login" className="text-indigo-600 hover:text-indigo-800 font-medium hover:underline transition-colors">
              تسجيل الدخول
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
