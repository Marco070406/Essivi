"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin } from "lucide-react"

const deliveries = [
  {
    id: "DLV-001",
    agent: "Mamadou Diallo",
    client: "Boutique Centrale",
    date: "09 Dec 2025",
    time: "10:30",
    amount: "15,500 FCFA",
    status: "Livrée",
  },
  {
    id: "DLV-002",
    agent: "Awa Seck",
    client: "Kiosque Marché",
    date: "09 Dec 2025",
    time: "11:15",
    amount: "22,000 FCFA",
    status: "En cours",
  },
  {
    id: "DLV-003",
    agent: "Ousmane Ba",
    client: "Restaurant",
    date: "09 Dec 2025",
    time: "09:45",
    amount: "18,750 FCFA",
    status: "Livrée",
  },
  {
    id: "DLV-004",
    agent: "Fatou Ndiaye",
    client: "Supermarché Mini",
    date: "09 Dec 2025",
    time: "12:00",
    amount: "32,000 FCFA",
    status: "Livrée",
  },
  {
    id: "DLV-005",
    agent: "Moussa Cissé",
    client: "Dépôt Zone A",
    date: "09 Dec 2025",
    time: "13:20",
    amount: "28,500 FCFA",
    status: "En attente",
  },
  {
    id: "DLV-006",
    agent: "Mamadou Diallo",
    client: "Boutique 2",
    date: "09 Dec 2025",
    time: "14:45",
    amount: "12,000 FCFA",
    status: "Livrée",
  },
]

export function DeliveriesTable() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Toutes les livraisons</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Date & Heure</TableHead>
                <TableHead>Montant</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deliveries.map((delivery) => (
                <TableRow key={delivery.id}>
                  <TableCell className="font-mono text-sm font-semibold">{delivery.id}</TableCell>
                  <TableCell>{delivery.agent}</TableCell>
                  <TableCell>{delivery.client}</TableCell>
                  <TableCell>
                    {delivery.date} {delivery.time}
                  </TableCell>
                  <TableCell className="font-medium">{delivery.amount}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        delivery.status === "Livrée"
                          ? "default"
                          : delivery.status === "En cours"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {delivery.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon">
                      <MapPin className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
