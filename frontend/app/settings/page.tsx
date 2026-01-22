"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { SettingsForm } from "@/components/settings/settings-form"

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="flex-1 space-y-8 p-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Paramètres</h1>
          <p className="text-muted-foreground">Configuration de la plateforme ESSIVI</p>
        </div>

        <SettingsForm />
      </div>
    </DashboardLayout>
  )
}
