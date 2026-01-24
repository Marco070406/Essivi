"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, LineChart, Line, CartesianGrid } from "recharts"

import { useState, useEffect } from "react"
import { apiClient } from "@/lib/api-client"

export function SalesReport() {
    const [data, setData] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const result = await apiClient.getSalesComparison()
                setData(result)
            } catch (error) {
                console.error("Failed to fetch sales comparison:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    if (loading) {
        return <div className="h-[300px] flex items-center justify-center">Chargement des données...</div>
    }
    return (
        <div className="grid gap-6 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>Ventes vs Année Précédente</CardTitle>
                    <CardDescription>Comparaison mensuelle des revenus</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}k`} />
                                <Tooltip
                                    formatter={(value) => [`${value}k FCFA`, '']}
                                    cursor={{ fill: 'transparent' }}
                                />
                                <Legend />
                                <Bar dataKey="sales" name="Cette Année" fill="#2563eb" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="lastYear" name="Année Dernière" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Prévisions de Ventes</CardTitle>
                    <CardDescription>Tendances et projections futures</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}k`} />
                                <Tooltip formatter={(value) => [`${value}k FCFA`, '']} />
                                <Legend />
                                <Line type="monotone" dataKey="sales" name="Réel" stroke="#2563eb" strokeWidth={2} activeDot={{ r: 8 }} />
                                <Line type="monotone" dataKey="forecast" name="Prévision" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
