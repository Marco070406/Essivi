"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { useDeliveries, useClients } from "@/hooks/use-api"
import { ArrowLeft, Flag, Printer, MapPin, Clock, Calendar, CheckCircle, XCircle } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { Delivery, Client } from "@/lib/api-types"
import { DeliveryMap } from "@/components/deliveries/delivery-map"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function DeliveryDetailPage() {
    const params = useParams()
    const id = Number(params.id)
    const { deliveries, listDeliveries } = useDeliveries()
    const { clients, listClients } = useClients()
    const [delivery, setDelivery] = useState<Delivery | null>(null)
    const [client, setClient] = useState<Client | null>(null)

    useEffect(() => {
        listDeliveries()
        listClients()
    }, [listDeliveries, listClients])

    useEffect(() => {
        if (deliveries.length > 0) {
            const found = deliveries.find(d => d.id === id)
            setDelivery(found || null)
        }
    }, [deliveries, id])

    useEffect(() => {
        if (delivery && clients.length > 0) {
            const found = clients.find(c => c.id === delivery.client_id)
            setClient(found || null)
        }
    }, [delivery, clients])


    if (!delivery) {
        return (
            <DashboardLayout>
                <div className="p-8">Chargement ou Livraison introuvable...</div>
            </DashboardLayout>
        )
    }

    const handlePrint = () => {
        window.print()
    }

    return (
        <DashboardLayout>
            <div className="flex-1 space-y-8 p-8">

                {/* Actions bar */}
                <div className="flex items-center justify-between no-print">
                    <div className="flex items-center gap-4">
                        <Link href="/deliveries">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="w-5 h-5" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Livraison #{delivery.id}</h1>
                            <div className="text-muted-foreground">
                                {delivery.created_at ? format(new Date(delivery.created_at), 'dd MMM yyyy à HH:mm') : ''}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {delivery.is_suspicious && (
                            <Badge variant="destructive" className="px-3 py-1 gap-1">
                                <Flag className="w-3 h-3" /> Suspecte
                            </Badge>
                        )}
                        <Button variant="outline" onClick={handlePrint}>
                            <Printer className="w-4 h-4 mr-2" />
                            Imprimer
                        </Button>
                        <Button variant="secondary" className="text-orange-600 bg-orange-100 hover:bg-orange-200">
                            <Flag className="w-4 h-4 mr-2" />
                            Signaler
                        </Button>
                    </div>
                </div>

                {delivery.is_suspicious && (
                    <Alert variant="destructive">
                        <Flag className="h-4 w-4" />
                        <AlertTitle>Attention: Livraison Suspecte</AlertTitle>
                        <AlertDescription>
                            Cette livraison a été marquée comme suspecte en raison d'un écart de distance important ou d'une durée anormale.
                        </AlertDescription>
                    </Alert>
                )}

                <div className="grid gap-6 md:grid-cols-3">
                    {/* Main Info */}
                    <div className="md:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Détails de la transaction</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <div className="text-sm font-medium text-muted-foreground">Statut</div>
                                        <Badge className="mt-1" variant={delivery.status === 'completed' ? 'default' : 'secondary'}>
                                            {delivery.status}
                                        </Badge>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-muted-foreground">Montant</div>
                                        <div className="text-2xl font-bold mt-1">{delivery.amount} FCFA</div>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-muted-foreground">Agent</div>
                                        <div className="font-medium">{delivery.agent_name || `Agent #${delivery.agent_id}`}</div>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-muted-foreground">Client</div>
                                        <div className="font-medium">{delivery.client_name || `Client #${delivery.client_id}`}</div>
                                    </div>
                                </div>

                                <div className="border-t pt-4 mt-4">
                                    <h4 className="font-medium mb-3 flex items-center gap-2">
                                        <Clock className="w-4 h-4" /> Chronologie
                                    </h4>
                                    <div className="space-y-4 relative pl-4 border-l-2 border-muted ml-2">
                                        <div className="relative">
                                            <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-primary" />
                                            <div className="text-sm font-medium">Création</div>
                                            <div className="text-xs text-muted-foreground">{delivery.created_at ? format(new Date(delivery.created_at), 'HH:mm') : '-'}</div>
                                        </div>
                                        {delivery.duration && (
                                            <div className="relative pt-4">
                                                <div className="absolute -left-[21px] top-5 w-3 h-3 rounded-full bg-primary" />
                                                <div className="text-sm font-medium">Fin de livraison ({delivery.duration} min)</div>
                                                <div className="text-xs text-muted-foreground">
                                                    Estimation
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <DeliveryMap
                            agentLat={delivery.latitude}
                            agentLon={delivery.longitude}
                            clientLat={client?.latitude}
                            clientLon={client?.longitude}
                            clientName={client?.name || "Client"}
                        />
                    </div>

                    {/* Sidebar Proofs */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Preuves de livraison</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <div className="text-sm font-medium mb-2">Photo de la livraison</div>
                                    {delivery.photo_url ? (
                                        <img src={delivery.photo_url} alt="Preuve" className="w-full h-40 object-cover rounded-md border" />
                                    ) : (
                                        <div className="w-full h-40 bg-muted rounded-md border flex items-center justify-center text-muted-foreground text-sm">
                                            Aucune photo
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <div className="text-sm font-medium mb-2">Signature Client</div>
                                    {delivery.signature_url ? (
                                        <img src={delivery.signature_url} alt="Signature" className="w-full h-24 object-contain rounded-md border bg-white" />
                                    ) : (
                                        <div className="w-full h-24 bg-muted rounded-md border flex items-center justify-center text-muted-foreground text-sm">
                                            Aucune signature
                                        </div>
                                    )}
                                </div>

                                {delivery.distance_validated ? (
                                    <div className="flex items-center gap-2 text-green-600 bg-green-50 p-2 rounded text-sm">
                                        <CheckCircle className="w-4 h-4" />
                                        <span>Position validée (GPS)</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 text-orange-600 bg-orange-50 p-2 rounded text-sm">
                                        <XCircle className="w-4 h-4" />
                                        <span>Position non vérifiée</span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    )
}
