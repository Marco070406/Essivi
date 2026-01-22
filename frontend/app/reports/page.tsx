"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { ReportsGrid } from "@/components/reports/reports-grid"
import { AnalyticsChart } from "@/components/reports/analytics-chart"

export default function ReportsPage() {
  return (
    <DashboardLayout>
      <div className="flex-1 space-y-8 p-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Rapports & Statistiques</h1>
          <p className="text-muted-foreground">Analyse détaillée des performances et tendances</p>
        </div>

        <ReportsGrid />
        <AnalyticsChart />
      </div>
    </DashboardLayout>
  )
}
