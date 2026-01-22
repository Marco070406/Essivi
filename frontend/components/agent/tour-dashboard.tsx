"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, MapPin, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function TourDashboard() {
  const agentData = {
    name: "Mamadou Sow",
    id: "AG-001",
    tricycle: "TRC-001",
    deliveriesTotal: 12,
    amountCollected: 145500,
    status: "En attente",
  }

  const recentDeliveries = [
    { client: "Boutique Centrale", amount: 15500, time: "10:30", status: "Livré" },
    { client: "Kiosque Marché", amount: 22000, time: "11:15", status: "Livré" },
    { client: "Dépanneur Rue 15", amount: 18000, time: "14:45", status: "En attente" },
  ]

  return (
    <div className="p-4 space-y-6 max-w-2xl mx-auto">
      {/* En-tête avec profil agent */}
      <div className="space-y-2">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">Bienvenue, {agentData.name}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              ID Agent: <span className="font-mono font-semibold">{agentData.id}</span>
            </p>
          </div>
          <div className="text-right">
            <Badge variant="outline" className="text-xs">
              {agentData.tricycle}
            </Badge>
          </div>
        </div>
      </div>

      {/* Alerte d'information */}
      <Alert className="bg-secondary/10 border-secondary">
        <AlertCircle className="h-4 w-4 text-secondary" />
        <AlertDescription className="text-secondary-foreground">
          Assurez-vous d'avoir activé la localisation GPS pour un suivi précis.
        </AlertDescription>
      </Alert>

      {/* Statistiques du jour - Grille responsive */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="pt-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Livraisons</p>
              <p className="text-2xl font-bold text-primary">{agentData.deliveriesTotal}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-secondary/5 to-secondary/10 border-secondary/20">
          <CardContent className="pt-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Collecté</p>
              <p className="text-2xl font-bold text-secondary">{(agentData.amountCollected / 1000).toFixed(0)}K</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-accent/5 to-accent/10 border-accent/20 col-span-2 md:col-span-1">
          <CardContent className="pt-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Distance</p>
              <p className="text-2xl font-bold text-accent">3.2 km</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dernières livraisons */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Dernières livraisons
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentDeliveries.slice(0, 3).map((delivery, idx) => (
              <div key={idx} className="flex items-start gap-3 pb-3 last:pb-0 border-b last:border-b-0">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{delivery.client}</p>
                  <p className="text-xs text-muted-foreground">{delivery.time}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <Badge variant="secondary" className="text-xs">
                    {delivery.status}
                  </Badge>
                  <p className="text-sm font-bold text-primary mt-1">{(delivery.amount / 1000).toFixed(0)}K FCFA</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
