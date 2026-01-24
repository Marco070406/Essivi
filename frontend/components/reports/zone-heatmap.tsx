"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import dynamic from "next/dynamic"

const ZoneHeatmapClient = dynamic(() => import("./zone-heatmap.client"), {
    ssr: false,
    loading: () => <div className="h-[400px] w-full bg-muted animate-pulse flex items-center justify-center">Chargement de la carte thermique...</div>
})

export function ZoneHeatmap() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Carte de Chaleur des Zones</CardTitle>
                <CardDescription>Concentration des livraisons et points chauds</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <ZoneHeatmapClient />
            </CardContent>
        </Card>
    )
}
