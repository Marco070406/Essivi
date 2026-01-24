"use client"

import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Users, Truck, DollarSign, BarChart } from "lucide-react"
import { useDeliveries, useClients, useOrders } from "@/hooks/use-api"

export function ReportsGrid() {
  const { deliveries, listDeliveries, loading: dLoading } = useDeliveries()
  const { clients, listClients, loading: cLoading } = useClients()
  const { orders, listOrders, loading: oLoading } = useOrders()

  useEffect(() => {
    listDeliveries()
    listClients()
    listOrders()
  }, [listDeliveries, listClients, listOrders])

  const totalDeliveries = deliveries.length
  const totalRevenue = deliveries.reduce((sum, d) => sum + (d.amount || 0), 0)
  const activeClients = clients.filter(c => c.status === 'active' || c.status === 'Actif').length
  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'En attente' || o.status === 'En cours').length

  const metrics = [
    {
      label: "Total livraisons",
      value: totalDeliveries.toLocaleString(),
      icon: Truck,
      color: "text-blue-600",
      bg: "bg-blue-100"
    },
    {
      label: "Revenus totaux",
      value: `${totalRevenue.toLocaleString()} FCFA`,
      icon: DollarSign,
      color: "text-green-600",
      bg: "bg-green-100"
    },
    {
      label: "Clients actifs",
      value: activeClients.toLocaleString(),
      icon: Users,
      color: "text-purple-600",
      bg: "bg-purple-100"
    },
    {
      label: "Commandes en attente",
      value: pendingOrders.toLocaleString(),
      icon: BarChart,
      color: "text-amber-600",
      bg: "bg-amber-100"
    },
  ]

  if (dLoading || cLoading || oLoading) {
    return <div className="grid gap-4 md:grid-cols-4">
      {[1, 2, 3, 4].map(i => (
        <Card key={i} className="animate-pulse">
          <CardHeader className="pb-3 h-10 bg-muted mb-2 rounded"></CardHeader>
          <CardContent className="h-20 bg-muted rounded"></CardContent>
        </Card>
      ))}
    </div>
  }

  return (
    <div className="grid gap-4 md:grid-cols-4">
      {metrics.map((metric) => {
        const Icon = metric.icon
        return (
          <Card key={metric.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{metric.label}</CardTitle>
              <div className={`p-2 rounded-lg ${metric.bg} ${metric.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
              <p className="text-xs text-muted-foreground mt-1">Données en temps réel</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
