"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { History, Download } from "lucide-react"
import { Button } from "@/components/ui/button"

export function LastOrders() {
  const orders = [
    { id: "CMD-044", date: "08 Dec 2025", items: "50 Vitale", total: 250000, status: "Livrée" },
    { id: "CMD-043", date: "07 Dec 2025", items: "30 Voltic + 20 boissons", total: 180000, status: "Livrée" },
    { id: "CMD-042", date: "06 Dec 2025", items: "100 Vitale", total: 500000, status: "Livrée" },
  ]

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <History className="w-5 h-5 text-primary" />
          Dernières commandes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {orders.map((order) => (
          <div
            key={order.id}
            className="p-3 bg-muted rounded-lg border border-border hover:border-primary/30 transition-colors"
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex-1">
                <p className="text-sm font-mono font-semibold text-primary">{order.id}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{order.date}</p>
              </div>
              <Badge variant="secondary" className="text-xs flex-shrink-0">
                {order.status}
              </Badge>
            </div>

            <p className="text-xs text-muted-foreground mb-2">{order.items}</p>

            <div className="flex items-center justify-between pt-2 border-t">
              <span className="text-sm font-bold text-foreground">{(order.total / 1000).toFixed(0)}K FCFA</span>
              <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                <Download className="w-3 h-3 mr-1" />
                Facture
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
