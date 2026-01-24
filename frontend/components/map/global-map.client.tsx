"use client"

import { useEffect, useState, useMemo } from "react"
import { MapContainer, TileLayer, Marker, Popup, Polygon, CircleMarker, Polyline, Tooltip } from "react-leaflet"
import "leaflet/dist/leaflet.css"
import L from "leaflet"
import { useAgents, useClients, useOrders, useDeliveries } from "@/hooks/use-api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Play, Pause, RefreshCw } from "lucide-react"
import { apiClient } from "@/lib/api-client"

// Icons
const agentIcon = L.icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const clientIcon = L.icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Mock Zones (Polygons for Lome neighborhoods)
const ZONES = [
    {
        name: "Zone Portuaire",
        color: "red",
        positions: [
            [6.1250, 1.2050], [6.1300, 1.2000], [6.1350, 1.2100], [6.1300, 1.2200], [6.1200, 1.2150]
        ] as [number, number][]
    },
    {
        name: "Zone Centre",
        color: "blue",
        positions: [
            [6.1400, 1.2100], [6.1500, 1.2150], [6.1450, 1.2250], [6.1350, 1.2200]
        ] as [number, number][]
    }
]

interface GlobalMapClientProps {
    showAgents: boolean
    showClients: boolean
    showZones: boolean
    showHeatmap: boolean
    showRoutes: boolean
    simulateRoutes: boolean // Trigger simulations
}

export default function GlobalMapClient({ showAgents, showClients, showZones, showHeatmap, showRoutes, simulateRoutes }: GlobalMapClientProps) {
    const { agents, listAgents } = useAgents()
    const { clients, listClients } = useClients()
    const { orders, listOrders } = useOrders()
    const [liveAgentPositions, setLiveAgentPositions] = useState<any[]>([])
    const [heatmapData, setHeatmapData] = useState<any[]>([])

    const fetchLivePositions = async () => {
        try {
            const [positions, zoneStats] = await Promise.all([
                apiClient.getLiveGPSPositions(),
                apiClient.getZoneStats()
            ])
            setLiveAgentPositions(positions)
            setHeatmapData(zoneStats)
        } catch (error) {
            console.error("Failed to fetch live data:", error)
        }
    }

    useEffect(() => {
        listAgents()
        listClients()
        listOrders()
        fetchLivePositions()

        // Poll for live positions every 20 seconds
        const interval = setInterval(fetchLivePositions, 20000)
        return () => clearInterval(interval)
    }, [listAgents, listClients, listOrders])

    // Merge agents with live positions
    const activeAgents = useMemo(() => {
        return agents.map(agent => {
            const livePos = liveAgentPositions.find(p => p.agent_id === agent.id)
            return {
                ...agent,
                latitude: Number(livePos?.latitude || (agent as any).latitude),
                longitude: Number(livePos?.longitude || (agent as any).longitude),
                last_update: livePos?.last_update
            }
        }).filter(a => a.latitude && a.longitude)
    }, [agents, liveAgentPositions])

    // Calculate Routes (Mocking lines from Agent to nearest Orders)
    const routes = useMemo(() => {
        if (!showRoutes) return []
        const lines: { pos: [number, number][], color: string }[] = []

        activeAgents.forEach(agent => {
            const agentPos: [number, number] = [agent.latitude, agent.longitude]
            // Find assigned orders or nearest unassigned
            const assignedOrders = orders.filter(o => o.agent_id === agent.id && o.status !== 'delivered' && o.status !== 'cancelled')

            assignedOrders.forEach(order => {
                const client = clients.find(c => c.id === order.client_id)
                if (client?.latitude && client?.longitude) {
                    lines.push({
                        pos: [agentPos, [client.latitude, client.longitude]],
                        color: "blue"
                    })
                }
            })
        })
        return lines
    }, [showRoutes, activeAgents, orders, clients, liveAgentPositions])

    return (
        <div className="h-full w-full bg-slate-100 z-0">
            <MapContainer center={[6.1375, 1.2125]} zoom={13} style={{ height: "100%", width: "100%" }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Zones Layer */}
                {showZones && ZONES.map((zone, idx) => (
                    <Polygon key={idx} positions={zone.positions} pathOptions={{ color: zone.color, fillOpacity: 0.1 }}>
                        <Tooltip sticky>{zone.name}</Tooltip>
                    </Polygon>
                ))}

                {/* Heatmap Layer (Real intensity from delivery density) */}
                {showHeatmap && heatmapData.map(point => (
                    <CircleMarker
                        key={`heat-${point.id}`}
                        center={[point.lat, point.lon]}
                        radius={Math.max(10, point.intensity * 2)}
                        fillColor="#ef4444"
                        color="transparent"
                        fillOpacity={0.4}
                    >
                        <Popup>
                            <div className="text-sm">
                                <div className="font-bold">{point.name}</div>
                                <div className="text-muted-foreground">Densité: {point.intensity} livraisons</div>
                            </div>
                        </Popup>
                    </CircleMarker>
                ))}

                {/* Routes Layer */}
                {showRoutes && routes.map((route, idx) => (
                    <Polyline key={idx} positions={route.pos} color={route.color} dashArray="5, 5" />
                ))}

                {/* Clients Layer */}
                {showClients && clients.map(client => (
                    client.latitude && client.longitude && (
                        <Marker
                            key={`client-${client.id}`}
                            position={[client.latitude, client.longitude]}
                            icon={clientIcon}
                        >
                            <Popup>
                                <div className="font-bold">{client.name}</div>
                                <div className="text-xs text-muted-foreground">{client.location}</div>
                            </Popup>
                        </Marker>
                    )
                ))}

                {/* Agents Layer */}
                {showAgents && activeAgents.map(agent => {
                    const pos: [number, number] = [agent.latitude, agent.longitude]
                    return (
                        <Marker
                            key={`agent-${agent.id}`}
                            position={pos}
                            icon={agentIcon}
                        >
                            <Popup>
                                <div className="font-bold">{agent.name}</div>
                                <div className="text-xs">{agent.tricycle_id || "À pied"}</div>
                                <div className="text-xs font-mono mt-1">
                                    {Number(pos[0]).toFixed(4)}, {Number(pos[1]).toFixed(4)}
                                </div>
                            </Popup>
                        </Marker>
                    )
                })}

            </MapContainer>
        </div>
    )
}
