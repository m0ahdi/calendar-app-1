"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"

interface Code {
  id: number
  code: string
  maxVideos: number
  durationDays: number
  isUsed: boolean
  createdAt: string
  user: { id: number; name: string; email: string } | null
}

export default function AdminCodesPage() {
  const router = useRouter()
  const [codes, setCodes] = useState<Code[]>([])
  const [loading, setLoading] = useState(true)
  const [count, setCount] = useState(5)
  const [maxVideos, setMaxVideos] = useState(25)
  const [durationDays, setDurationDays] = useState(40)
  const [newCodes, setNewCodes] = useState<Code[]>([])
  const [copiedId, setCopiedId] = useState<number | null>(null)

  useEffect(() => {
    async function load() {
      const meRes = await fetch("/api/auth/me")
      const meData = await meRes.json()
      if (!meData.user || meData.user.role !== "admin") {
        router.push("/login")
        return
      }
      const res = await fetch("/api/admin/codes")
      const data = await res.json()
      setCodes(data.codes || [])
      setLoading(false)
    }
    load()
  }, [router])

  async function generateCodes() {
    const res = await fetch("/api/admin/codes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count, maxVideos, durationDays }),
    })
    const data = await res.json()
    setNewCodes(data.codes || [])
    setCodes((prev) => [...(data.codes || []), ...prev])
  }

  async function copyCode(code: string, id: number) {
    await navigator.clipboard.writeText(code)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-50" dir="rtl">
      <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-600 to-amber-700 flex items-center justify-center shadow-lg">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-indigo-950">إدارة الأكواد</h1>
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

        {/* Generate Codes */}
        <div className="animate-fade-in stagger-1">
          <Card className="border-indigo-100 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                توليد أكواد جديدة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label className="text-indigo-950 font-medium">عدد الأكواد</Label>
                  <Input type="number" value={count} onChange={(e) => setCount(parseInt(e.target.value) || 1)} min={1} max={50}
                    className="h-11 border-indigo-200 focus:border-indigo-500 focus:ring-indigo-500/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-indigo-950 font-medium">عدد الفيديوهات</Label>
                  <Input type="number" value={maxVideos} onChange={(e) => setMaxVideos(parseInt(e.target.value) || 1)} min={1} max={100}
                    className="h-11 border-indigo-200 focus:border-indigo-500 focus:ring-indigo-500/20" />
                </div>
                <div className="space-y-2">
                  <Label className="text-indigo-950 font-medium">عدد الأيام</Label>
                  <Input type="number" value={durationDays} onChange={(e) => setDurationDays(parseInt(e.target.value) || 1)} min={1} max={365}
                    className="h-11 border-indigo-200 focus:border-indigo-500 focus:ring-indigo-500/20" />
                </div>
                <div className="flex items-end">
                  <Button onClick={generateCodes} className="w-full h-11 bg-gradient-to-l from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 shadow-lg shadow-amber-600/25">
                    توليد
                  </Button>
                </div>
              </div>

              {/* Newly generated codes */}
              {newCodes.length > 0 && (
                <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl animate-scale-in">
                  <p className="text-sm font-medium text-emerald-800 mb-3">
                    تم إنشاء {newCodes.length} كود جديد:
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {newCodes.map((c) => (
                      <div key={c.id} className="group relative">
                        <Badge variant="outline" className="text-base font-mono tracking-wider px-4 py-2 bg-white border-emerald-300 cursor-pointer hover:border-emerald-500 transition-colors"
                          onClick={() => copyCode(c.code, c.id)}>
                          {c.code}
                        </Badge>
                        {copiedId === c.id && (
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded-md whitespace-nowrap">
                            تم النسخ!
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-emerald-600/70 mt-2">اضغط على الكود لنسخه</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* All Codes Table */}
        <div className="animate-fade-in stagger-2">
          <Card className="border-indigo-100 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h7" />
                </svg>
                جميع الأكواد ({codes.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-indigo-100">
                      <th className="text-right p-3 text-indigo-600 font-semibold">الكود</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">عدد الفيديوهات</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">عدد الأيام</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">الحالة</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">المستخدم</th>
                      <th className="text-right p-3 text-indigo-600 font-semibold">تاريخ الإنشاء</th>
                    </tr>
                  </thead>
                  <tbody>
                    {codes.length === 0 && (
                      <tr><td colSpan={6} className="text-center p-8 text-gray-400">لا توجد أكواد</td></tr>
                    )}
                    {codes.map((c, idx) => (
                      <tr key={c.id} className={`border-b border-gray-50 hover:bg-indigo-50/50 transition-colors ${idx % 2 === 0 ? "bg-white" : "bg-gray-50/30"}`}>
                        <td className="p-3">
                          <code className="font-mono bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md text-xs">{c.code}</code>
                        </td>
                        <td className="p-3 text-gray-600">{c.maxVideos}</td>
                        <td className="p-3 text-gray-600">{c.durationDays}</td>
                        <td className="p-3">
                          <Badge variant={c.isUsed ? "secondary" : "default"} className={c.isUsed ? "" : "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"}>
                            {c.isUsed ? "مستخدم" : "متاح"}
                          </Badge>
                        </td>
                        <td className="p-3 text-gray-600">{c.user ? c.user.name : "-"}</td>
                        <td className="p-3 text-gray-600">{new Date(c.createdAt).toLocaleDateString("ar-SA")}</td>
                      </tr>
                    ))}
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
