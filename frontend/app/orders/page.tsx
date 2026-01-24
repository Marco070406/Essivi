"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { OrdersTable } from "@/components/orders/orders-table"
import { CreateOrderDialog } from "@/components/orders/create-order-dialog"

export default function OrdersPage() {
  return (
    <DashboardLayout>
      <div className="flex-1 space-y-8 p-8">
        <div className="flex items-center justify-between space-y-2">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Commandes</h1>
            <p className="text-muted-foreground">Gestion et suivi des commandes clients</p>
          </div>
          <CreateOrderDialog />
        </div>

        <OrdersTable />
      </div>
    </DashboardLayout>
  )
}
