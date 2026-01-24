"use client"

import { useState } from "react"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, Calendar } from "lucide-react"

import { useEffect } from "react"
import { apiClient } from "@/lib/api-client"

export function ConnectionLogs() {
    const [logs, setLogs] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const data = await apiClient.getConnectionLogs()
                setLogs(data)
            } catch (error) {
                console.error("Failed to fetch connection logs:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchLogs()
    }, [])

    const filteredLogs = logs.filter(log => {
        const matchesSearch = log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.ip.includes(searchTerm)
        const matchesStatus = statusFilter === "all" || log.status === statusFilter
        return matchesSearch && matchesStatus
    })

    return (
        <Card>
            <CardHeader>
                <CardTitle>Historique des connexions</CardTitle>
                <CardDescription>Journal des accès utilisateurs et tentatives de connexion.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher par utilisateur ou IP..."
                            className="pl-8"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Statut" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tous les statuts</SelectItem>
                            <SelectItem value="success">Succès</SelectItem>
                            <SelectItem value="failed">Échec</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button variant="outline" className="w-[130px]">
                        <Calendar className="mr-2 h-4 w-4" /> Date
                    </Button>
                </div>

                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Utilisateur</TableHead>
                                <TableHead>Rôle</TableHead>
                                <TableHead>IP / Source</TableHead>
                                <TableHead>Statut</TableHead>
                                <TableHead className="text-right">Date & Heure</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredLogs.length > 0 ? (
                                filteredLogs.map((log) => (
                                    <TableRow key={log.id}>
                                        <TableCell className="font-medium">{log.user}</TableCell>
                                        <TableCell>{log.role}</TableCell>
                                        <TableCell className="font-mono text-xs">{log.ip}</TableCell>
                                        <TableCell>
                                            <Badge variant={log.status === 'success' ? 'outline' : 'destructive'} className={log.status === 'success' ? 'text-green-600 border-green-600' : ''}>
                                                {log.status === 'success' ? 'Succès' : 'Échec'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right text-muted-foreground">{log.time}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        Aucun résultat trouvé.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    )
}
