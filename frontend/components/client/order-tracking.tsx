"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Truck, Clock, User } from "lucide-react"
import { Progress } from "@/components/ui/progress"

import { useEffect, useMemo, useState } from "react"
import { useOrders, useGPS } from "@/hooks/use-api"
import { Loader2 } from "lucide-react"
import { ClientMap } from "./client-map"

export function OrderTracking() {
  const { orders, listMyOrders, loading } = useOrders()
  const { listActiveAgents } = useGPS()
  const [activeAgents, setActiveAgents] = useState<any[]>([])

  useEffect(() => {
    listMyOrders()
  }, [listMyOrders])

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const data = await listActiveAgents()
        setActiveAgents(data)
      } catch (e) { }
    }
    fetchAgents()
    const interval = setInterval(fetchAgents, 15000)
    return () => clearInterval(interval)
  }, [listActiveAgents])

  const activeOrder = useMemo(() => {
    // Find first non-delivered, non-cancelled order
    return orders.find(o => o.status !== 'delivered' && o.status !== 'cancelled')
  }, [orders])

  if (loading && orders.length === 0) {
    return (
      <Card>
        <CardContent className="flex justify-center items-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-secondary" />
        </CardContent>
      </Card>
    )
  }

  if (!activeOrder) {
    return null // Or a "No active order" placeholder
  }

  const getStatusConfig = (status: string) => {
    const steps = [
      { id: 'pending', label: "Acceptée", weight: 25 },
      { id: 'assigned', label: "Assignée", weight: 50 },
      { id: 'in_transit', label: "En route", weight: 75 },
      { id: 'delivered', label: "Livrée", weight: 100 },
    ]

    const currentIndex = steps.findIndex(s => s.id === status)
    const progress = currentIndex !== -1 ? steps[currentIndex].weight : 0

    return {
      steps: steps.map((s, i) => ({
        step: s.label,
        completed: i < currentIndex || status === 'delivered',
        current: i === currentIndex && status !== 'delivered'
      })),
      progress,
      label: status === 'pending' ? 'En attente' : status === 'assigned' ? 'Préparation' : status === 'in_transit' ? 'En livraison' : 'Livrée'
    }
  }

  const config = getStatusConfig(activeOrder.status)

  const assignedAgentLocation = useMemo(() => {
    if (!activeOrder?.agent_id || !activeAgents.length) return null
    return activeAgents.find(a => a.agent_id === activeOrder.agent_id)
  }, [activeOrder, activeAgents])

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Truck className="w-5 h-5 text-secondary" />
              Suivi commande
            </CardTitle>
            <Badge className="bg-secondary text-secondary-foreground text-xs">{config.label}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-mono font-semibold text-primary">CMD-{activeOrder.id}</span>
              <span className="text-sm text-muted-foreground">{config.progress}%</span>
            </div>
            <div className="text-xs text-muted-foreground line-clamp-1">
              {typeof activeOrder.items === 'string'
                ? activeOrder.items
                : (activeOrder.items as any).map?.((i: any) => `${i.quantity}x ${i.name}`).join(', ')
              }
            </div>
            <Progress value={config.progress} className="h-2" />
          </div>

          <div className="space-y-3">
            {config.steps.map((status, idx) => (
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

          <div className="space-y-2 pt-3 border-t">
            {activeOrder.status === 'in_transit' && (
              <div className="flex items-center gap-2 text-sm italic text-secondary animate-pulse">
                <Clock className="w-4 h-4" />
                <span>L'agent arrive bientôt...</span>
              </div>
            )}
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest text-center mt-2 opacity-60">
              Vérifié par ESSIVI Secure Logistics
            </p>
          </div>
        </CardContent>
      </Card>

      {activeOrder.status === 'in_transit' && assignedAgentLocation && (
        <ClientMap
          latitude={assignedAgentLocation.latitude}
          longitude={assignedAgentLocation.longitude}
          name={`Agent: ${assignedAgentLocation.name}`}
        />
      )}
    </div>
  )
}
