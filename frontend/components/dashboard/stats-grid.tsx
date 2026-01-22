"use client"

import { TrendingUp, Users, Truck, DollarSign } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const stats = [
  {
    title: "Agents actifs",
    value: "24",
    change: "+2",
    icon: Users,
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  {
    title: "Livraisons aujourd'hui",
    value: "127",
    change: "+15%",
    icon: Truck,
    color: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  },
  {
    title: "Commandes en attente",
    value: "8",
    change: "-3",
    icon: TrendingUp,
    color: "bg-green-500/10 text-green-600 dark:text-green-400",
  },
  {
    title: "Revenus du jour",
    value: "45,320 FCFA",
    change: "+8%",
    icon: DollarSign,
    color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  },
]

export function StatsGrid() {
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
              <p className="text-xs text-success mt-1">{stat.change} par rapport à hier</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
