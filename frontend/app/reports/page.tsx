"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DateRangePicker } from "@/components/dashboard/date-range-picker" // Mock or re-use existing
import { SalesReport } from "@/components/reports/sales-report"
import { AgentRanking } from "@/components/reports/agent-ranking"
import { ZoneHeatmap } from "@/components/reports/zone-heatmap"
import { ExportDialog } from "@/components/reports/export-dialog"
import { Button } from "@/components/ui/button"
import { Calendar } from "lucide-react"
import { apiClient } from "@/lib/api-client"

export default function ReportsPage() {
  const [stats, setStats] = useState({
    revenue: { total: 0, change_percent: 0 },
    deliveries: { completed: 0, change_percent: 0 },
    agent_performance: { success_rate: 0 },
    new_clients: { count: 0, change_percent: 0 }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await apiClient.getReportStats()
        setStats(data)
        setLoading(false)
      } catch (error) {
        console.error('Error fetching report stats:', error)
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-8 p-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Rapports & Statistiques</h1>
            <p className="text-muted-foreground">Analyses détaillées des performances, ventes et agents.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="w-[240px] justify-start text-left font-normal">
              <Calendar className="mr-2 h-4 w-4" />
              <span>Derniers 30 jours</span>
            </Button>
            <ExportDialog data={stats} />
          </div>
        </div>

        {/* Global Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Chiffre d'Affaires</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? "..." : `${stats.revenue.total.toLocaleString()} FCFA`}
              </div>
              <p className="text-xs text-muted-foreground">
                {loading ? "..." : `${stats.revenue.change_percent > 0 ? '+' : ''}${stats.revenue.change_percent}% par rapport au mois dernier`}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Livr. Complétées</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? "..." : `+${stats.deliveries.completed}`}
              </div>
              <p className="text-xs text-muted-foreground">
                {loading ? "..." : `${stats.deliveries.change_percent > 0 ? '+' : ''}${stats.deliveries.change_percent}% par rapport au mois dernier`}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Agent Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? "..." : `${stats.agent_performance.success_rate}%`}
              </div>
              <p className="text-xs text-muted-foreground">Taux de succès global</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Nouveaux Clients</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? "..." : `+${stats.new_clients.count}`}
              </div>
              <p className="text-xs text-muted-foreground">
                {loading ? "..." : `${stats.new_clients.change_percent > 0 ? '+' : ''}${stats.new_clients.change_percent}% par rapport au mois dernier`}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs Content */}
        <Tabs defaultValue="sales" className="space-y-4">
          <TabsList>
            <TabsTrigger value="sales">Ventes & Prévisions</TabsTrigger>
            <TabsTrigger value="agents">Agents & Ranking</TabsTrigger>
            <TabsTrigger value="zones">Zones & Cartes</TabsTrigger>
          </TabsList>

          <TabsContent value="sales" className="space-y-4">
            <SalesReport />
          </TabsContent>

          <TabsContent value="agents" className="space-y-4">
            <AgentRanking />
          </TabsContent>

          <TabsContent value="zones" className="space-y-4">
            <ZoneHeatmap />
          </TabsContent>
        </Tabs>

      </div>
    </DashboardLayout>
  )
}
