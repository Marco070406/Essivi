"use client"

import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet"
import "leaflet/dist/leaflet.css"
import L from "leaflet"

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

const clientIcon = L.icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

interface DeliveryMapClientProps {
    agentLat?: number
    agentLon?: number
    clientLat?: number
    clientLon?: number
    clientName: string
}

export default function DeliveryMapClient({ agentLat, agentLon, clientLat, clientLon, clientName }: DeliveryMapClientProps) {
    // Center on agent or client or default
    const centerLat = agentLat || clientLat || 6.1375
    const centerLon = agentLon || clientLon || 1.2125
    const position: [number, number] = [centerLat, centerLon]

    // If both exist, we can draw a line (mock route)
    const route = (agentLat && agentLon && clientLat && clientLon)
        ? [[agentLat, agentLon], [clientLat, clientLon]] as [number, number][]
        : []

    return (
        <div className="h-[400px] w-full rounded-md overflow-hidden z-0 border">
            <MapContainer center={position} zoom={13} style={{ height: "100%", width: "100%" }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Agent Position (Delivery Location) */}
                {(agentLat && agentLon) && (
                    <Marker position={[agentLat, agentLon]} icon={icon}>
                        <Popup>Lieu de livraison (Agent)</Popup>
                    </Marker>
                )}

                {/* Client Position */}
                {(clientLat && clientLon) && (
                    <Marker position={[clientLat, clientLon]} icon={clientIcon}>
                        <Popup>Client: {clientName}</Popup>
                    </Marker>
                )}

                {/* Line */}
                {route.length > 0 && <Polyline positions={route} color="red" dashArray="5, 10" />}
            </MapContainer>
        </div>
    )
}
