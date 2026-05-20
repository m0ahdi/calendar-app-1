"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const DAYS = ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"]

interface Slot {
  id: number
  date: string
  status: string
  notes: string | null
}

interface SubscriptionData {
  slots: Slot[]
  usedSlots: number
  remainingSlots: number
  maxVideos: number
  hasSubscription: boolean
  subscriptionId: number | null
  startDate: string | null
  endDate: string | null
  remainingDays: number
}

export default function DashboardPage() {
  const router = useRouter()
  const [data, setData] = useState<SubscriptionData | null>(null)
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null)
  const [error, setError] = useState("")
  const [today, setToday] = useState<Date | null>(null)

  const fetchData = useCallback(async () => {
    try {
      const [meRes, slotsRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/user/slots"),
      ])
      const meData = await meRes.json()
      if (!meData.user) {
        router.push("/login")
        return
      }
      setUser(meData.user)
      const slotsData = await slotsRes.json()
      setData(slotsData)
    } catch {
      setError("حدث خطأ في تحميل البيانات")
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    setToday(new Date())
    fetchData()
  }, [fetchData])

  const startDate = data?.startDate ? new Date(data.startDate + "T00:00:00") : null
  const endDate = data?.endDate ? new Date(data.endDate + "T00:00:00") : null
  const bookedDates = new Set(data?.slots.map((s) => s.date) || [])

  function getDatesInRange(): Date[] {
    if (!startDate || !endDate) return []
    const dates: Date[] = []
    const current = new Date(startDate)
    while (current < endDate) {
      dates.push(new Date(current))
      current.setDate(current.getDate() + 1)
    }
    return dates
  }

  function isDateAvailable(date: Date): boolean {
    const dateStr = date.toISOString().split("T")[0]
    if (today && date < today) return false
    if (bookedDates.has(dateStr)) return false
    return true
  }

  function getSlotForDate(date: Date): Slot | undefined {
    const dateStr = date.toISOString().split("T")[0]
    return data?.slots.find((s) => s.date === dateStr)
  }

  const dates = getDatesInRange()

  async function handleBook() {
    if (!selectedDate) return
    setError("")
    try {
      const res = await fetch("/api/user/slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: selectedDate }),
      })
      const result = await res.json()
      if (!res.ok) {
        setError(result.error)
        return
      }
      setDialogOpen(false)
      setSelectedDate(null)
      fetchData()
    } catch {
      setError("حدث خطأ في الحجز")
    }
  }

  async function handleCancel() {
    if (!selectedSlot) return
    try {
      const res = await fetch(`/api/user/slots/${selectedSlot.id}`, { method: "DELETE" })
      if (!res.ok) {
        const result = await res.json()
        setError(result.error)
        return
      }
      setCancelDialogOpen(false)
      setSelectedSlot(null)
      fetchData()
    } catch {
      setError("حدث خطأ في إلغاء الحجز")
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/login")
    router.refresh()
  }

  if (loading || !today) {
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

  const usagePercent = data?.maxVideos ? Math.round(((data.usedSlots) / data.maxVideos) * 100) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-50" dir="rtl">
      <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 animate-fade-in">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-indigo-950">
              مرحباً {user?.name}
            </h1>
            {data?.hasSubscription ? (
              <p className="text-indigo-600/60 mt-1">
                {data.remainingSlots} حجز متبقي من {data.maxVideos} • متبقي {data.remainingDays} يوم
              </p>
            ) : (
              <p className="text-amber-600/80 mt-1">لا يوجد اشتراك نشط</p>
            )}
          </div>
          <Button variant="outline" onClick={handleLogout} className="border-indigo-200 text-indigo-700 hover:bg-indigo-50">
            تسجيل خروج
          </Button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl animate-scale-in">
            {error}
          </div>
        )}

        {data?.hasSubscription && startDate && endDate ? (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in stagger-1">
              <div className="stat-card">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">الفيديوهات المتبقية</p>
                    <p className="text-xl font-bold text-indigo-950">{data.remainingSlots}/{data.maxVideos}</p>
                  </div>
                </div>
              </div>
              <div className="stat-card">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">الأيام المتبقية</p>
                    <p className="text-xl font-bold text-indigo-950">{data.remainingDays} يوم</p>
                  </div>
                </div>
              </div>
              <div className="stat-card">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">الفيديوهات المستخدمة</p>
                    <p className="text-xl font-bold text-indigo-950">{data.usedSlots}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="animate-fade-in stagger-2">
              <Card className="border-indigo-100 shadow-sm">
                <CardContent className="p-5">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-indigo-950">نسبة الاستخدام</span>
                    <span className="text-indigo-600/70">{usagePercent}%</span>
                  </div>
                  <div className="h-3 bg-indigo-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-l from-indigo-600 to-indigo-500 rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${usagePercent}%` }}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Subscription Info */}
            <div className="animate-fade-in stagger-3">
              <Card className="border-indigo-100 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    فترة الاشتراك: {startDate.toLocaleDateString("ar-SA")} ← {endDate.toLocaleDateString("ar-SA")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2 items-center">
                    {Array.from({ length: data.maxVideos }).map((_, i) => (
                      <span
                        key={i}
                        className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold transition-all ${
                          i < data.usedSlots
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "bg-gray-100 text-gray-300"
                        }`}
                      >
                        {i + 1}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Calendar */}
            <div className="animate-fade-in stagger-4">
              <Card className="border-indigo-100 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    التقويم
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-7 gap-1.5 text-center">
                    {DAYS.map((d) => (
                      <div key={d} className="text-xs font-bold text-indigo-600/70 py-2">{d}</div>
                    ))}
                    {dates.length > 0 && new Array(new Date(dates[0]).getDay()).fill(null).map((_, i) => (
                      <div key={`empty-${i}`} />
                    ))}
                    {dates.map((date, idx) => {
                      const slot = getSlotForDate(date)
                      const isCompleted = slot?.status === "completed"
                      const available = isDateAvailable(date)
                      const dateStr = date.toISOString().split("T")[0]
                      const isPast = date < today
                      const isToday = date.getTime() === today.getTime()

                      let cellClass = "calendar-cell "
                      if (slot) {
                        cellClass += isCompleted ? "bg-emerald-50 border-emerald-300 " : "booked "
                      } else if (isPast) {
                        cellClass += "disabled "
                      } else {
                        cellClass += "available "
                      }
                      if (isToday) cellClass += "ring-2 ring-indigo-400/50 "

                      return (
                        <button
                          key={dateStr}
                          className={cellClass}
                          style={{ animationDelay: `${idx * 15}ms` }}
                          onClick={() => {
                            if (slot) {
                              setSelectedSlot(slot)
                              setCancelDialogOpen(true)
                            } else if (available && data.remainingSlots > 0) {
                              setSelectedDate(dateStr)
                              setDialogOpen(true)
                            }
                          }}
                        >
                          <div className={`font-bold ${isToday ? "text-indigo-600" : ""}`}>
                            {date.getDate()}
                          </div>
                          {slot && (
                            <div className={`text-[10px] font-medium mt-0.5 flex items-center justify-center gap-0.5 ${isCompleted ? "text-emerald-600" : "text-indigo-600"}`}>
                              {isCompleted ? (
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              ) : null}
                              {isCompleted ? "مكتمل" : "محجوز"}
                            </div>
                          )}
                          {available && data.remainingSlots > 0 && !slot && (
                            <div className="text-[10px] text-emerald-600 font-medium mt-0.5">متاح</div>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Legend */}
            <div className="flex gap-6 text-sm animate-fade-in stagger-5">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-md bg-emerald-50 border border-emerald-300" />
                <span className="text-gray-600">مكتمل</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-md bg-primary/10 border border-primary/30" />
                <span className="text-gray-600">محجوز</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-md bg-white border border-gray-200" />
                <span className="text-gray-600">متاح</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-md bg-gray-50 border border-gray-100" />
                <span className="text-gray-600">غير متاح</span>
              </div>
            </div>
          </>
        ) : (
          <Card className="animate-fade-in shadow-sm border-indigo-100">
            <CardContent className="p-12 text-center">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-100 flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m0 0v2m0-2h2m-2 0H10m9-7V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h3m5-5a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <p className="text-gray-500 font-medium mb-2">لا يوجد اشتراك نشط</p>
              <p className="text-gray-400 text-sm">استخدم كود تفعيل للتسجيل</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Book Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">تأكيد الحجز</DialogTitle>
            <DialogDescription className="text-base">
              هل تريد حجز فيديو في تاريخ <span className="font-bold text-indigo-600" dir="ltr">{selectedDate}</span>؟
            </DialogDescription>
          </DialogHeader>
          {error && <p className="text-red-500 text-sm px-6">{error}</p>}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>إلغاء</Button>
            <Button onClick={handleBook} className="bg-gradient-to-l from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800">تأكيد الحجز</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">إلغاء الحجز</DialogTitle>
            <DialogDescription className="text-base">
              هل تريد إلغاء حجز فيديو في تاريخ <span className="font-bold text-red-600" dir="ltr">{selectedSlot?.date}</span>؟
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setCancelDialogOpen(false)}>رجوع</Button>
            <Button variant="destructive" onClick={handleCancel}>تأكيد الإلغاء</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
