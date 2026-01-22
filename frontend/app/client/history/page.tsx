"use client"

import { ClientLayout } from "@/components/client/client-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download, Star } from "lucide-react"

export default function HistoryPage() {
  const orders = [
    {
      id: "CMD-045",
      date: "09 Dec 2025",
      items: "30 Vitale + 20 Voltic",
      total: "250,000 FCFA",
      status: "En cours",
    },
    {
      id: "CMD-044",
      date: "08 Dec 2025",
      items: "50 Vitale",
      total: "250,000 FCFA",
      status: "Livrée",
    },
    {
      id: "CMD-043",
      date: "07 Dec 2025",
      items: "30 Voltic + 20 boissons",
      total: "180,000 FCFA",
      status: "Livrée",
    },
    {
      id: "CMD-042",
      date: "06 Dec 2025",
      items: "100 Vitale",
      total: "500,000 FCFA",
      status: "Livrée",
    },
  ]

  return (
    <ClientLayout>
      <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold">Historique commandes</h1>

        <div className="space-y-2 pb-20">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-bold text-sm">{order.id}</p>
                    <p className="text-xs text-muted-foreground">{order.date}</p>
                  </div>
                  <Badge variant={order.status === "Livrée" ? "default" : "secondary"}>{order.status}</Badge>
                </div>

                <p className="text-xs mb-3">{order.items}</p>
                <p className="text-base font-bold mb-3">{order.total}</p>

                <div className="flex gap-2">
                  {order.status === "Livrée" && (
                    <>
                      <Button variant="outline" size="sm" className="flex-1 h-8 text-xs bg-transparent">
                        <Star className="w-3 h-3 mr-1" />
                        Évaluer
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1 h-8 text-xs bg-transparent">
                        <Download className="w-3 h-3 mr-1" />
                        Facture
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </ClientLayout>
  )
}
