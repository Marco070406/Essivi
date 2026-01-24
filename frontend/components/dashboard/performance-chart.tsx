"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { useDeliveries } from "@/hooks/use-api"
import { format, subDays, isSameDay, subMonths, isSameMonth } from "date-fns"
import { fr } from "date-fns/locale"

export function PerformanceChart() {
  const { deliveries, listDeliveries } = useDeliveries()
  const [range, setRange] = useState("week") // week, month, year

  useEffect(() => {
    listDeliveries()
  }, [listDeliveries])

  const chartData = useMemo(() => {
    if (range === "week") {
      const days = Array.from({ length: 7 }, (_, i) => subDays(new Date(), 6 - i))
      return days.map(day => {
        const dayDeliveries = deliveries.filter(d => d.created_at && isSameDay(new Date(d.created_at), day))
        const revenus = dayDeliveries.reduce((sum, d) => sum + (d.amount || 0), 0)
        return {
          name: format(day, "EEE", { locale: fr }),
          livraisons: dayDeliveries.length,
          revenus: revenus
        }
      })
    } else if (range === "month") {
      const days = Array.from({ length: 30 }, (_, i) => subDays(new Date(), 29 - i))
      return days.map(day => {
        const dayDeliveries = deliveries.filter(d => d.created_at && isSameDay(new Date(d.created_at), day))
        const revenus = dayDeliveries.reduce((sum, d) => sum + (d.amount || 0), 0)
        return {
          name: format(day, "dd/MM", { locale: fr }),
          livraisons: dayDeliveries.length,
          revenus: revenus
        }
      })
    } else {
      // Year view - group by month
      const months = Array.from({ length: 12 }, (_, i) => subMonths(new Date(), 11 - i))
      return months.map(month => {
        const monthDeliveries = deliveries.filter(d => d.created_at && isSameMonth(new Date(d.created_at), month))
        const revenus = monthDeliveries.reduce((sum, d) => sum + (d.amount || 0), 0)
        return {
          name: format(month, "MMM", { locale: fr }),
          livraisons: monthDeliveries.length,
          revenus: revenus
        }
      })
    }
  }, [deliveries, range])

  return (
    <Card className="col-span-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Performance et Revenus</CardTitle>
            <CardDescription>Analyse des livraisons et du chiffre d'affaires</CardDescription>
          </div>
          <Tabs defaultValue="week" className="w-[400px]" onValueChange={setRange}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="week">Semaine</TabsTrigger>
              <TabsTrigger value="month">Mois</TabsTrigger>
              <TabsTrigger value="year">Année</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis yAxisId="left" orientation="left" stroke="#2563eb" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="#16a34a" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val / 1000}k`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  borderColor: "hsl(var(--border))",
                }}
              />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="livraisons" name="Livraisons" stroke="#2563eb" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
              <Line yAxisId="right" type="monotone" dataKey="revenus" name="Revenus (FCFA)" stroke="#16a34a" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
