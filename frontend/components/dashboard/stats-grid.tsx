"use client"

import { useEffect } from "react"
import { TrendingUp, Users, Truck, DollarSign } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAgents, useOrders, useDeliveries } from "@/hooks/use-api"
import { isToday } from "date-fns"

export function StatsGrid() {
  const { agents, listAgents } = useAgents()
  const { orders, listOrders } = useOrders()
  const { deliveries, listDeliveries } = useDeliveries()

  useEffect(() => {
    listAgents()
    listOrders()
    listDeliveries()
  }, [listAgents, listOrders, listDeliveries])

  const activeAgents = agents.filter(a => a.status === 'active' || a.status === 'Actif').length
  const todayDeliveries = deliveries.filter(d => d.created_at && isToday(new Date(d.created_at))).length
  const todayQuantity = orders
    .filter(o => (o.status === 'delivered' || o.status === 'Livrée') && o.updated_at && isToday(new Date(o.updated_at)))
    .reduce((sum, order) => {
      if (Array.isArray(order.items)) {
        return sum + order.items.reduce((acc: number, item: any) => acc + (typeof item === 'object' ? (item.quantity || 0) : 1), 0)
      }
      return sum
    }, 0)

  const todayRevenue = deliveries
    .filter(d => d.created_at && isToday(new Date(d.created_at)))
    .reduce((sum, d) => sum + (d.amount || 0), 0)

  const stats = [
    {
      title: "Agents actifs",
      value: activeAgents.toString(),
      change: "+2", // Simulation pour le moment
      icon: Users,
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      title: "Livraisons aujourd'hui",
      value: todayDeliveries.toString(),
      change: "+15%",
      icon: Truck,
      color: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    },
    {
      title: "Quantité livrée",
      value: `${todayQuantity} L`,
      change: "+12%",
      icon: TrendingUp,
      color: "bg-green-500/10 text-green-600 dark:text-green-400",
    },
    {
      title: "Revenus du jour",
      value: `${todayRevenue.toLocaleString()} FCFA`,
      change: "+8%",
      icon: DollarSign,
      color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">Données en temps réel</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
