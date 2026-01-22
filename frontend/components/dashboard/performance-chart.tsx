"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

const data = [
  { jour: "Lun", livraisons: 120, revenus: 42000 },
  { jour: "Mar", livraisons: 132, revenus: 45000 },
  { jour: "Mer", livraisons: 101, revenus: 38000 },
  { jour: "Jeu", livraisons: 145, revenus: 52000 },
  { jour: "Ven", livraisons: 156, revenus: 58000 },
  { jour: "Sam", livraisons: 98, revenus: 35000 },
  { jour: "Dim", livraisons: 85, revenus: 30000 },
]

export function PerformanceChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Performance de la semaine</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="jour" />
            <YAxis />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
              }}
            />
            <Legend />
            <Line type="monotone" dataKey="livraisons" stroke="var(--chart-1)" strokeWidth={2} dot={{ r: 4 }} />
            <Line type="monotone" dataKey="revenus" stroke="var(--chart-2)" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
