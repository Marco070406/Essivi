"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown } from "lucide-react"

const metrics = [
  { label: "Total livraisons", value: "2,847", change: "+12%", trend: "up" },
  { label: "Revenus totaux", value: "45,230,000 FCFA", change: "+8%", trend: "up" },
  { label: "Clients actifs", value: "156", change: "-2%", trend: "down" },
  { label: "Taux satisfaction", value: "94.5%", change: "+3%", trend: "up" },
]

export function ReportsGrid() {
  return (
    <div className="grid gap-4 md:grid-cols-4">
      {metrics.map((metric) => (
        <Card key={metric.label}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">{metric.label}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metric.value}</div>
            <div className="flex items-center gap-2 mt-2">
              {metric.trend === "up" ? (
                <TrendingUp className="w-4 h-4 text-success" />
              ) : (
                <TrendingDown className="w-4 h-4 text-destructive" />
              )}
              <span className={`text-xs font-medium ${metric.trend === "up" ? "text-success" : "text-destructive"}`}>
                {metric.change}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
