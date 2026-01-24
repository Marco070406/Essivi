"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MoreHorizontal } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useAuth } from "@/components/auth-provider"

import { useAgents } from "@/hooks/use-api"
import { AddAgentDialog } from "@/components/agents/add-agent-dialog"

export function AgentsTable() {
  const { agents, listAgents, updateAgent, loading, error } = useAgents()
  const [editingAgent, setEditingAgent] = useState<any>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)

  useEffect(() => {
    listAgents()
  }, [listAgents])

  const handleEdit = (agent: any) => {
    setEditingAgent(agent)
    setEditDialogOpen(true)
  }

  const handleDeactivate = async (agentId: number) => {
    if (!confirm("Êtes-vous sûr de vouloir désactiver cet agent ?")) return

    try {
      await updateAgent(agentId, { status: 'inactive' })
      // listAgents() is not needed because updateAgent updates local state
    } catch (err) {
      console.error("Failed to deactivate agent", err)
      alert("Erreur lors de la désactivation de l'agent")
    }
  }

  if (loading && agents.length === 0) {
    return <div>Chargement...</div>
  }

  if (error) {
    return <div className="text-destructive p-4 text-center">Erreur: {error}</div>
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Liste des agents</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">ID</TableHead>
                  <TableHead>Nom</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Tricycle</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Livraisons</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {agents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center">Aucun agent trouvé</TableCell>
                  </TableRow>
                ) : (
                  agents.map((agent) => (
                    <TableRow key={agent.id}>
                      <TableCell className="font-mono text-xs">#{agent.id}</TableCell>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-primary">
                            {agent.name.charAt(0)}
                          </div>
                          {agent.name}
                        </div>
                      </TableCell>
                      <TableCell>{agent.phone}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{agent.email}</TableCell>
                      <TableCell className="font-mono">{agent.tricycle_id || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={agent.status === "active" || agent.status === "Actif" ? "default" : "secondary"}>
                          {agent.status || "Inconnu"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center font-medium">{agent.role}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <a href={`/agent/${agent.id}`}>Voir profil</a>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEdit(agent)}>
                              Éditer
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => handleDeactivate(agent.id)}
                            >
                              Désactiver
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <AddAgentDialog
        open={editDialogOpen}
        onOpenChange={(open) => {
          setEditDialogOpen(open)
          if (!open) setEditingAgent(null)
        }}
        agentToEdit={editingAgent}
      />
    </>
  )
}
