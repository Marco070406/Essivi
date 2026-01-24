"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MoreHorizontal } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useAuth } from "@/components/auth-provider"

import { useClients } from "@/hooks/use-api"
import { Client } from "@/lib/api-types"
import { AddClientDialog } from "@/components/clients/add-client-dialog"

export function ClientsTable() {
  const { clients, listClients, updateClient, loading, error } = useClients()
  const [editingClient, setEditingClient] = useState<any>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)

  useEffect(() => {
    listClients()
  }, [listClients])

  const handleDeactivate = async (client: any) => {
    if (confirm(`Désactiver le client ${client.name} ?`)) {
      try {
        await updateClient(client.id, { status: 'inactive' })
      } catch (err) {
        console.error("Failed to deactivate client", err)
      }
    }
  }

  if (loading) {
    return <div>Chargement...</div>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Liste des clients</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Code</TableHead>
                <TableHead>Point de vente</TableHead>
                <TableHead>Responsable</TableHead>
                <TableHead>Téléphone</TableHead>
                <TableHead>Adresse</TableHead>
                <TableHead>GPS</TableHead>
                <TableHead>Crédit</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center">Aucun client trouvé</TableCell>
                </TableRow>
              ) : (
                clients.map((client) => (
                  <TableRow key={client.id}>
                    <TableCell className="font-mono text-xs">{client.code || `CLT-${client.id.toString().padStart(3, '0')}`}</TableCell>
                    <TableCell className="font-medium">{client.name}</TableCell>
                    <TableCell>{client.contact_person || "-"}</TableCell>
                    <TableCell>{client.phone}</TableCell>
                    <TableCell className="text-sm max-w-[200px] truncate">{client.location || "Non renseigné"}</TableCell>
                    <TableCell>
                      {client.latitude && client.longitude ? (
                        <Badge variant="outline" className="text-xs">
                          {client.latitude.toFixed(4)}, {client.longitude.toFixed(4)}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-xs">-</span>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{Number(client.credit || 0).toLocaleString()} XOF</TableCell>
                    <TableCell>
                      <Badge variant={client.status === "active" || client.status === "Actif" ? "default" : "secondary"}>
                        {client.status || "Actif"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <a href={`/client/${client.id}`}>Voir profil</a>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            setEditingClient(client)
                            setEditDialogOpen(true)
                          }}>
                            Éditer
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <a href={`/client/${client.id}`}>Historique</a>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDeactivate(client)}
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

      <AddClientDialog
        open={editDialogOpen}
        onOpenChange={(open) => {
          setEditDialogOpen(open)
          if (!open) setEditingClient(null)
        }}
        clientToEdit={editingClient}
      />
    </Card>
  )
}
