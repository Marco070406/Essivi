"use client"

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet"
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

interface ClientMapClientProps {
    latitude?: number
    longitude?: number
    name: string
}

export default function ClientMapClient({ latitude, longitude, name }: ClientMapClientProps) {
    // Default to Lome if no coords
    const position: [number, number] = [latitude || 6.1375, longitude || 1.2125]

    return (
        <div className="h-[400px] w-full rounded-md overflow-hidden z-0 border">
            <MapContainer center={position} zoom={15} style={{ height: "100%", width: "100%" }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {(latitude && longitude) && (
                    <Marker position={position} icon={icon}>
                        <Popup>{name}</Popup>
                    </Marker>
                )}
            </MapContainer>
        </div>
    )
}
