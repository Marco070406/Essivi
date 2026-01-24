"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { AgentStats } from "@/components/agent/agent-stats"
import { useAgents, useDeliveries } from "@/hooks/use-api"
import { ArrowLeft, Edit, Ban, MapPin, LogOut } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { Agent, Delivery } from "@/lib/api-types"
import { AddAgentDialog } from "@/components/agents/add-agent-dialog"
import { useAuth } from "@/components/auth-provider"

export default function AgentProfilePage() {
    const params = useParams()
    const id = Number(params.id)
    const { agents, listAgents } = useAgents()
    const { deliveries, listDeliveries } = useDeliveries()
    const [agent, setAgent] = useState<Agent | null>(null)
    const [agentDeliveries, setAgentDeliveries] = useState<Delivery[]>([])
    const [editOpen, setEditOpen] = useState(false)
    const { logout } = useAuth()

    useEffect(() => {
        listAgents()
        listDeliveries()
    }, [listAgents, listDeliveries])

    useEffect(() => {
        if (agents.length > 0) {
            const found = agents.find(a => a.id === id)
            setAgent(found || null)
        }
    }, [agents, id])

    useEffect(() => {
        if (deliveries.length > 0) {
            const found = deliveries.filter(d => d.agent_id === id)
            setAgentDeliveries(found)
        }
    }, [deliveries, id])

    if (!agent) {
        return (
            <DashboardLayout>
                <div className="p-8">Chargement ou Agent introuvable...</div>
            </DashboardLayout>
        )
    }

    // Derived Stats
    const revenue = agentDeliveries.reduce((sum, d) => sum + (d.amount || 0), 0)
    const stats = {
        deliveries: agentDeliveries.length,
        revenue: revenue,
        punctuality: "95%", // Mocked for now
        rating: 4.8 // Mocked for now
    }

    return (
        <DashboardLayout>
            <div className="flex-1 space-y-8 p-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/agents">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="w-5 h-5" />
                            </Button>
                        </Link>
                        <div className="flex items-center gap-4">
                            <Avatar className="h-16 w-16">
                                <AvatarImage src={agent.photo_url || ""} />
                                <AvatarFallback className="text-xl bg-muted text-primary">
                                    {agent.name.charAt(0)}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <h1 className="text-3xl font-bold tracking-tight">{agent.name}</h1>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <span>{agent.role}</span>
                                    <span>•</span>
                                    <span className="font-mono">ID: #{agent.id}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge variant={agent.status === "active" || agent.status === "Actif" ? "default" : "secondary"} className="text-base px-3 py-1">
                            {agent.status}
                        </Badge>
                        <Button variant="outline" onClick={() => setEditOpen(true)}>
                            <Edit className="w-4 h-4 mr-2" />
                            Modifier
                        </Button>
                        <Button variant="destructive">
                            <Ban className="w-4 h-4 mr-2" />
                            Désactiver
                        </Button>
                        <Button variant="outline" onClick={logout}>
                            <LogOut className="w-4 h-4 mr-2" />
                            Déconnexion
                        </Button>
                    </div>
                </div>

                {/* Stats */}
                <AgentStats stats={stats} />

                {/* Details Tabs */}
                <Tabs defaultValue="overview" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
                        <TabsTrigger value="history">Historique des tournées</TabsTrigger>
                        <TabsTrigger value="zones">Zones couvertes</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                            <Card className="col-span-4">
                                <CardHeader>
                                    <CardTitle>Informations Personnelles</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <div className="text-sm font-medium text-muted-foreground">Email</div>
                                            <div>{agent.email}</div>
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-muted-foreground">Téléphone</div>
                                            <div>{agent.phone}</div>
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-muted-foreground">Tricycle</div>
                                            <div>{agent.tricycle_id || "Non assigné"}</div>
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-muted-foreground">Date d'embauche</div>
                                            <div>{agent.hire_date ? format(new Date(agent.hire_date), 'dd MMM yyyy') : "-"}</div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="col-span-3">
                                <CardHeader>
                                    <CardTitle>Performance Récence</CardTitle>
                                    <CardDescription>Comparé au mois dernier</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center justify-center h-[150px] text-muted-foreground">
                                        Graphique de performance ici...
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="history">
                        <Card>
                            <CardHeader>
                                <CardTitle>Dernières livraisons</CardTitle>
                                <CardDescription>Liste des 20 dernières livraisons effectuées</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {agentDeliveries.slice(0, 20).map(delivery => (
                                        <div key={delivery.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                                            <div>
                                                <div className="font-medium">Livraison #{delivery.id}</div>
                                                <div className="text-sm text-muted-foreground">
                                                    {delivery.created_at ? format(new Date(delivery.created_at), 'dd MMM yyyy HH:mm') : '-'}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-bold">{delivery.amount} FCFA</div>
                                                <Badge variant="outline">{delivery.status}</Badge>
                                            </div>
                                        </div>
                                    ))}
                                    {agentDeliveries.length === 0 && <div className="text-center py-4">Aucune livraison</div>}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="zones">
                        <Card>
                            <CardHeader>
                                <CardTitle>Carte des zones</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="h-[400px] w-full bg-muted rounded-md flex items-center justify-center text-muted-foreground">
                                    <MapPin className="w-8 h-8 mr-2" />
                                    Carte des zones couvertes par cet agent (À implémenter)
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                <AddAgentDialog open={editOpen} onOpenChange={setEditOpen} agentToEdit={agent} />
            </div>
        </DashboardLayout>
    )
}
