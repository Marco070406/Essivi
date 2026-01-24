"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useOrders, useClients, useAgents } from "@/hooks/use-api"
import { ArrowLeft, Clock, MapPin, Phone, User, ShoppingCart, Truck } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { Order, Client, Agent } from "@/lib/api-types"
import { OrderMap } from "@/components/orders/order-map"
import { AssignAgentDialog } from "@/components/orders/assign-agent-dialog"

export default function OrderDetailPage() {
    const params = useParams()
    const id = Number(params.id)
    // Hooks
    const { orders, listOrders, updateOrderStatus } = useOrders()
    const { clients, listClients } = useClients()
    const { agents, listAgents } = useAgents()

    // Local State
    const [order, setOrder] = useState<Order | null>(null)
    const [client, setClient] = useState<Client | null>(null)
    const [agent, setAgent] = useState<Agent | null>(null)
    const [assignDialogOpen, setAssignDialogOpen] = useState(false)

    useEffect(() => {
        listOrders()
        listClients()
        listAgents()
    }, [listOrders, listClients, listAgents])

    useEffect(() => {
        if (orders.length > 0) {
            const found = orders.find(o => o.id === id)
            setOrder(found || null)
        }
    }, [orders, id])

    useEffect(() => {
        if (order && clients.length > 0) {
            const found = clients.find(c => c.id === order.client_id)
            setClient(found || null)
        }
    }, [order, clients])

    useEffect(() => {
        if (order && order.agent_id && agents.length > 0) {
            const found = agents.find(a => a.id === order.agent_id)
            setAgent(found || null)
        }
    }, [order, agents])


    if (!order) {
        return (
            <DashboardLayout>
                <div className="p-8">Chargement ou Commande introuvable...</div>
            </DashboardLayout>
        )
    }

    // Calculate timelines steps active state
    const steps = [
        { id: 'pending', label: 'Commande reçue', date: order.created_at },
        { id: 'assigned', label: 'Agent assigné', date: order.status !== 'pending' ? order.updated_at : null }, // Mock date logic
        { id: 'in_transit', label: 'En livraison', date: order.status === 'in_transit' || order.status === 'delivered' ? order.updated_at : null },
        { id: 'delivered', label: 'Livrée', date: order.status === 'delivered' ? order.delivery_date : null },
    ]

    const currentStepIndex = steps.findIndex(s => s.id === order.status)
    const activeStepIndex = currentStepIndex === -1 ? (order.status === 'cancelled' ? 0 : 0) : currentStepIndex

    return (
        <DashboardLayout>
            <div className="flex-1 space-y-8 p-8">

                {/* Actions bar */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/orders">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="w-5 h-5" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Commande #{order.id}</h1>
                            <div className="text-muted-foreground flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                {order.created_at ? format(new Date(order.created_at), 'dd MMM yyyy à HH:mm') : ''}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {order.status === 'pending' && (
                            <Button onClick={() => setAssignDialogOpen(true)}>Assigner Agent</Button>
                        )}
                        {order.status === 'assigned' && (
                            <Button onClick={() => updateOrderStatus(order.id, 'in_transit')}>Démarrer Livraison</Button>
                        )}
                        {order.status !== 'delivered' && order.status !== 'cancelled' && (
                            <Button variant="destructive" onClick={() => updateOrderStatus(order.id, 'cancelled')}>Annuler</Button>
                        )}
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                    {/* Main Info */}
                    <div className="md:col-span-2 space-y-6">

                        {/* Timeline */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Suivi de commande</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="relative flex justify-between">
                                    <div className="absolute top-1/2 left-0 w-full h-1 bg-muted -z-0 -translate-y-1/2" />
                                    <div className="absolute top-1/2 left-0 h-1 bg-primary -z-0 -translate-y-1/2 transition-all duration-500" style={{ width: `${(activeStepIndex / (steps.length - 1)) * 100}%` }} />

                                    {steps.map((step, index) => {
                                        const isActive = index <= activeStepIndex
                                        const isCurrent = index === activeStepIndex
                                        return (
                                            <div key={step.id} className="relative z-10 flex flex-col items-center bg-background px-2">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${isActive ? 'bg-primary border-primary text-primary-foreground' : 'bg-background border-muted text-muted-foreground'}`}>
                                                    {index + 1}
                                                </div>
                                                <div className={`text-xs font-medium mt-2 ${isCurrent ? 'text-primary font-bold' : 'text-muted-foreground'}`}>{step.label}</div>
                                                {step.date && <div className="text-[10px] text-muted-foreground">{format(new Date(step.date), 'HH:mm')}</div>}
                                            </div>
                                        )
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Map */}
                        <OrderMap
                            status={order.status}
                            agentLat={agent?.latitude || 6.1300} // Mock agent pos if not strictly available
                            agentLon={agent?.longitude || 1.2150}
                            clientLat={client?.latitude}
                            clientLon={client?.longitude}
                        />

                        {/* Order Items */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <ShoppingCart className="w-5 h-5" />
                                    Détails des articles
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    {Array.isArray(order.items) ? (
                                        order.items.map((item: any, idx: number) => (
                                            <div key={idx} className="flex justify-between items-center border-b pb-2 last:border-0 last:pb-0">
                                                <div>
                                                    <span className="font-medium">{item.name}</span>
                                                    <span className="text-muted-foreground text-sm ml-2">x{item.quantity}</span>
                                                </div>
                                                <div className="font-medium">
                                                    {(item.price * item.quantity).toLocaleString()} FCFA
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-muted-foreground">{JSON.stringify(order.items)}</div>
                                    )}
                                    <div className="flex justify-between items-center pt-4 font-bold text-lg">
                                        <span>Total</span>
                                        <span>{order.total_amount.toLocaleString()} FCFA</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar Details */}
                    <div className="space-y-6">
                        {/* Client Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="w-5 h-5" />
                                    Client
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="font-medium text-lg">{order.client_name}</div>
                                <div className="space-y-2 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <Phone className="w-4 h-4" />
                                        {client?.phone || "Non renseigné"}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4" />
                                        {order.delivery_address || client?.location}
                                    </div>
                                </div>
                                <Button variant="outline" className="w-full">Contacter Client</Button>
                            </CardContent>
                        </Card>

                        {/* Agent Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Truck className="w-5 h-5" />
                                    Livreur
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {agent ? (
                                    <>
                                        <div className="font-medium text-lg">{agent.name}</div>
                                        <div className="space-y-2 text-sm text-muted-foreground">
                                            <div className="flex items-center gap-2">
                                                <Phone className="w-4 h-4" />
                                                {agent.phone}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Truck className="w-4 h-4" />
                                                {agent.tricycle_id || "Véhicule non assigné"}
                                            </div>
                                        </div>
                                        <Button variant="outline" className="w-full">Contacter Livreur</Button>
                                    </>
                                ) : (
                                    <div className="text-center py-4">
                                        <p className="text-muted-foreground mb-4">Aucun agent assigné</p>
                                        <Button onClick={() => setAssignDialogOpen(true)}>Assigner maintenant</Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <AssignAgentDialog
                    open={assignDialogOpen}
                    onOpenChange={setAssignDialogOpen}
                    orderId={order.id}
                    onAssignSuccess={listOrders}
                />
            </div>
        </DashboardLayout>
    )
}
