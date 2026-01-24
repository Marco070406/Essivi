"use client"

import type React from "react"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { TopBar } from "@/components/dashboard/top-bar"

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="flex h-screen bg-background relative">
      <div className="absolute bottom-0 right-0 w-96 h-96 opacity-10 pointer-events-none z-0 overflow-hidden">
        <img src="/logo-essivi.png" alt="" className="w-full h-full object-contain" />
      </div>

      <Sidebar open={sidebarOpen} />
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
