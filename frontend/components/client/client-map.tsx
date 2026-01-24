"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import dynamic from "next/dynamic"

const ClientMapClient = dynamic(() => import("./client-map.client"), {
    ssr: false,
    loading: () => <div className="h-[400px] w-full bg-muted animate-pulse flex items-center justify-center">Chargement de la carte...</div>
})

interface ClientMapProps {
    latitude?: number
    longitude?: number
    name: string
}

export function ClientMap({ latitude, longitude, name }: ClientMapProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Localisation</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <ClientMapClient latitude={latitude} longitude={longitude} name={name} />
            </CardContent>
        </Card>
    )
}
