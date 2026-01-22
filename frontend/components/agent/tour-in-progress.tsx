"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Clock, Zap, Plus, X, MapPin, DollarSign, Boxes } from "lucide-react"

interface TourInProgressProps {
  onEnd: () => void
}

interface Delivery {
  id: number
  client: string
  amount: number
  time: string
  quantity: number
}

export function TourInProgress({ onEnd }: TourInProgressProps) {
  const [startTime] = useState(new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }))
  const [deliveries, setDeliveries] = useState<Delivery[]>([
    { id: 1, client: "Boutique Centrale", amount: 15500, time: "10:30", quantity: 30 },
  ])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ client: "", amount: "", quantity: "" })

  const totalDeliveries = deliveries.length
  const totalAmount = deliveries.reduce((sum, d) => sum + d.amount, 0)
  const totalQuantity = deliveries.reduce((sum, d) => sum + d.quantity, 0)

  const handleAddDelivery = () => {
    if (formData.client && formData.amount) {
      const now = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
      setDeliveries([
        ...deliveries,
        {
          id: deliveries.length + 1,
          client: formData.client,
          amount: Number.parseInt(formData.amount),
          time: now,
          quantity: Number.parseInt(formData.quantity || "10"),
        },
      ])
      setFormData({ client: "", amount: "", quantity: "" })
      setShowForm(false)
    }
  }

  return (
    <div className="p-4 space-y-5 max-w-2xl mx-auto pb-24">
      {/* En-tête avec statut */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl md:text-3xl font-bold">Tournée en cours</h2>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>Départ: {startTime}</span>
          </div>
        </div>
        <Badge className="bg-success text-success-foreground text-xs px-3 py-1">EN COURS</Badge>
      </div>

      {/* Résumé tournée - Grille */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="pt-4">
            <div className="space-y-2">
              <Boxes className="w-5 h-5 text-primary" />
              <p className="text-2xl font-bold text-primary">{totalDeliveries}</p>
              <p className="text-xs text-muted-foreground">Livraisons</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-secondary/5 to-secondary/10 border-secondary/20">
          <CardContent className="pt-4">
            <div className="space-y-2">
              <DollarSign className="w-5 h-5 text-secondary" />
              <p className="text-2xl font-bold text-secondary">{(totalAmount / 1000).toFixed(0)}K</p>
              <p className="text-xs text-muted-foreground">Collecté</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-accent/5 to-accent/10 border-accent/20">
          <CardContent className="pt-4">
            <div className="space-y-2">
              <MapPin className="w-5 h-5 text-accent" />
              <p className="text-2xl font-bold text-accent">{totalQuantity}</p>
              <p className="text-xs text-muted-foreground">Sachets</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Livraisons enregistrées */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Livraisons enregistrées
          </CardTitle>
        </CardHeader>
        <CardContent>
          {deliveries.length > 0 ? (
            <div className="space-y-3">
              {deliveries.map((d) => (
                <div key={d.id} className="p-3 bg-muted rounded-lg border border-border">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{d.client}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {d.time} • {d.quantity} sachets
                      </p>
                    </div>
                    <p className="text-sm font-bold text-primary">{(d.amount / 1000).toFixed(1)}K FCFA</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">Aucune livraison enregistrée</p>
          )}
        </CardContent>
      </Card>

      {/* Formulaire de livraison */}
      {!showForm ? (
        <Button onClick={() => setShowForm(true)} variant="secondary" size="lg" className="w-full">
          <Plus className="w-4 h-4 mr-2" />
          Ajouter une livraison
        </Button>
      ) : (
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Enregistrer livraison</CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setShowForm(false)
                  setFormData({ client: "", amount: "", quantity: "" })
                }}
                className="h-8 w-8"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="client-select" className="text-xs font-semibold">
                Client *
              </Label>
              <Input
                id="client-select"
                placeholder="Nom du client"
                value={formData.client}
                onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                className="text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="quantity-input" className="text-xs font-semibold">
                  Sachets
                </Label>
                <Input
                  id="quantity-input"
                  type="number"
                  placeholder="Nombre"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  min="1"
                  className="text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount-input" className="text-xs font-semibold">
                  Montant (FCFA) *
                </Label>
                <Input
                  id="amount-input"
                  type="number"
                  placeholder="0"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  min="0"
                  className="text-sm"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowForm(false)
                  setFormData({ client: "", amount: "", quantity: "" })
                }}
                className="flex-1"
              >
                Annuler
              </Button>
              <Button onClick={handleAddDelivery} className="flex-1">
                Enregistrer
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bouton fin de tournée */}
      <Button onClick={onEnd} variant="destructive" size="lg" className="w-full h-12 font-semibold">
        Terminer la tournée
      </Button>
    </div>
  )
}
