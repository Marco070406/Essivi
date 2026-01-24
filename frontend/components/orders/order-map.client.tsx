"use client"

import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet"
import "leaflet/dist/leaflet.css"
import L from "leaflet"
import { useEffect, useState } from "react"

// Fix for default marker icon
const icon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
})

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

interface OrderMapClientProps {
    agentLat?: number
    agentLon?: number
    clientLat?: number
    clientLon?: number
    status: string
}

export default function OrderMapClient({ agentLat, agentLon, clientLat, clientLon, status }: OrderMapClientProps) {
    // Center on agent or client or default
    const centerLat = agentLat || clientLat || 6.1375
    const centerLon = agentLon || clientLon || 1.2125
    const position: [number, number] = [centerLat, centerLon]

    // Mock live movement for demo if status is 'in_transit'
    const [currentAgentPos, setCurrentAgentPos] = useState<[number, number] | null>(
        agentLat && agentLon ? [agentLat, agentLon] : null
    )

    useEffect(() => {
        if (status === 'in_transit' && agentLat && agentLon && clientLat && clientLon) {
            // Simulate movement towards client
            const interval = setInterval(() => {
                setCurrentAgentPos(prev => {
                    if (!prev) return [agentLat, agentLon]
                    const [lat, lon] = prev
                    // Move 5% towards client
                    const newLat = lat + (clientLat - lat) * 0.05
                    const newLon = lon + (clientLon - lon) * 0.05
                    return [newLat, newLon]
                })
            }, 3000)
            return () => clearInterval(interval)
        }
    }, [status, agentLat, agentLon, clientLat, clientLon])

    const route = (currentAgentPos && clientLat && clientLon)
        ? [currentAgentPos, [clientLat, clientLon]] as [number, number][]
        : []

    return (
        <div className="h-[400px] w-full rounded-md overflow-hidden z-0 border">
            <MapContainer center={position} zoom={13} style={{ height: "100%", width: "100%" }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Agent Position */}
                {currentAgentPos && (
                    <Marker position={currentAgentPos} icon={agentIcon}>
                        <Popup>Livreur (En mouvement)</Popup>
                    </Marker>
                )}

                {/* Client Position */}
                {(clientLat && clientLon) && (
                    <Marker position={[clientLat, clientLon]} icon={clientIcon}>
                        <Popup>Client</Popup>
                    </Marker>
                )}

                {/* Line */}
                {route.length > 0 && <Polyline positions={route} color="blue" dashArray="5, 10" />}
            </MapContainer>
        </div>
    )
}
