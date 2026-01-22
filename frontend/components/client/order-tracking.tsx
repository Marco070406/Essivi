"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Truck, Clock, User } from "lucide-react"
import { Progress } from "@/components/ui/progress"

export function OrderTracking() {
  const activeOrder = {
    id: "CMD-045",
    items: "30 sachets Vitale + 20 Voltic",
    status: "En cours",
    agent: "Mamadou Diallo",
    eta: "14:30",
    progress: 60,
  }

  const statuses = [
    { step: "Acceptée", completed: true, current: false },
    { step: "Assignée", completed: true, current: false },
    { step: "En route", completed: true, current: true },
    { step: "Livrée", completed: false, current: false },
  ]

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Truck className="w-5 h-5 text-secondary" />
            Suivi commande
          </CardTitle>
          <Badge className="bg-secondary text-secondary-foreground text-xs">{activeOrder.status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Numéro commande et items */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-mono font-semibold text-primary">{activeOrder.id}</span>
            <span className="text-sm text-muted-foreground">{activeOrder.progress}%</span>
          </div>
          <p className="text-xs text-muted-foreground">{activeOrder.items}</p>
          <Progress value={activeOrder.progress} className="h-2" />
        </div>

        {/* Étapes de suivi */}
        <div className="space-y-3">
          {statuses.map((status, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold
                ${status.completed ? "bg-success text-success-foreground" : status.current ? "bg-secondary text-secondary-foreground animate-pulse" : "bg-border text-border"}`}
              >
                {status.completed ? "✓" : status.current ? "●" : "○"}
              </div>
              <span
                className={`text-sm ${status.completed || status.current ? "font-semibold text-foreground" : "text-muted-foreground"}`}
              >
                {status.step}
              </span>
            </div>
          ))}
        </div>

        {/* Informations agent et ETA */}
        <div className="space-y-2 pt-3 border-t">
          <div className="flex items-center gap-2 text-sm">
            <User className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">Agent:</span>
            <span className="font-semibold">{activeOrder.agent}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">Arrivée estimée:</span>
            <span className="font-semibold text-secondary">{activeOrder.eta}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
