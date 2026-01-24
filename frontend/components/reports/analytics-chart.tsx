"use client"

import { useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { useDeliveries, useAgents } from "@/hooks/use-api"

export function AnalyticsChart() {
  const { deliveries, listDeliveries, loading: dLoading } = useDeliveries()
  const { agents, listAgents, loading: aLoading } = useAgents()

  useEffect(() => {
    listDeliveries()
    listAgents()
  }, [listDeliveries, listAgents])

  const chartData = useMemo(() => {
    // Group deliveries by agent
    const agentStats = agents.map(agent => {
      const agentDeliveries = deliveries.filter(d => d.agent_id === agent.id)
      const revenus = agentDeliveries.reduce((sum, d) => sum + (d.amount || 0), 0)

      return {
        agent: agent.name.split(' ')[0], // Use first name for space
        fullName: agent.name,
        livraisons: agentDeliveries.length,
        revenus: revenus
      }
    })

    // Sort by livraisons and take top 5
    return agentStats
      .sort((a, b) => b.livraisons - a.livraisons)
      .slice(0, 5)
  }, [deliveries, agents])

  if (dLoading || aLoading) {
    return <Card className="animate-pulse">
      <CardHeader><div className="h-6 bg-muted w-1/3 rounded"></div></CardHeader>
      <CardContent><div className="h-[300px] bg-muted rounded"></div></CardContent>
    </Card>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Performance par agent (Top 5)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="agent" />
            <YAxis yAxisId="left" orientation="left" stroke="var(--chart-1)" />
            <YAxis yAxisId="right" orientation="right" stroke="var(--chart-2)" />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
              }}
              formatter={(value, name) => [
                name === "revenus" ? `${value.toLocaleString()} FCFA` : value,
                name === "livraisons" ? "Livraisons" : "Revenus"
              ]}
            />
            <Legend />
            <Bar yAxisId="left" dataKey="livraisons" name="livraisons" fill="var(--chart-1)" />
            <Bar yAxisId="right" dataKey="revenus" name="revenus" fill="var(--chart-2)" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
