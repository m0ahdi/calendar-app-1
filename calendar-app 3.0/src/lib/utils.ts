import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let code = ""
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

export function getSubscriptionEndDate(startDate: Date, durationDays: number): Date {
  const end = new Date(startDate)
  end.setDate(end.getDate() + durationDays)
  return end
}

export function getDatesBetween(start: Date, end: Date): Date[] {
  const dates: Date[] = []
  const current = new Date(start)
  while (current < end) {
    dates.push(new Date(current))
    current.setDate(current.getDate() + 1)
  }
  return dates
}
