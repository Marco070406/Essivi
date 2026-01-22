"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { DeliveriesTable } from "@/components/deliveries/deliveries-table"

export default function DeliveriesPage() {
  return (
    <DashboardLayout>
      <div className="flex-1 space-y-8 p-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Livraisons</h1>
          <p className="text-muted-foreground">Suivi complet de toutes les livraisons</p>
        </div>

        <DeliveriesTable />
      </div>
    </DashboardLayout>
  )
}
