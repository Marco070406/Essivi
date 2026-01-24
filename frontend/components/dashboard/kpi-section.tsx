"use client"

import { useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { useDeliveries, useOrders, useAgents } from "@/hooks/use-api"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts"

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export function KPISection() {
    const { deliveries, listDeliveries } = useDeliveries()
    const { orders, listOrders } = useOrders()
    const { agents, listAgents } = useAgents()

    useEffect(() => {
        listDeliveries()
        listOrders()
        listAgents()
    }, [listDeliveries, listOrders, listAgents])

    // 1. Delivery Rate (Livrée vs Autres)
    const deliveryRateData = useMemo(() => {
        const delivered = deliveries.filter(d => d.status === 'completed' || d.status === 'Livrée').length
        const failed = deliveries.filter(d => d.status === 'failed' || d.status === 'Échouée').length
        const others = deliveries.length - delivered - failed

        return [
            { name: 'Livrées', value: delivered },
            { name: 'Échouées', value: failed },
            { name: 'En cours', value: others },
        ].filter(i => i.value > 0)
    }, [deliveries])

    // 2. Top Zones (Mocked based on Clients for now, ideally strictly from Delivery addresses)
    const topZonesData = useMemo(() => {
        // In a real app, we would group deliveries by neighborhood/zone
        // For now, let's mock some data or use client locations if available
        const zones: Record<string, number> = {}
        orders.forEach(o => {
            // Assuming address is like "Zone, Detail" or just "Zone"
            const zone = o.delivery_address?.split(',')[0].trim() || "Inconnue"
            zones[zone] = (zones[zone] || 0) + 1
        })

        return Object.entries(zones)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 5)
    }, [orders])

    // 3. Peak Hours
    const peakHoursData = useMemo(() => {
        const hours = Array(24).fill(0)
        deliveries.forEach(d => {
            if (d.created_at) {
                const hour = new Date(d.created_at).getHours()
                hours[hour]++
            }
        })

        // Return only hours with activity or range 6am-10pm
        return hours.map((count, hour) => ({
            hour: `${hour}h`,
            count
        })).filter((_, i) => i >= 6 && i <= 22)
    }, [deliveries])

    // 4. Agent Performance (Top 5 by Deliveries)
    const agentPerformance = useMemo(() => {
        const stats: Record<number, { name: string, count: number, revenue: number }> = {}

        deliveries.forEach(d => {
            if (!stats[d.agent_id]) {
                // Find agent name
                const agentName = d.agent_name || agents.find(a => a.id === d.agent_id)?.name || `Agent ${d.agent_id}`
                stats[d.agent_id] = { name: agentName, count: 0, revenue: 0 }
            }
            stats[d.agent_id].count++
            stats[d.agent_id].revenue += (d.amount || 0)
        })

        return Object.values(stats)
            .sort((a, b) => b.count - a.count)
            .slice(0, 5)
    }, [deliveries, agents])

    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7 mt-6">

            {/* Taux de Livraison - Pie Chart */}
            <Card className="col-span-2">
                <CardHeader>
                    <CardTitle>Taux de Livraison</CardTitle>
                    <CardDescription>Répartition des statuts</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={deliveryRateData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {deliveryRateData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex justify-center gap-4 text-sm mt-4">
                        {deliveryRateData.map((entry, index) => (
                            <div key={entry.name} className="flex items-center gap-1">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                                <span>{entry.name}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Heures de Pointe - Bar Chart */}
            <Card className="col-span-3">
                <CardHeader>
                    <CardTitle>Heures de Pointe</CardTitle>
                    <CardDescription>Volume de livraisons par heure</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={peakHoursData}>
                                <XAxis dataKey="hour" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip cursor={{ fill: 'transparent' }} />
                                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* Top Zones & Agents - Lists */}
            <Card className="col-span-2">
                <CardHeader>
                    <CardTitle>Performance & Zones</CardTitle>
                    <CardDescription>Top agents et zones livrées</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <h4 className="text-sm font-semibold mb-2">Top Agents</h4>
                        <div className="space-y-2">
                            {agentPerformance.map((agent, i) => (
                                <div key={i} className="flex items-center justify-between text-sm">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-primary">
                                            {i + 1}
                                        </div>
                                        <span>{agent.name}</span>
                                    </div>
                                    <span className="font-medium">{agent.count} livr.</span>
                                </div>
                            ))}
                            {agentPerformance.length === 0 && <p className="text-muted-foreground text-xs">Aucune donnée</p>}
                        </div>
                    </div>

                    <div>
                        <h4 className="text-sm font-semibold mb-2">Zones les plus livrées</h4>
                        <div className="space-y-2">
                            {topZonesData.map((zone, i) => (
                                <div key={i} className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">{zone.name}</span>
                                    <div className="w-full max-w-[100px] h-2 bg-muted rounded-full overflow-hidden ml-2">
                                        <div
                                            className="h-full bg-secondary"
                                            style={{ width: `${(zone.value / (topZonesData[0]?.value || 1)) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                            {topZonesData.length === 0 && <p className="text-muted-foreground text-xs">Aucune donnée</p>}
                        </div>
                    </div>
                </CardContent>
            </Card>

        </div>
    )
}
