"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import dynamic from "next/dynamic"

const OrderMapClient = dynamic(() => import("./order-map.client"), {
    ssr: false,
    loading: () => <div className="h-[400px] w-full bg-muted animate-pulse flex items-center justify-center">Chargement de la carte et du suivi...</div>
})

interface OrderMapProps {
    agentLat?: number
    agentLon?: number
    clientLat?: number
    clientLon?: number
    status: string
}

export function OrderMap(props: OrderMapProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Suivi en temps réel</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <OrderMapClient {...props} />
            </CardContent>
        </Card>
    )
}
