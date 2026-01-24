"use client"

import { useEffect, useState } from "react"
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet"
import "leaflet/dist/leaflet.css"
import L from "leaflet"
import { Badge } from "@/components/ui/badge"

// Fix for default marker icon in Next.js
const icon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
})

interface Agent {
    id: number
    name: string
    // Using dummy coordinates if not in API yet, or expecting them extended
    latitude?: number
    longitude?: number
    role: string
    status: string
    tricycle_id?: string
}

interface LiveMapClientProps {
    agents: Agent[]
}

export default function LiveMapClient({ agents }: LiveMapClientProps) {
    // Lome coordinates as center
    const center: [number, number] = [6.1375, 1.2125]

    // Filter agents with real coordinates only (no mock data)
    const agentsWithLocation = agents.filter(agent =>
        agent.latitude &&
        agent.longitude &&
        agent.latitude !== 0 &&
        agent.longitude !== 0
    )

    return (
        <div className="h-[400px] w-full rounded-md overflow-hidden z-0">
            <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {agentsWithLocation.map((agent) => {
                    return (
                        <Marker
                            key={`agent-${agent.id}`}
                            position={[agent.latitude!, agent.longitude!]}
                            icon={icon}
                        >
                            <Popup>
                                <div className="text-sm">
                                    <div className="font-bold">{agent.name}</div>
                                    <div className="text-muted-foreground">{agent.role}</div>
                                    <div className="text-xs mt-1">Tricycle: {agent.tricycle_id || 'N/A'}</div>
                                </div>
                            </Popup>
                        </Marker>
                    )
                })}
            </MapContainer>
        </div>
    )
}
