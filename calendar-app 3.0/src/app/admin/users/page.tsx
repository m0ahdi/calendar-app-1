"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface UserSlot {
  id: number
  date: string
  status: string
}

interface User {
  id: number
  name: string
  email: string
  phone: string | null
  createdAt: string
  usedCode: { code: string; maxVideos: number; durationDays: number } | null
  subscriptions: {
    id: number
    startDate: string
    endDate: string
    maxVideos: number
    isActive: boolean
  }[]
  videoSlots: UserSlot[]
}

export default function AdminUsersPage() {
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [togglingSlotId, setTogglingSlotId] = useState<number | null>(null)

  async function refreshUsers() {
    const res = await fetch("/api/admin/users")
    const data = await res.json()
    setUsers(data.users || [])
    if (selectedUser) {
      const updated = (data.users || []).find((u: User) => u.id === selectedUser.id)
      if (updated) setSelectedUser(updated)
    }
  }

  async function toggleSlotStatus(slotId: number) {
    setTogglingSlotId(slotId)
    try {
      await fetch(`/api/admin/slots/${slotId}`, { method: "PUT" })
      await refreshUsers()
    } catch {
    } finally {
      setTogglingSlotId(null)
    }
  }
  const [search, setSearch] = useState("")

  useEffect(() => {
    async function load() {
      const meRes = await fetch("/api/auth/me")
      const meData = await meRes.json()
      if (!meData.user || meData.user.role !== "admin") {
        router.push("/login")
        return
      }
      const res = await fetch("/api/admin/users")
      const data = await res.json()
      setUsers(data.users || [])
      setLoading(false)
    }
    load()
  }, [router])

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/login")
    router.refresh()
  }

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.toLowerCase().includes(search.toLowerCase())
  )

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-50" dir="rtl">
      <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-700 flex items-center justify-center shadow-lg">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-indigo-950">العملاء</h1>
              <p className="text-indigo-600/60 mt-0.5">{users.length} عميل</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push("/admin")} className="border-indigo-200 text-indigo-700 hover:bg-indigo-50">
              العودة
            </Button>
            <Button variant="outline" onClick={handleLogout} className="border-red-200 text-red-600 hover:bg-red-50">
              تسجيل خروج
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="animate-fade-in stagger-1">
          <div className="relative">
            <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <Input
              placeholder="بحث بالاسم أو الإيميل أو رقم الجوال..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-11 pr-10 border-indigo-200 focus:border-indigo-500 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="animate-fade-in stagger-2">
          <Card className="border-indigo-100 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
                جميع العملاء
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-indigo-100">
                      <th className="text-right p-3 text-indigo-600 font-semibold">#</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">الاسم</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">الإيميل</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">الجوال</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">الاشتراك الحالي</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">الحجوزات</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">تاريخ التسجيل</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length === 0 && (
                      <tr><td colSpan={7} className="text-center p-8 text-gray-400">لا يوجد عملاء</td></tr>
                    )}
                    {filteredUsers.map((u, idx) => {
                      const activeSub = u.subscriptions.find((s) => s.isActive)
                      return (
                        <tr
                          key={u.id}
                          className={`border-b border-gray-50 hover:bg-indigo-50/50 cursor-pointer transition-colors ${idx % 2 === 0 ? "bg-white" : "bg-gray-50/30"}`}
                          onClick={() => setSelectedUser(u)}
                        >
                          <td className="p-3 text-gray-400">{idx + 1}</td>
                          <td className="p-3 font-medium text-indigo-950">{u.name}</td>
                          <td className="p-3 text-gray-600">{u.email}</td>
                          <td className="p-3 text-gray-600">{u.phone || "-"}</td>
                          <td className="p-3">
                            {activeSub ? (
                              <Badge variant="default" className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                                نشط
                              </Badge>
                            ) : (
                              <Badge variant="secondary">منتهي</Badge>
                            )}
                          </td>
                          <td className="p-3">
                            <Badge variant="outline" className="border-indigo-200 text-indigo-700">
                              {u.videoSlots.length}/{activeSub?.maxVideos || "-"}
                            </Badge>
                          </td>
                          <td className="p-3 text-gray-500">{new Date(u.createdAt).toLocaleDateString("ar-SA")}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* User Detail Dialog */}
        <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                  <span className="text-indigo-700 font-bold text-lg">
                    {selectedUser?.name.charAt(0)}
                  </span>
                </div>
                {selectedUser?.name}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* User Info */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-indigo-50/50 rounded-xl">
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">الإيميل</p>
                  <p className="font-medium text-indigo-950">{selectedUser?.email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">الجوال</p>
                  <p className="font-medium text-indigo-950">{selectedUser?.phone || "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">كود التسجيل</p>
                  <code className="font-mono bg-indigo-100 text-indigo-700 px-2 py-1 rounded-md text-xs">{selectedUser?.usedCode?.code || "-"}</code>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">تاريخ التسجيل</p>
                  <p className="font-medium text-indigo-950">{selectedUser && new Date(selectedUser.createdAt).toLocaleDateString("ar-SA")}</p>
                </div>
              </div>

              {/* Subscriptions */}
              <div>
                <h3 className="font-semibold text-indigo-950 mb-3">الاشتراكات</h3>
                {selectedUser?.subscriptions.length === 0 && (
                  <p className="text-sm text-gray-400">لا يوجد اشتراكات</p>
                )}
                <div className="space-y-3">
                  {selectedUser?.subscriptions.map((sub) => {
                    const subSlots = selectedUser.videoSlots.filter((vs) => {
                      const d = new Date(vs.date)
                      return d >= new Date(sub.startDate) && d < new Date(sub.endDate)
                    })
                    return (
                      <div key={sub.id} className="border border-indigo-100 rounded-xl p-4 hover:shadow-sm transition-shadow">
                        <div className="flex justify-between items-center mb-3">
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span className="font-medium text-sm text-indigo-950">
                              {new Date(sub.startDate).toLocaleDateString("ar-SA")} ← {new Date(sub.endDate).toLocaleDateString("ar-SA")}
                            </span>
                          </div>
                          <Badge variant={sub.isActive ? "default" : "secondary"} className={sub.isActive ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100" : ""}>
                            {sub.isActive ? "نشط" : "منتهي"}
                          </Badge>
                        </div>
                        <div className="text-sm">
                          <span className="text-gray-500">الفيديوهات: <strong className="text-indigo-950">{subSlots.length}/{sub.maxVideos}</strong></span>
                          {subSlots.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {subSlots.map((slot) => {
                                const isCompleted = slot.status === "completed"
                                return (
                                  <button
                                    key={slot.id}
                                    onClick={() => toggleSlotStatus(slot.id)}
                                    disabled={togglingSlotId === slot.id}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                                      isCompleted
                                        ? "bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100"
                                        : "bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                                    } ${togglingSlotId === slot.id ? "opacity-50" : "cursor-pointer"}`}
                                  >
                                    {isCompleted ? (
                                      <svg className="w-3.5 h-3.5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                      </svg>
                                    ) : (
                                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                      </svg>
                                    )}
                                    {new Date(slot.date).toLocaleDateString("ar-SA")}
                                  </button>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
