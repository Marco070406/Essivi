"use client"

import { ClientLayout } from "@/components/client/client-layout"
import { ClientDashboard } from "@/components/client/client-dashboard"
import { QuickOrderWidget } from "@/components/client/quick-order-widget"
import { OrderTracking } from "@/components/client/order-tracking"
import { LastOrders } from "@/components/client/last-orders"

export default function ClientPage() {
  return (
    <ClientLayout>
      <div className="p-4 space-y-6">
        <ClientDashboard />
        <QuickOrderWidget />
        <OrderTracking />
        <LastOrders />
      </div>
    </ClientLayout>
  )
}
