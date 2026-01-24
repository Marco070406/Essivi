"use client"

import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useDeliveries } from "@/hooks/use-api"
import { format } from "date-fns"

export function RecentDeliveries() {
  const { deliveries, listDeliveries, loading } = useDeliveries()

  useEffect(() => {
    listDeliveries()
  }, [listDeliveries])

  if (loading && deliveries.length === 0) {
    return <div>Chargement...</div>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Livraisons récentes</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Montant</TableHead>
                <TableHead>Date & Heure</TableHead>
                <TableHead>Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deliveries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">Aucune livraison trouvée</TableCell>
                </TableRow>
              ) : (
                deliveries.slice(0, 10).map((delivery) => (
                  <TableRow key={delivery.id}>
                    <TableCell className="font-mono text-sm">DLV-{delivery.id}</TableCell>
                    <TableCell>{delivery.agent_name || `Agent ${delivery.agent_id}`}</TableCell>
                    <TableCell>{delivery.client_name || `Client ${delivery.client_id}`}</TableCell>
                    <TableCell className="font-medium">{(delivery.amount || 0).toLocaleString()} FCFA</TableCell>
                    <TableCell>
                      {delivery.created_at ? format(new Date(delivery.created_at), "dd/MM HH:mm") : "-"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          delivery.status === "completed" || delivery.status === "Livrée"
                            ? "default"
                            : delivery.status === "in_transit" || delivery.status === "En cours"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {delivery.status === "completed" ? "Terminée" :
                          delivery.status === "in_transit" ? "En cours" :
                            delivery.status === "pending" ? "En attente" :
                              delivery.status === "failed" ? "Échouée" : delivery.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
