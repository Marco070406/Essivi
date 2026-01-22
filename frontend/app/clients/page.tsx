"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { ClientsTable } from "@/components/clients/clients-table"
import { AddClientDialog } from "@/components/clients/add-client-dialog"

export default function ClientsPage() {
  return (
    <DashboardLayout>
      <div className="flex-1 space-y-8 p-8">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Clients</h1>
            <p className="text-muted-foreground">Gestion des clients et des points de distribution</p>
          </div>
          <AddClientDialog />
        </div>

        <ClientsTable />
      </div>
    </DashboardLayout>
  )
}
