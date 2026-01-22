"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Zap } from "lucide-react"
import Link from "next/link"

export function QuickOrderWidget() {
  const products = [
    { id: 1, name: "Vitale", size: "50L", price: 5000, icon: "🔵" },
    { id: 2, name: "Voltic", size: "50L", price: 4500, icon: "🟢" },
    { id: 3, name: "Boisson", size: "1.5L", price: 1500, icon: "🥤" },
  ]

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Zap className="w-5 h-5 text-primary" />
          Commande rapide
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {products.map((product) => (
          <div
            key={product.id}
            className="flex items-center justify-between p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
          >
            <div className="flex items-center gap-3 flex-1">
              <span className="text-2xl">{product.icon}</span>
              <div>
                <p className="text-sm font-semibold">{product.name}</p>
                <p className="text-xs text-muted-foreground">{product.size}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-primary">{(product.price / 1000).toFixed(1)}K</span>
              <Button size="sm" className="h-8 w-8 p-0">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}

        <Link href="/client/order">
          <Button variant="secondary" className="w-full mt-4">
            Voir toutes les options
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}
