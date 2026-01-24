"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Clock, Zap, Plus, X, MapPin, DollarSign, Boxes, Loader2, Search } from "lucide-react"

import { useClients, useDeliveries } from "@/hooks/use-api"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/hooks/use-toast"
import type { Delivery } from "@/lib/api-types"

interface TourInProgressProps {
  onEnd: () => void
}


export function TourInProgress({ onEnd }: TourInProgressProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const { clients, listClients } = useClients()
  const { deliveries, listMyDeliveries, createDelivery, loading: delLoading } = useDeliveries()

  const [startTime] = useState(new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }))
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ client_id: "", client_name: "", amount: "", quantity: "" })
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    listClients()
    listMyDeliveries()
  }, [listClients, listMyDeliveries])

  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  ).slice(0, 5)

  const totalDeliveries = deliveries.length
  const totalAmount = deliveries.reduce((sum, d) => sum + (d.amount || 0), 0)
  // Custom logic for quantity if not in schema (represented in notes)
  const totalQuantity = (deliveries || []).reduce((sum, d) => {
    const match = d.notes?.match(/Qté: (\d+)/)
    return sum + (match ? Number(match[1]) : 0)
  }, 0)

  const handleAddDelivery = async () => {
    if (formData.client_id && formData.amount && user) {
      try {
        await createDelivery({
          agent_id: user.id,
          client_id: Number(formData.client_id),
          amount: Number(formData.amount),
          notes: `Qté: ${formData.quantity || 0}`
        })
        setFormData({ client_id: "", client_name: "", amount: "", quantity: "" })
        setSearchTerm("")
        setShowForm(false)
        toast({
          title: "Livraison enregistrée",
          description: "La livraison a été transmise au serveur."
        })
      } catch (e) {
        console.error(e)
      }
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
          {delLoading && deliveries.length === 0 ? (
            <div className="flex justify-center py-4"><Loader2 className="animate-spin" /></div>
          ) : deliveries.length > 0 ? (
            <div className="space-y-3">
              {deliveries.map((d) => (
                <div key={d.id} className="p-3 bg-muted rounded-lg border border-border">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{d.client_name || `ID: ${d.client_id}`}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(d.created_at || '').toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-primary">{(d.amount || 0).toLocaleString()} FCFA</p>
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
        <Card className="border-primary bg-muted">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Enregistrer livraison</CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setShowForm(false)
                  setFormData({ client_id: "", client_name: "", amount: "", quantity: "" })
                }}
                className="h-8 w-8"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-semibold">Rechercher Client *</Label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Nom ou téléphone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 text-sm"
                />
              </div>
              {searchTerm && !formData.client_id && (
                <div className="bg-white border rounded-md shadow-lg absolute z-50 w-[calc(100%-48px)]">
                  {filteredClients.map(c => (
                    <button
                      key={c.id}
                      className="w-full text-left px-4 py-2 hover:bg-muted text-sm border-b last:border-0"
                      onClick={() => {
                        setFormData({ ...formData, client_id: c.id.toString(), client_name: c.name })
                        setSearchTerm(c.name)
                      }}
                    >
                      <p className="font-bold">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.phone}</p>
                    </button>
                  ))}
                </div>
              )}
              {formData.client_id && (
                <div className="flex items-center justify-between p-2 bg-success/10 border border-success/20 rounded-md">
                  <span className="text-sm font-bold text-success">Sélectionné: {formData.client_name}</span>
                  <Button variant="ghost" size="sm" onClick={() => setFormData({ ...formData, client_id: "" })} className="h-6 w-6 p-0">
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}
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
                  setFormData({ client_id: "", client_name: "", amount: "", quantity: "" })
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
