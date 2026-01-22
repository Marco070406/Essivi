"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { AgentsTable } from "@/components/agents/agents-table"
import { AddAgentDialog } from "@/components/agents/add-agent-dialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default function AgentsPage() {
  const [open, setOpen] = useState(false)

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-8 p-8">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Agents commerciaux</h1>
            <p className="text-muted-foreground">Gestion des agents et de leurs performances</p>
          </div>
          <Button onClick={() => setOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Ajouter un agent
          </Button>
        </div>

        <AgentsTable />
        <AddAgentDialog open={open} onOpenChange={setOpen} />
      </div>
    </DashboardLayout>
  )
}
