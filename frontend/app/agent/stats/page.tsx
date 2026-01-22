"use client"

import { AgentTourLayout } from "@/components/agent/agent-tour-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

const weeklyData = [
  { day: "Lun", deliveries: 10 },
  { day: "Mar", deliveries: 12 },
  { day: "Mer", deliveries: 9 },
  { day: "Jeu", deliveries: 14 },
  { day: "Ven", deliveries: 16 },
  { day: "Sam", deliveries: 8 },
  { day: "Dim", deliveries: 7 },
]

export default function StatsPage() {
  return (
    <AgentTourLayout>
      <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold">Statistiques</h1>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Semaine actuelle</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="deliveries" fill="var(--chart-1)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">KPIs du mois</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between py-2 border-b">
              <span className="text-sm">Livraisons totales</span>
              <span className="font-bold">156</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-sm">Revenus générés</span>
              <span className="font-bold">5.2M FCFA</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-sm">Distance parcourue</span>
              <span className="font-bold">245 km</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-sm">Taux de satisfaction</span>
              <span className="font-bold">96%</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </AgentTourLayout>
  )
}
