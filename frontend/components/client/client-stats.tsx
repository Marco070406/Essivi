"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ShoppingCart, TrendingUp, CreditCard, Star } from "lucide-react"

interface ClientStatsProps {
    stats: {
        totalOrders: number
        averageBasket: number
        frequency: string // e.g. "2 / mois"
        credit: number
        rating: number
    }
}

export function ClientStats({ stats }: ClientStatsProps) {
    const statItems = [
        {
            title: "Commandes totales",
            value: stats.totalOrders.toString(),
            icon: ShoppingCart,
            color: "text-blue-600",
            bg: "bg-blue-100 dark:bg-blue-900/20",
        },
        {
            title: "Panier moyen",
            value: `${stats.averageBasket.toLocaleString()} FCFA`,
            icon: TrendingUp,
            color: "text-green-600",
            bg: "bg-green-100 dark:bg-green-900/20",
        },
        {
            title: "Solde crédit",
            value: `${stats.credit.toLocaleString()} FCFA`,
            icon: CreditCard,
            color: stats.credit > 0 ? "text-red-600" : "text-gray-600",
            bg: stats.credit > 0 ? "bg-red-100 dark:bg-red-900/20" : "bg-gray-100 dark:bg-gray-900/20",
        },
        {
            title: "Note client",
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
