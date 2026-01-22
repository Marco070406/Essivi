"use client"

import type React from "react"
import { AgentBottomNav } from "@/components/agent/agent-bottom-nav"

export function AgentTourLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-screen bg-background">
      <div className="flex-1 overflow-auto pb-24 md:pb-4">{children}</div>
      {/* Navigation au-dessus du contenu sur mobile */}
      <AgentBottomNav />
    </div>
  )
}
