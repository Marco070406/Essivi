"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"

import { useEffect } from "react"
import { apiClient } from "@/lib/api-client"

export function DeliverySettings() {
    const { toast } = useToast()
    const [config, setConfig] = useState({
        smsClient: true,
        emailClient: true,
        smsAgent: true,
        deliveryFee: 1000,
        freeShippingThreshold: 50000
    })

    useEffect(() => {
        apiClient.getSettings().then((data) => {
            if (data.delivery) {
                setConfig({ ...config, ...data.delivery })
            }
        }).catch((error) => {
            // Silently ignore auth errors - user will be redirected to login
            if (error.message !== 'Authentication required') {
                console.error('Error loading settings:', error)
            }
        })
    }, [])

    const handleSave = async () => {
        try {
            await apiClient.updateSettings({ delivery: config })
            toast({
                title: "Configuration mise à jour",
                description: "Les paramètres de livraison et notifications ont été sauvegardés.",
            })
        } catch (error) {
            toast({
                title: "Erreur",
                description: "Impossible de sauvegarder la configuration.",
                variant: "destructive"
            })
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Livraison & Notifications</CardTitle>
                <CardDescription>Gérez les frais et les alertes automatiques.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">

                {/* Notifications */}
                <div className="space-y-4">
                    <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Notifications Automatiques</h3>
                    <div className="grid gap-4">
                        <div className="flex items-center justify-between space-x-2 border p-3 rounded-md">
                            <Label htmlFor="sms-client" className="flex flex-col space-y-1">
                                <span>SMS Client</span>
                                <span className="font-normal text-xs text-muted-foreground mr-1">Notifier le client lors du départ de la commande.</span>
                            </Label>
                            <Switch
                                id="sms-client"
                                checked={config.smsClient}
                                onCheckedChange={(c) => setConfig({ ...config, smsClient: c })}
                            />
                        </div>
                        <div className="flex items-center justify-between space-x-2 border p-3 rounded-md">
                            <Label htmlFor="email-client" className="flex flex-col space-y-1">
                                <span>Email Facture</span>
                                <span className="font-normal text-xs text-muted-foreground mr-1">Envoyer la facture par email après livraison.</span>
                            </Label>
                            <Switch
                                id="email-client"
                                checked={config.emailClient}
                                onCheckedChange={(c) => setConfig({ ...config, emailClient: c })}
                            />
                        </div>
                        <div className="flex items-center justify-between space-x-2 border p-3 rounded-md">
                            <Label htmlFor="sms-agent" className="flex flex-col space-y-1">
                                <span>Alertes Agent</span>
                                <span className="font-normal text-xs text-muted-foreground mr-1">Notifier l'agent lors d'une nouvelle assignation.</span>
                            </Label>
                            <Switch
                                id="sms-agent"
                                checked={config.smsAgent}
                                onCheckedChange={(c) => setConfig({ ...config, smsAgent: c })}
                            />
                        </div>
                    </div>
                </div>

                {/* Fees */}
                <div className="space-y-4">
                    <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Frais de Livraison</h3>
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label>Frais Standard (FCFA)</Label>
                            <Input
                                type="number"
                                value={config.deliveryFee}
                                onChange={(e) => setConfig({ ...config, deliveryFee: Number(e.target.value) })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Livraison gratuite à partir de (FCFA)</Label>
                            <Input
                                type="number"
                                value={config.freeShippingThreshold}
                                onChange={(e) => setConfig({ ...config, freeShippingThreshold: Number(e.target.value) })}
                            />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end">
                    <Button onClick={handleSave}>Enregistrer</Button>
                </div>

            </CardContent>
        </Card>
    )
}
