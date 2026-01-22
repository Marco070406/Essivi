"use client"

import type React from "react"
import { ClientBottomNav } from "@/components/client/client-bottom-nav"
import { ClientHeader } from "@/components/client/client-header"

export function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-screen bg-background">
      <ClientHeader />
      <div className="flex-1 overflow-auto pb-20">{children}</div>
      <ClientBottomNav />
    </div>
  )
}
