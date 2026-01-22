"use client"

import ProtectedRoute from "@/components/protected-route"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { StatsGrid } from "@/components/dashboard/stats-grid"
import { RecentDeliveries } from "@/components/dashboard/recent-deliveries"
import { DeliveryMap } from "@/components/dashboard/delivery-map"
import { PerformanceChart } from "@/components/dashboard/performance-chart"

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
              <DeliveryMap />
            </div>
          </div>

          <RecentDeliveries />
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
