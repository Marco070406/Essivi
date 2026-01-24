"use client"

import ProtectedRoute from "@/components/protected-route"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { StatsGrid } from "@/components/dashboard/stats-grid"
import { RecentDeliveries } from "@/components/dashboard/recent-deliveries"
import { LiveMap } from "@/components/dashboard/live-map"
import { PerformanceChart } from "@/components/dashboard/performance-chart"
import { KPISection } from "@/components/dashboard/kpi-section"

export default function Home() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="flex-1 space-y-8 p-8">
          <DashboardHeader />
          <StatsGrid />

          <div className="grid gap-6 md:grid-cols-3">
            <div className="md:col-span-2">
              <PerformanceChart />
            </div>
            <div>
              <LiveMap />
            </div>
          </div>

          <KPISection />

          <RecentDeliveries />
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
