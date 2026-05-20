"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface Subscription {
  id: number
  startDate: string
  endDate: string
  maxVideos: number
  isActive: boolean
  remainingDays: number
  user: { id: number; name: string; email: string }
  _slotCount?: number
}

export default function AdminDashboard() {
  const router = useRouter()
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [user, setUser] = useState<{ name: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const meRes = await fetch("/api/auth/me")
      const meData = await meRes.json()
      if (!meData.user || meData.user.role !== "admin") {
        router.push("/login")
        return
      }
      setUser(meData.user)

      const usersRes = await fetch("/api/admin/users")
      const usersData = await usersRes.json()
      const users = usersData.users || []

      const subs: Subscription[] = []
      for (const u of users) {
        for (const s of u.subscriptions) {
          const remainingDays = Math.max(0, Math.ceil(
            (new Date(s.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
          ))
          subs.push({
            id: s.id,
            startDate: s.startDate,
            endDate: s.endDate,
            maxVideos: s.maxVideos,
            isActive: s.isActive,
            remainingDays,
            user: { id: u.id, name: u.name, email: u.email },
            _slotCount: u.videoSlots.filter((vs: any) => {
              const vsDate = new Date(vs.date)
              return vsDate >= new Date(s.startDate) && vsDate < new Date(s.endDate)
            }).length,
          })
        }
      }
      subs.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
      setSubscriptions(subs)
      setLoading(false)
    }
    load()
  }, [router])

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/login")
    router.refresh()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-indigo-50" dir="rtl">
        <div className="flex flex-col items-center gap-4">
          <svg className="animate-spin h-10 w-10 text-indigo-600" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-indigo-600/70 font-medium">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  const activeCount = subscriptions.filter(s => s.isActive).length
  const totalBookings = subscriptions.reduce((sum, s) => sum + (s._slotCount || 0), 0)
  const uniqueClients = new Set(subscriptions.map(s => s.user.id)).size

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-50" dir="rtl">
      <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 animate-fade-in">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-800 flex items-center justify-center shadow-lg">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-indigo-950">لوحة التحكم</h1>
                <p className="text-indigo-600/60 mt-0.5">{user?.name}</p>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/admin/codes">
              <Button variant="outline" className="border-indigo-200 text-indigo-700 hover:bg-indigo-50">
                إدارة الأكواد
              </Button>
            </Link>
            <Link href="/admin/users">
              <Button variant="outline" className="border-indigo-200 text-indigo-700 hover:bg-indigo-50">
                العملاء
              </Button>
            </Link>
            <Button variant="outline" onClick={handleLogout} className="border-red-200 text-red-600 hover:bg-red-50">
              تسجيل خروج
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3 animate-fade-in stagger-1">
          <div className="stat-card">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">اشتراكات نشطة</p>
                <p className="text-2xl font-bold text-indigo-950">{activeCount}</p>
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">إجمالي الحجوزات</p>
                <p className="text-2xl font-bold text-indigo-950">{totalBookings}</p>
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">عدد العملاء</p>
                <p className="text-2xl font-bold text-indigo-950">{uniqueClients}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Subscriptions Table */}
        <div className="animate-fade-in stagger-2">
          <Card className="border-indigo-100 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                جميع الاشتراكات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-indigo-100">
                      <th className="text-right p-3 text-indigo-600 font-semibold">العميل</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">تاريخ البداية</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">تاريخ النهاية</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">الأيام المتبقية</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">الفيديوهات</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">الحالة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subscriptions.length === 0 && (
                      <tr><td colSpan={6} className="text-center p-8 text-gray-400">لا توجد اشتراكات</td></tr>
                    )}
                    {subscriptions.map((sub, idx) => {
                      return (
                        <tr key={sub.id} className={`border-b border-gray-50 hover:bg-indigo-50/50 transition-colors ${idx % 2 === 0 ? "bg-white" : "bg-gray-50/30"}`}>
                          <td className="p-3 font-medium text-indigo-950">{sub.user.name}</td>
                          <td className="p-3 text-gray-600">{new Date(sub.startDate).toLocaleDateString("ar-SA")}</td>
                          <td className="p-3 text-gray-600">{new Date(sub.endDate).toLocaleDateString("ar-SA")}</td>
                          <td className="p-3">
                            <Badge variant={sub.remainingDays > 0 ? "default" : "secondary"} className={sub.remainingDays > 0 ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100" : ""}>
                              {sub.remainingDays} يوم
                            </Badge>
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <div className="flex gap-0.5">
                                {Array.from({ length: sub.maxVideos }).map((_, i) => (
                                  <span key={i} className={`w-2 h-2 rounded-sm ${i < (sub._slotCount || 0) ? "bg-indigo-500" : "bg-gray-200"}`} />
                                ))}
                              </div>
                              <span className="text-xs text-gray-400">{sub._slotCount || 0}/{sub.maxVideos}</span>
                            </div>
                          </td>
                          <td className="p-3">
                            <Badge variant={sub.isActive ? "default" : "secondary"} className={sub.isActive ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100" : ""}>
                              {sub.isActive ? "نشط" : "منتهي"}
                            </Badge>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
