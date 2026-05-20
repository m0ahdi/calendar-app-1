import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "نظام حجوزات الإنتاج",
  description: "نظام حجز مواعيد إنتاج الفيديوهات",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full antialiased" style={{ fontFamily: "'Noto Sans Arabic', sans-serif" }}>
        {children}
      </body>
    </html>
  )
}
