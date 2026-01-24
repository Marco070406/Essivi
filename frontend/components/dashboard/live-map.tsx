"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { apiClient } from "@/lib/api-client"
import { useGPS } from "@/hooks/use-api"
import { useAuth } from "@/components/auth-provider"
import dynamic from "next/dynamic"

// Dynamically import the map component with no SSR
const LiveMapClient = dynamic(() => import("./live-map.client"), {
  ssr: false,
  loading: () => <div className="h-[400px] w-full bg-muted animate-pulse flex items-center justify-center">Chargement de la carte...</div>
})

export function LiveMap() {
  const [agents, setAgents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchGPSPositions = async () => {
    try {
      const positions = await apiClient.getLiveGPSPositions()
      setAgents(positions)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching GPS positions:', error)
      setLoading(false)
    }
  }

  useEffect(() => {
    // Initial fetch
    fetchGPSPositions()

    // Auto-refresh every 10 seconds for real-time tracking
    const interval = setInterval(fetchGPSPositions, 10000)

    return () => clearInterval(interval)
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Carte Interactive des Agents</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <LiveMapClient agents={agents} />
      </CardContent>
    </Card>
  )
}
