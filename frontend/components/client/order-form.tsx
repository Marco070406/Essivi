"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { useOrders } from "@/hooks/use-api"
import { useAuth } from "@/components/auth-provider"
import { useRouter } from "next/navigation"

const products = [
  { id: 1, name: "Vitale 50L", price: 5000 },
  { id: 2, name: "Voltic 50L", price: 4500 },
  { id: 3, name: "Boisson 1.5L", price: 1500 },
]

export function OrderForm() {
  const { user } = useAuth()
  const { createOrder, loading } = useOrders()
  const router = useRouter()

  const [items, setItems] = useState<{ [key: number]: number }>({})
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [isUrgent, setIsUrgent] = useState(false)

  const total = Object.entries(items).reduce((sum, [productId, qty]) => {
    const product = products.find((p) => p.id === Number.parseInt(productId))
    return sum + (product?.price || 0) * qty
  }, 0)

  const handleSubmit = async () => {
    if (!user) return

    // Filter out zero quantities
    const orderItems = Object.entries(items)
      .filter(([_, qty]) => qty > 0)
      .map(([id, qty]) => {
        const p = products.find(p => p.id === Number(id))
        return { id, name: p?.name, quantity: qty, price: p?.price }
      })

    if (orderItems.length === 0) return

    try {
      await createOrder({
        client_id: user.id,
        items: orderItems,
        total_amount: total,
        delivery_address: user.location || "Adresse par défaut",
        delivery_date: date ? `${date}T${time || "00:00"}:00` : undefined,
      })
      router.push("/client/history")
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="space-y-4 pb-20">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Produits</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {products.map((product) => (
            <div key={product.id} className="flex items-center justify-between p-2 bg-muted rounded">
              <div className="flex-1">
                <p className="font-medium text-sm">{product.name}</p>
                <p className="text-xs text-muted-foreground">{product.price.toLocaleString()} FCFA</p>
              </div>
              <Input
                type="number"
                min="0"
                className="w-16 h-8"
                value={items[product.id] || 0}
                onChange={(e) => setItems({ ...items, [product.id]: Number.parseInt(e.target.value) || 0 })}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Livraison</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <Label className="text-xs">Date</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Heure préférée</Label>
            <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="urgent" checked={isUrgent} onCheckedChange={(val) => setIsUrgent(!!val)} />
            <Label htmlFor="urgent" className="text-xs">
              Livraison express
            </Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Résumé</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between py-2 border-b">
            <span className="text-sm">Sous-total</span>
            <span className="font-bold">{total.toLocaleString()} FCFA</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-sm">Frais de livraison</span>
            <span className="font-bold">Gratuit</span>
          </div>
          <div className="flex justify-between py-2 border-t text-base font-bold">
            <span>Total</span>
            <span className="text-secondary">{total.toLocaleString()} FCFA</span>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <Button
          className="w-full"
          size="lg"
          onClick={handleSubmit}
          disabled={loading || total === 0}
        >
          {loading ? "Traitement..." : "Confirmer la commande"}
        </Button>
        <Button
          variant="outline"
          className="w-full bg-transparent"
          onClick={() => router.back()}
        >
          Annuler
        </Button>
      </div>
    </div>
  )
}
