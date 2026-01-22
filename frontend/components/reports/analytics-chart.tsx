"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

const data = [
  { agent: "M. Diallo", livraisons: 156, revenus: 5200000 },
  { agent: "A. Seck", livraisons: 142, revenus: 4800000 },
  { agent: "O. Ba", livraisons: 89, revenus: 2900000 },
  { agent: "F. Ndiaye", livraisons: 178, revenus: 6100000 },
  { agent: "M. Cissé", livraisons: 165, revenus: 5600000 },
]

export function AnalyticsChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Performance par agent (Ce mois)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="agent" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
              }}
            />
            <Legend />
            <Bar yAxisId="left" dataKey="livraisons" fill="var(--chart-1)" />
            <Bar yAxisId="right" dataKey="revenus" fill="var(--chart-2)" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
