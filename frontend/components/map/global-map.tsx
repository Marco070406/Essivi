"use client"

import dynamic from "next/dynamic"

const GlobalMapClient = dynamic(() => import("./global-map.client"), {
    ssr: false,
    loading: () => <div className="h-full w-full bg-slate-100 flex items-center justify-center">Chargement de la carte globale...</div>
})

interface GlobalMapProps {
    showAgents: boolean
    showClients: boolean
    showZones: boolean
    showHeatmap: boolean
    showRoutes: boolean
    simulateRoutes: boolean
}

export function GlobalMap(props: GlobalMapProps) {
    return (
        <div className="h-[calc(100vh-120px)] w-full rounded-md overflow-hidden border">
            <GlobalMapClient {...props} />
        </div>
    )
}
