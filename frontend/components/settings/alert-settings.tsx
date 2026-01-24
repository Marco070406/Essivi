"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { AlertTriangle, Clock } from "lucide-react"
import { useEffect } from "react"
import { apiClient } from "@/lib/api-client"

export function AlertSettings() {
    const { toast } = useToast()
    const [stockThreshold, setStockThreshold] = useState([50])
    const [deliveryTimeAlert, setDeliveryTimeAlert] = useState([45])

    useEffect(() => {
        apiClient.getSettings().then((data) => {
            if (data.alerts) {
                setStockThreshold([data.alerts.stockThreshold || 50])
                setDeliveryTimeAlert([data.alerts.deliveryTimeAlert || 45])
            }
        }).catch((error) => {
            if (error.message !== 'Authentication required') {
                console.error('Error loading alert settings:', error)
            }
        })
    }, [])

    const handleSave = async () => {
        try {
            await apiClient.updateSettings({
                alerts: {
                    stockThreshold: stockThreshold[0],
                    deliveryTimeAlert: deliveryTimeAlert[0]
                }
            })
            toast({
                title: "Seuils d'alerte mis à jour",
                description: "Les règles de surveillance opérationnelle sont actives.",
            })
        } catch (error) {
            toast({
                title: "Erreur",
                description: "Impossible de sauvegarder les seuils.",
                variant: "destructive"
            })
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Alertes & Seuils</CardTitle>
                <CardDescription>Configuration de la surveillance opérationnelle.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">

                <div className="space-y-6">
                    <div className="flex items-start gap-4 p-4 border rounded-md bg-yellow-50/50">
                        <AlertTriangle className="w-5 h-5 text-yellow-600 mt-1" />
                        <div className="space-y-4 w-full">
                            <div>
                                <Label className="text-base font-semibold">Stock Critique</Label>
                                <p className="text-sm text-muted-foreground">Déclencher une alerte quand le stock d'un produit descend sous ce seuil.</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <Slider
                                    max={500}
                                    step={10}
                                    value={stockThreshold}
                                    onValueChange={setStockThreshold}
                                    className="flex-1"
                                />
                                <span className="font-mono font-bold w-12 text-right">{stockThreshold[0]}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-start gap-4 p-4 border rounded-md bg-red-50/50">
                        <Clock className="w-5 h-5 text-red-600 mt-1" />
                        <div className="space-y-4 w-full">
                            <div>
                                <Label className="text-base font-semibold">Retard de Livraison</Label>
                                <p className="text-sm text-muted-foreground">Marquer une livraison comme "En retard" après ce délai (minutes).</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <Slider
                                    max={120}
                                    step={5}
                                    value={deliveryTimeAlert}
                                    onValueChange={setDeliveryTimeAlert}
                                    className="flex-1"
                                />
                                <span className="font-mono font-bold w-12 text-right">{deliveryTimeAlert[0]}m</span>
                            </div>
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
