"use client"

import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet"
import "leaflet/dist/leaflet.css"

import { useState, useEffect } from "react"
import { apiClient } from "@/lib/api-client"

export default function ZoneHeatmapClient() {
    const [heatmapPoints, setHeatmapPoints] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const result = await apiClient.getZoneStats()
                setHeatmapPoints(result)
            } catch (error) {
                console.error("Failed to fetch zone stats:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    if (loading) {
        return <div className="h-[400px] flex items-center justify-center">Chargement des zones...</div>
    }
    return (
        <div className="h-[400px] w-full rounded-md overflow-hidden z-0 border">
            <MapContainer center={[6.1375, 1.2125]} zoom={13} style={{ height: "100%", width: "100%" }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {heatmapPoints.map(point => (
                    <CircleMarker
                        key={point.id}
                        center={[point.lat, point.lon]}
                        radius={point.intensity / 2}
                        fillColor="red"
                        color="red"
                        weight={1}
                        opacity={0.4}
                        fillOpacity={0.4}
                    >
                        <Popup>
                            <strong>{point.name}</strong><br />
                            Densité: {point.intensity} livraisons/semaine
                        </Popup>
                    </CircleMarker>
                ))}
            </MapContainer>
        </div>
    )
}
