"use client"

import { ClientLayout } from "@/components/client/client-layout"
import { OrderForm } from "@/components/client/order-form"

export default function OrderPage() {
  return (
    <ClientLayout>
      <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold">Nouvelle commande</h1>
        <OrderForm />
      </div>
    </ClientLayout>
  )
}
