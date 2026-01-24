"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { GeneralSettings } from "@/components/settings/general-settings"
import { DeliverySettings } from "@/components/settings/delivery-settings"
import { AlertSettings } from "@/components/settings/alert-settings"
import { UsersTable } from "@/components/settings/users-table"
import { RolesMatrix } from "@/components/settings/roles-matrix"
import { ActivityLogs } from "@/components/settings/activity-logs"
import { ConnectionLogs } from "@/components/settings/connection-logs"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="flex-1 space-y-8 p-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Paramètres</h1>
          <p className="text-muted-foreground">Configuration de la plateforme ESSIVI</p>
        </div>

        <Tabs defaultValue="general" className="space-y-4">
          <TabsList>
            <TabsTrigger value="general">Général</TabsTrigger>
            <TabsTrigger value="operations">Opérations</TabsTrigger>
            <TabsTrigger value="users">Utilisateurs</TabsTrigger>
            <TabsTrigger value="roles">Rôles & Permissions</TabsTrigger>
            <TabsTrigger value="audit">Audit & Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="general">
            <GeneralSettings />
          </TabsContent>

          <TabsContent value="operations" className="space-y-4">
            <DeliverySettings />
            <AlertSettings />
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <UsersTable />
          </TabsContent>

          <TabsContent value="roles" className="space-y-4">
            <RolesMatrix />
          </TabsContent>

          <TabsContent value="audit" className="space-y-4">
            <Tabs defaultValue="connections" className="w-full">
              <TabsList className="w-full justify-start rounded-none border-b bg-muted/5 p-0">
                <TabsTrigger
                  value="connections"
                  className="relative h-9 rounded-none border-b-2 border-transparent px-4 pb-3 pt-2 font-semibold text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
                >
                  Connexions
                </TabsTrigger>
                <TabsTrigger
                  value="activity"
                  className="relative h-9 rounded-none border-b-2 border-transparent px-4 pb-3 pt-2 font-semibold text-muted-foreground shadow-none transition-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
                >
                  Activités
                </TabsTrigger>
              </TabsList>
              <TabsContent value="connections" className="mt-4">
                <ConnectionLogs />
              </TabsContent>
              <TabsContent value="activity" className="mt-4">
                <ActivityLogs />
              </TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
