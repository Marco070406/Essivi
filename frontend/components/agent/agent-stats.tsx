"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Truck, DollarSign, Clock, Star } from "lucide-react"

interface AgentStatsProps {
    stats: {
        deliveries: number
        revenue: number
        punctuality: string
        rating: number
    }
}

export function AgentStats({ stats }: AgentStatsProps) {
    const statItems = [
        {
            title: "Livraisons totales",
            value: stats.deliveries.toString(),
            icon: Truck,
            color: "text-blue-600",
            bg: "bg-blue-100 dark:bg-blue-900/20",
        },
        {
            title: "Revenu généré",
            value: `${stats.revenue.toLocaleString()} FCFA`,
            icon: DollarSign,
            color: "text-green-600",
            bg: "bg-green-100 dark:bg-green-900/20",
        },
        {
            title: "Taux de ponctualité",
            value: stats.punctuality,
            icon: Clock,
            color: "text-orange-600",
            bg: "bg-orange-100 dark:bg-orange-900/20",
        },
        {
            title: "Note moyenne",
            value: `${stats.rating}/5`,
            icon: Star,
            color: "text-yellow-600",
            bg: "bg-yellow-100 dark:bg-yellow-900/20",
        },
    ]

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {statItems.map((item) => {
                const Icon = item.icon
                return (
                    <Card key={item.title}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
                            <div className={`p-2 rounded-full ${item.bg}`}>
                                <Icon className={`w-4 h-4 ${item.color}`} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{item.value}</div>
                        </CardContent>
                    </Card>
                )
            })}
        </div>
    )
}
