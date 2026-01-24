"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MapPin, Eye, Flag, Download, FileSpreadsheet, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertTriangle } from "lucide-react"

import { useEffect, useState, useMemo } from "react"
import { useDeliveries, useAgents } from "@/hooks/use-api"
import { format } from "date-fns"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import * as XLSX from "xlsx"

export function DeliveriesTable() {
  const { deliveries, listDeliveries, updateDelivery, loading, error } = useDeliveries()
  const { agents, listAgents } = useAgents()

  // State for filtering and sorting
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [agentFilter, setAgentFilter] = useState("all")
  const [suspiciousFilter, setSuspiciousFilter] = useState("all") // all, suspicious

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  useEffect(() => {
    listDeliveries()
    listAgents()
  }, [listDeliveries, listAgents])

  const formatDate = (dateStr: string | undefined) => {
    if (!dateStr) return "-"
    try {
      return format(new Date(dateStr), "dd MMM yyyy HH:mm")
    } catch (e) {
      return dateStr
    }
  }

  // Filter Data
  const filteredData = useMemo(() => {
    return deliveries.filter(d => {
      const matchesSearch =
        d.id.toString().includes(search) ||
        (d.agent_name && d.agent_name.toLowerCase().includes(search.toLowerCase())) ||
        (d.client_name && d.client_name.toLowerCase().includes(search.toLowerCase()))

      const matchesStatus = statusFilter === "all" || d.status === statusFilter

      const matchesAgent = agentFilter === "all" || d.agent_id.toString() === agentFilter

      const matchesSuspicious = suspiciousFilter === "all" || (suspiciousFilter === "suspicious" && d.is_suspicious)

      return matchesSearch && matchesStatus && matchesAgent && matchesSuspicious
    })
  }, [deliveries, search, statusFilter, agentFilter, suspiciousFilter])

  // Pagination Logic
  const totalPages = Math.ceil(filteredData.length / itemsPerPage)
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const handleExport = () => {
    const dataToExport = filteredData.map(d => ({
      ID: d.id,
      Agent: d.agent_name,
      Client: d.client_name,
      Date: formatDate(d.created_at),
      Montant: d.amount,
      Statut: d.status,
      Duree_Min: d.duration,
      Suspect: d.is_suspicious ? "OUI" : "NON"
    }))

    const ws = XLSX.utils.json_to_sheet(dataToExport)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Livraisons")
    XLSX.writeFile(wb, "livraisons_export.xlsx")
  }

  if (loading && deliveries.length === 0) {
    return <div>Chargement...</div>
  }

  if (error) {
    return <div className="text-destructive p-4 text-center">Erreur: {error}</div>
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Toutes les livraisons</CardTitle>
            <CardDescription>{filteredData.length} livraisons trouvées</CardDescription>
          </div>
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Exporter (Excel)
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <Input
            placeholder="Rechercher (ID, Agent, Client)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              <SelectItem value="pending">En attente</SelectItem>
              <SelectItem value="in_transit">En cours</SelectItem>
              <SelectItem value="completed">Terminée</SelectItem>
              <SelectItem value="failed">Échouée</SelectItem>
            </SelectContent>
          </Select>

          <Select value={agentFilter} onValueChange={setAgentFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Agent" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les agents</SelectItem>
              {agents.map(a => (
                <SelectItem key={a.id} value={a.id.toString()}>{a.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={suspiciousFilter} onValueChange={setSuspiciousFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Validité" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tout</SelectItem>
              <SelectItem value="suspicious">Suspect uniquement</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">ID</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Date & Heure</TableHead>
                <TableHead>Montant</TableHead>
                <TableHead>Durée</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Aucune livraison trouvée</TableCell>
                </TableRow>
              ) : (
                paginatedData.map((delivery) => (
                  <TableRow key={delivery.id} className={delivery.is_suspicious ? "bg-red-50 dark:bg-red-900/10" : ""}>
                    <TableCell className="font-mono text-sm font-semibold">
                      DLV-{delivery.id}
                      {delivery.is_suspicious && <AlertTriangle className="w-3 h-3 text-red-500 inline ml-1" />}
                    </TableCell>
                    <TableCell>{delivery.agent_name || `Agent ${delivery.agent_id}`}</TableCell>
                    <TableCell>{delivery.client_name || `Client ${delivery.client_id}`}</TableCell>
                    <TableCell>
                      {formatDate(delivery.created_at)}
                    </TableCell>
                    <TableCell className="font-medium">{(delivery.amount || 0).toLocaleString()} FCFA</TableCell>
                    <TableCell>{delivery.duration ? `${delivery.duration} min` : "-"}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          delivery.status === "completed" || delivery.status === "Livrée"
                            ? "default"
                            : delivery.status === "in_transit" || delivery.status === "En cours"
                              ? "secondary"
                              : delivery.status === "failed" || delivery.status === "Échouée"
                                ? "destructive"
                                : "outline"
                        }
                      >
                        {delivery.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <a href={`/delivery/${delivery.id}`}>Voir détails</a>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <a href={`/map?delivery_id=${delivery.id}`}>
                              <MapPin className="w-4 h-4 mr-2" /> Voir sur carte
                            </a>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className={delivery.is_suspicious ? "text-green-600" : "text-orange-500"}
                            onClick={async () => {
                              if (confirm(delivery.is_suspicious ? "Marquer comme fiable ?" : "Signaler comme suspect ?")) {
                                await updateDelivery(delivery.id, { is_suspicious: !delivery.is_suspicious })
                              }
                            }}
                          >
                            <Flag className="w-4 h-4 mr-2" />
                            {delivery.is_suspicious ? "Marquer fiable" : "Signaler"}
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

        {/* Pagination Controls */}
        <div className="flex items-center justify-end space-x-2 py-4">
          <div className="flex-1 text-sm text-muted-foreground">
            Page {currentPage} sur {totalPages} ({filteredData.length} résultats)
          </div>
          <div className="space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
