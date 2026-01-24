"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TrendingUp, MapPin, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

import { useEffect } from "react"
import { useAuth } from "@/components/auth-provider"
import { useOrders, useDeliveries } from "@/hooks/use-api"
import { Loader2 } from "lucide-react"

export function TourDashboard() {
  const { user } = useAuth()
  const { orders, listMyOrders, updateOrderStatus, loading: ordersLoading } = useOrders()
  const { deliveries, listMyDeliveries, loading: delLoading } = useDeliveries()

  useEffect(() => {
    listMyOrders()
    listMyDeliveries()
  }, [listMyOrders, listMyDeliveries])

  const totalAmountCollected = deliveries.reduce((sum, d) => sum + (d.amount || 0), 0)

  return (
    <div className="p-4 space-y-6 max-w-2xl mx-auto">
      {/* En-tête avec profil agent */}
      <div className="space-y-2">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              {user?.role === 'agent' ? 'Salut' : 'Bienvenue'}, {user?.name}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              ID Agent: <span className="font-mono font-semibold">{user?.id}</span>
            </p>
          </div>
          <div className="text-right">
            <Badge variant="outline" className="text-xs">
              {(user as any)?.tricycle_id || "TRC-OFFLINE"}
            </Badge>
          </div>
        </div>
      </div>

      <Alert className="bg-secondary/10 border-secondary">
        <AlertCircle className="h-4 w-4 text-secondary" />
        <AlertDescription className="text-secondary-foreground">
          Vous avez <span className="font-bold">{orders.length}</span> commande(s) assignée(s) aujourd'hui.
        </AlertDescription>
      </Alert>

      {/* Statistiques du jour */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="pt-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Livraisons</p>
              <p className="text-2xl font-bold text-primary">{deliveries.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-secondary/5 to-secondary/10 border-secondary/20">
          <CardContent className="pt-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Collecté</p>
              <p className="text-2xl font-bold text-secondary">{(totalAmountCollected / 1000).toFixed(0)}K</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-accent/5 to-accent/10 border-accent/20 col-span-2 md:col-span-1">
          <CardContent className="pt-4">
            <div className="space-y-2">
              <TrendingUp className="w-4 h-4 text-accent" />
              <p className="text-xs font-medium text-muted-foreground">Objectif</p>
              <p className="text-2xl font-bold text-accent">85%</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Commandes assignées */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2 text-secondary">
            <MapPin className="w-5 h-5" />
            Commandes à livrer
          </CardTitle>
        </CardHeader>
        <CardContent>
          {ordersLoading ? (
            <div className="flex justify-center py-4"><Loader2 className="animate-spin text-secondary" /></div>
          ) : orders.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4 italic">Aucune commande assignée</p>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="p-4 bg-muted rounded-xl border border-border space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black uppercase text-primary">CMD-{order.id}</p>
                      <p className="text-base font-bold">{(order as any).client_name}</p>
                    </div>
                    <Badge className={
                      order.status === 'assigned'
                        ? "bg-secondary/20 text-secondary border-none"
                        : "bg-success/20 text-success border-none"
                    }>
                      {order.status === 'assigned' ? 'À RÉCUPÉRER' : 'EN TRANSIT'}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <MapPin className="w-3 h-3" />
                    <span>{(order as any).client_location || 'Adresse non spécifiée'}</span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border/50">
                    <p className="text-sm font-black">{(order.total_amount || 0).toLocaleString()} FCFA</p>

                    <div className="flex gap-2">
                      {order.status === 'assigned' ? (
                        <Button
                          size="sm"
                          className="h-8 bg-secondary hover:bg-secondary/90"
                          onClick={() => updateOrderStatus(order.id, 'in_transit')}
                        >
                          Commencer
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          className="h-8 bg-green-600 hover:bg-green-700 text-white border-0"
                          onClick={() => updateOrderStatus(order.id, 'delivered')}
                        >
                          Terminer
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
