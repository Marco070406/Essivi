"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export function LiveMap() {
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const response = await fetch("/api/v1/gps/map", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
        })
        const data = await response.json()
        setAgents(data)
      } catch (error) {
        console.error("Error fetching agents:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchAgents()
    const interval = setInterval(fetchAgents, 30000) // Refresh every 30s

    return () => clearInterval(interval)
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Agents en temps réel</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="bg-muted rounded-lg h-96 flex items-center justify-center mb-4 text-muted-foreground">
          Carte interactive avec localisation Leaflet/Google Maps
        </div>

        <div className="space-y-2">
          {agents.map((agent) => (
            <div key={agent.id} className="p-3 bg-muted rounded flex justify-between items-center">
              <div>
                <p className="font-medium text-sm">{agent.name}</p>
                <p className="text-xs text-muted-foreground">{agent.tricycle_id}</p>
              </div>
              <div className="text-right">
                <Badge variant="secondary">{agent.deliveries_today} livraisons</Badge>
                <p className="text-xs text-muted-foreground mt-1">{agent.speed || 0} km/h</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
