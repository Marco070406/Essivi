"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const deliveries = [
  {
    id: "DLV-001",
    agent: "Mamadou Diallo",
    client: "Boutique Centrale",
    amount: "15,500 FCFA",
    time: "10:30",
    status: "Livrée",
  },
  {
    id: "DLV-002",
    agent: "Awa Seck",
    client: "Kiosque Marché",
    amount: "22,000 FCFA",
    time: "11:15",
    status: "En cours",
  },
  {
    id: "DLV-003",
    agent: "Ousmane Ba",
    client: 'Restaurant "Le Coin"',
    amount: "18,750 FCFA",
    time: "09:45",
    status: "Livrée",
  },
  {
    id: "DLV-004",
    agent: "Fatou Ndiaye",
    client: "Supermarché Mini",
    amount: "32,000 FCFA",
    time: "12:00",
    status: "Livrée",
  },
  {
    id: "DLV-005",
    agent: "Moussa Cissé",
    client: "Dépôt Zone A",
    amount: "28,500 FCFA",
    time: "13:20",
    status: "En attente",
  },
]

export function RecentDeliveries() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Livraisons récentes</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Agent</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Montant</TableHead>
              <TableHead>Heure</TableHead>
              <TableHead>Statut</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {deliveries.map((delivery) => (
              <TableRow key={delivery.id}>
                <TableCell className="font-mono text-sm">{delivery.id}</TableCell>
                <TableCell>{delivery.agent}</TableCell>
                <TableCell>{delivery.client}</TableCell>
                <TableCell className="font-medium">{delivery.amount}</TableCell>
                <TableCell>{delivery.time}</TableCell>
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
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
