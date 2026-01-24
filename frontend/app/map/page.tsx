"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { GlobalMap } from "@/components/map/global-map"
import { Play, RotateCcw } from "lucide-react"

export default function MapPage() {
    const [showAgents, setShowAgents] = useState(true)
    const [showClients, setShowClients] = useState(true)
    const [showZones, setShowZones] = useState(false)
    const [showHeatmap, setShowHeatmap] = useState(false)
    const [showRoutes, setShowRoutes] = useState(false)
    const [simulateRoutes, setSimulateRoutes] = useState(false)

    const toggleSimulation = () => {
        setSimulateRoutes(!simulateRoutes)
        if (!simulateRoutes) {
            setShowRoutes(true) // Auto show routes when simulating
        }
    }

    return (
        <DashboardLayout>
            <div className="flex flex-col h-full md:flex-row">

                {/* Sidebar Controls */}
                <div className="w-full md:w-80 p-4 border-r bg-background space-y-6 overflow-y-auto">
                    <div>
                        <h1 className="text-2xl font-bold mb-2">Cartographie</h1>
                        <p className="text-sm text-muted-foreground">Vue globale des opérations et suivi temps réel.</p>
                    </div>

                    <div className="space-y-6">
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium">Calques</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between space-x-2">
                                    <Label htmlFor="agents">Agents (Temps réel)</Label>
                                    <Switch id="agents" checked={showAgents} onCheckedChange={setShowAgents} />
                                </div>
                                <div className="flex items-center justify-between space-x-2">
                                    <Label htmlFor="clients">Clients</Label>
                                    <Switch id="clients" checked={showClients} onCheckedChange={setShowClients} />
                                </div>
                                <div className="flex items-center justify-between space-x-2">
                                    <Label htmlFor="zones">Zones de chalandise</Label>
                                    <Switch id="zones" checked={showZones} onCheckedChange={setShowZones} />
                                </div>
                                <div className="flex items-center justify-between space-x-2">
                                    <Label htmlFor="heatmap">Carte de chaleur</Label>
                                    <Switch id="heatmap" checked={showHeatmap} onCheckedChange={setShowHeatmap} />
                                </div>
                                <div className="flex items-center justify-between space-x-2">
                                    <Label htmlFor="routes">Itinéraires</Label>
                                    <Switch id="routes" checked={showRoutes} onCheckedChange={setShowRoutes} />
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-medium">Optimisation</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-xs text-muted-foreground">
                                    Simuler le calcul d'itinéraires optimisés pour les agents actifs.
                                </p>
                                <Button
                                    className="w-full"
                                    variant={simulateRoutes ? "destructive" : "default"}
                                    onClick={toggleSimulation}
                                >
                                    {simulateRoutes ? (
                                        <>Arrêter Simulation</>
                                    ) : (
                                        <>
                                            <Play className="mr-2 h-4 w-4" /> Lancer Optimisation
                                        </>
                                    )}
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Global Map Area */}
                <div className="flex-1 relative">
                    <GlobalMap
                        showAgents={showAgents}
                        showClients={showClients}
                        showZones={showZones}
                        showHeatmap={showHeatmap}
                        showRoutes={showRoutes}
                        simulateRoutes={simulateRoutes}
                    />

                    {/* Legend Overlay */}
                    <div className="absolute bottom-4 right-4 bg-white p-3 rounded-md shadow text-xs space-y-2 z-[1000]">
                        <div className="font-bold mb-1">Légende</div>
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-blue-500 block"></span> Agent
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-green-500 block"></span> Client
                        </div>
                        {showZones && (
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 bg-red-500/30 border border-red-500 block"></span> Zone
                            </div>
                        )}
                        {showRoutes && (
                            <div className="flex items-center gap-2">
                                <span className="w-4 h-0.5 bg-blue-500 block border-b border-dashed"></span> Itinéraire
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    )
}
