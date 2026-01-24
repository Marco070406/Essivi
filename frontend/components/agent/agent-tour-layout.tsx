"use client"

import { useState } from "react"
import type React from "react"
import { AgentBottomNav } from "@/components/agent/agent-bottom-nav"
import { HeadlessGPSTracker } from "@/components/agent/headless-gps-tracker"
import { Button } from "@/components/ui/button"
import { Menu, LogOut } from "lucide-react"
import { NotificationCenter } from "@/components/notifications/notification-center"
import { useAuth } from "@/components/auth-provider"

interface AgentTourLayoutProps {
  children: React.ReactNode
}

export function AgentTourLayout({ children }: AgentTourLayoutProps) {
  const { logout } = useAuth()
  return (
    <div className="flex flex-col h-screen bg-background">
      <HeadlessGPSTracker />
      {/* Header with logout button */}
      <div className="flex items-center justify-end p-4 bg-white shadow-sm"> {/* Added a simple header div */}
        <div className="flex items-center gap-4">
          <NotificationCenter />
          <Button variant="ghost" onClick={logout} className="gap-2">
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Déconnexion</span>
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-auto pb-24 md:pb-4">{children}</div>
      {/* Navigation au-dessus du contenu sur mobile */}
      <AgentBottomNav />
    </div>
  )
}
