"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import dynamic from "next/dynamic"

const DeliveryMapClient = dynamic(() => import("./delivery-map.client"), {
    ssr: false,
    loading: () => <div className="h-[400px] w-full bg-muted animate-pulse flex items-center justify-center">Chargement de la carte...</div>
})

interface DeliveryMapProps {
    agentLat?: number
    agentLon?: number
    clientLat?: number
    clientLon?: number
    clientName: string
}

export function DeliveryMap(props: DeliveryMapProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Localisation de la livraison</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <DeliveryMapClient {...props} />
            </CardContent>
        </Card>
    )
}
