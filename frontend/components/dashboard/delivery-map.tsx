"use client"

import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAgents, useDeliveries } from "@/hooks/use-api"

export function DeliveryMap() {
  const { agents, listAgents } = useAgents()
  const { deliveries, listDeliveries } = useDeliveries()

  useEffect(() => {
    listAgents()
    listDeliveries()
  }, [listAgents, listDeliveries])

  const activeAgentsCount = agents.filter(a => a.status === 'active' || a.status === 'Actif').length
  const enTransitCount = deliveries.filter(d => d.status === 'in_transit' || d.status === 'En cours').length
  const completedCount = deliveries.filter(d => d.status === 'completed' || d.status === 'Livrée').length

  return (
    <Card>
      <CardHeader>
        <CardTitle>Livraisons en cours</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-muted rounded-lg h-32 flex items-center justify-center text-muted-foreground">
          Carte interactive (Intégration Leaflet)
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Agents actifs</span>
            <Badge>{activeAgentsCount}</Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">En transit</span>
            <Badge variant="secondary">{enTransitCount}</Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Complétées</span>
            <Badge variant="outline">{completedCount}</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
