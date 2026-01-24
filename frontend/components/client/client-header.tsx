"use client"

import { Droplet } from "lucide-react"
import { NotificationCenter } from "@/components/notifications/notification-center"

export function ClientHeader() {
  return (
    <div className="bg-primary text-primary-foreground p-4 sticky top-0 z-10 shadow-md">
      <div className="flex items-center justify-between max-w-2xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-foreground rounded-lg flex items-center justify-center shadow-sm">
            <Droplet className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="font-bold text-base md:text-lg">ESSIVI</h1>
            <p className="text-xs opacity-90">Distribution d'Eau</p>
          </div>
        </div>
        <NotificationCenter />
      </div>
    </div>
  )
}
