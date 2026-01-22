"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Droplet, AlertCircle, Zap, TrendingUp } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function ClientDashboard() {
  const clientData = {
    name: "Papa Sow",
    shop: "Boutique Centrale",
    city: "Dakar",
    availableCredit: 50000,
    usedCredit: 25000,
    monthOrders: 24,
    status: "Actif",
  }

  const creditPercentage = (clientData.usedCredit / (clientData.usedCredit + clientData.availableCredit)) * 100

  return (
    <div className="space-y-6">
      {/* En-tête avec nom et lieu */}
      <div className="space-y-2">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">Bienvenue, {clientData.name}</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {clientData.shop} • {clientData.city}
            </p>
          </div>
          <Badge className="bg-success text-success-foreground text-xs">{clientData.status}</Badge>
        </div>
      </div>

      {/* Alerte crédit */}
      <Alert className="bg-secondary/10 border-secondary">
        <AlertCircle className="h-4 w-4 text-secondary" />
        <AlertDescription className="text-secondary-foreground">
          Crédit disponible:{" "}
          <span className="font-semibold">{(clientData.availableCredit / 1000).toFixed(0)}K FCFA</span>
        </AlertDescription>
      </Alert>

      {/* Statut compte - Barre de crédit */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Droplet className="w-5 h-5 text-secondary" />
            Statut crédit
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Barre de progression crédit */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Utilisé</span>
              <span className="text-sm font-semibold">{(clientData.usedCredit / 1000).toFixed(0)}K FCFA</span>
            </div>
            <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-secondary to-secondary-foreground rounded-full transition-all duration-500"
                style={{ width: `${creditPercentage}%` }}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Total: {(clientData.usedCredit + clientData.availableCredit) / 1000}K FCFA
              </span>
              <span className="text-xs font-semibold text-success">{(100 - creditPercentage).toFixed(0)}% restant</span>
            </div>
          </div>

          {/* Stats du compte */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
              <Zap className="w-4 h-4 text-primary mb-1" />
              <p className="text-xs text-muted-foreground">Commandes ce mois</p>
              <p className="text-xl font-bold text-primary">{clientData.monthOrders}</p>
            </div>
            <div className="p-3 bg-secondary/10 rounded-lg border border-secondary/20">
              <TrendingUp className="w-4 h-4 text-secondary mb-1" />
              <p className="text-xs text-muted-foreground">Disponible</p>
              <p className="text-xl font-bold text-secondary">{(clientData.availableCredit / 1000).toFixed(0)}K</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
