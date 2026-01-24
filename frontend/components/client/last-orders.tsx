"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { History, Download } from "lucide-react"
import { Button } from "@/components/ui/button"

import { useEffect } from "react"
import { useOrders } from "@/hooks/use-api"
import { Loader2 } from "lucide-react"

export function LastOrders() {
  const { orders, listMyOrders, loading } = useOrders()

  useEffect(() => {
    listMyOrders()
  }, [listMyOrders])

  if (loading && orders.length === 0) {
    return (
      <Card>
        <CardContent className="flex justify-center items-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    )
  }

  // Slice to last 5
  const displayOrders = orders.slice(0, 5)

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'En attente'
      case 'assigned': return 'Assignée'
      case 'in_transit': return 'En cours'
      case 'delivered': return 'Livrée'
      case 'cancelled': return 'Annulée'
      default: return status
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <History className="w-5 h-5 text-primary" />
          Dernières commandes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {displayOrders.length === 0 ? (
          <p className="text-center py-4 text-xs text-muted-foreground">Aucune commande récente</p>
        ) : (
          displayOrders.map((order) => (
            <div
              key={order.id}
              className="p-3 bg-muted rounded-lg border border-border hover:border-primary/30 transition-colors"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1">
                  <p className="text-sm font-mono font-semibold text-primary">CMD-{order.id}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
                <Badge variant={order.status === 'delivered' ? "secondary" : "default"} className="text-xs flex-shrink-0">
                  {getStatusLabel(order.status)}
                </Badge>
              </div>

              <div className="text-xs text-muted-foreground mb-2 line-clamp-1">
                {typeof order.items === 'string'
                  ? order.items
                  : (order.items as any).map?.((i: any) => `${i.quantity}x ${i.name}`).join(', ')
                }
              </div>

              <div className="flex items-center justify-between pt-2 border-t">
                <span className="text-sm font-bold text-foreground">{order.total_amount.toLocaleString()} FCFA</span>
                <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                  <Download className="w-3 h-3 mr-1" />
                  Facture
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
