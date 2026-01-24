"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MoreHorizontal } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useAuth } from "@/components/auth-provider"
import { format } from "date-fns"

import { Order } from "@/lib/api-types"

import { AssignAgentDialog } from "@/components/orders/assign-agent-dialog"
import { useOrders } from "@/hooks/use-api"

export function OrdersTable() {
  const { orders, listOrders, updateOrderStatus, loading, error } = useOrders()
  const [assignDialogOpen, setAssignDialogOpen] = useState(false)
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null)

  useEffect(() => {
    listOrders()
  }, [listOrders])

  const handleUpdateStatus = async (orderId: number, status: string) => {
    try {
      await updateOrderStatus(orderId, status)
      await listOrders() // Refresh the list
    } catch (e) {
      console.error("Failed to update status", e)
    }
  }

  const openAssignDialog = (orderId: number) => {
    setSelectedOrderId(orderId)
    setAssignDialogOpen(true)
  }

  const formatDate = (dateStr: string | undefined) => {
    if (!dateStr) return "-"
    try {
      return format(new Date(dateStr), "dd MMM yyyy")
    } catch (e) {
      return dateStr
    }
  }

  if (loading && orders.length === 0) {
    return <div>Chargement...</div>
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Commandes en cours</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Articles</TableHead>
                  <TableHead>Agent</TableHead>
                  <TableHead>Livraison</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center">Aucune commande trouvée</TableCell>
                  </TableRow>
                ) : (
                  orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-sm font-semibold">CMD-{order.id}</TableCell>
                      <TableCell className="font-medium">{order.client_name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground w-[200px] truncate">
                        {typeof order.items === 'string' ? order.items : Array.isArray(order.items) ? order.items.map((i: any) => `${i.quantity}x ${i.name}`).join(', ') : JSON.stringify(order.items)}
                      </TableCell>
                      <TableCell>
                        {order.agent_id ? (
                          <span className="flex items-center gap-1 text-sm">
                            <span className="w-2 h-2 rounded-full bg-green-500"></span>
                            Agent #{order.agent_id}
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-sm italic">Non assigné</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col text-xs">
                          <span>{formatDate(order.delivery_date)}</span>
                          {order.eta && <span className="text-blue-600 font-medium">ETA: {order.eta}</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            order.status === "delivered" || order.status === "Livrée"
                              ? "default"
                              : order.status === "pending" || order.status === "En attente"
                                ? "secondary"
                                : order.status === "assigned" || order.status === "Assignée"
                                  ? "outline"
                                  : order.status === "cancelled" || order.status === "Annulée"
                                    ? "destructive"
                                    : "default"
                          }
                        >
                          {order.status === "pending" ? "En attente" :
                            order.status === "assigned" ? "Assignée" :
                              order.status === "in_transit" ? "En chemin" :
                                order.status === "delivered" ? "Livrée" :
                                  order.status === "cancelled" ? "Annulée" : order.status}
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
                              <a href={`/order/${order.id}`}>Voir détails</a>
                            </DropdownMenuItem>

                            {order.status === 'pending' && (
                              <DropdownMenuItem onClick={() => openAssignDialog(order.id)}>
                                Assigner agent
                              </DropdownMenuItem>
                            )}

                            {order.status === 'assigned' && (
                              <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, 'in_transit')}>
                                Marquer en chemin
                              </DropdownMenuItem>
                            )}

                            {order.status === 'in_transit' && (
                              <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, 'delivered')}>
                                Marquer livrée
                              </DropdownMenuItem>
                            )}

                            {order.status !== "delivered" && order.status !== "cancelled" && (
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => handleUpdateStatus(order.id, 'cancelled')}
                              >
                                Annuler
                              </DropdownMenuItem>
                            )}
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

      <AssignAgentDialog
        open={assignDialogOpen}
        onOpenChange={setAssignDialogOpen}
        orderId={selectedOrderId}
        onAssignSuccess={listOrders}
      />
    </>
  )
}
