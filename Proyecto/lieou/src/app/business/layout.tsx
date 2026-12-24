import type React from "react"
import { BusinessNav } from "./-components/BusinessNav"

export default function BusinessLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen flex-col bg-gray-50">
      <main className="flex-1 overflow-auto">{children}</main>

      <BusinessNav />
    </div>
  )
}

