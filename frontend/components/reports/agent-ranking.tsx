"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Trophy, TrendingUp, Clock } from "lucide-react"

import { useState, useEffect } from "react"
import { apiClient } from "@/lib/api-client"

export function AgentRanking() {
    const [agents, setAgents] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const result = await apiClient.getAgentPerformanceRanking()
                setAgents(result)
            } catch (error) {
                console.error("Failed to fetch agent ranking:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    if (loading) {
        return <div className="h-[300px] flex items-center justify-center">Chargement du classement...</div>
    }
    return (
        <div className="grid gap-6 lg:grid-cols-3">
            {/* Podium - Top 3 */}
            <Card className="col-span-1 border-primary bg-muted">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-yellow-500" />
                        Top Performers
                    </CardTitle>
                    <CardDescription>Les meilleurs agents du mois</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col gap-6 mt-4">
                        {agents.slice(0, 3).map((agent, index) => (
                            <div key={agent.id} className="flex items-center gap-4">
                                <div className={`
                                w-8 h-8 rounded-full flex items-center justify-center font-bold text-white
                                ${index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : 'bg-orange-500'}
                             `}>
                                    #{index + 1}
                                </div>
                                <div className="flex-1">
                                    <div className="font-semibold">{agent.name}</div>
                                    <div className="text-sm text-muted-foreground">{agent.sales.toLocaleString()} FCFA</div>
                                </div>
                                <Badge variant="outline" className="bg-background">
                                    {agent.deliveries} livr.
                                </Badge>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Detailed Table */}
            <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle>Classement Général</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50px]">Rang</TableHead>
                                <TableHead>Agent</TableHead>
                                <TableHead>Chiffre d'affaires</TableHead>
                                <TableHead>Livraisons</TableHead>
                                <TableHead>Ponctualité</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {agents.map((agent, index) => (
                                <TableRow key={agent.id}>
                                    <TableCell className="font-medium">#{index + 1}</TableCell>
                                    <TableCell>{agent.name}</TableCell>
                                    <TableCell className="font-bold">{agent.sales.toLocaleString()} FCFA</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <TrendingUp className="w-3 h-3 text-green-500" />
                                            {agent.deliveries}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className={`flex items-center gap-1 ${agent.punctuality >= 95 ? 'text-green-600' : agent.punctuality >= 90 ? 'text-orange-600' : 'text-red-600'}`}>
                                            <Clock className="w-3 h-3" />
                                            {agent.punctuality}%
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
