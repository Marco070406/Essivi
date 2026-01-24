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
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search } from "lucide-react"

import { useEffect } from "react"
import { apiClient } from "@/lib/api-client"

export function ActivityLogs() {
    const [logs, setLogs] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [actionFilter, setActionFilter] = useState("all")

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const data = await apiClient.getActivityLogs()
                setLogs(data)
            } catch (error) {
                console.error("Failed to fetch activity logs:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchLogs()
    }, [])

    const filteredLogs = logs.filter(log => {
        const matchesSearch = (log.user?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
            (log.resource?.toLowerCase() || "").includes(searchTerm.toLowerCase())
        const matchesAction = actionFilter === "all" || log.action.includes(actionFilter)
        return matchesSearch && matchesAction
    })

    return (
        <Card>
            <CardHeader>
                <CardTitle>Journal d'activité</CardTitle>
                <CardDescription>Traçabilité détaillée des actions effectuées sur la plateforme.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher par utilisateur ou ressource..."
                            className="pl-8"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <Select value={actionFilter} onValueChange={setActionFilter}>
                        <SelectTrigger className="w-[200px]">
                            <SelectValue placeholder="Type d'action" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Toutes les actions</SelectItem>
                            <SelectItem value="Création">Créations</SelectItem>
                            <SelectItem value="Modification">Modifications</SelectItem>
                            <SelectItem value="Suppression">Suppressions</SelectItem>
                            <SelectItem value="Assignation">Assignations</SelectItem>
                            <SelectItem value="Export">Exports</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Action</TableHead>
                                <TableHead>Ressource</TableHead>
                                <TableHead>Utilisateur</TableHead>
                                <TableHead>Détails</TableHead>
                                <TableHead className="text-right">Date & Heure</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredLogs.length > 0 ? (
                                filteredLogs.map((log) => (
                                    <TableRow key={log.id}>
                                        <TableCell className="font-semibold">{log.action}</TableCell>
                                        <TableCell className="font-mono text-xs">{log.resource}</TableCell>
                                        <TableCell>{log.user}</TableCell>
                                        <TableCell className="text-sm text-muted-foreground">{log.details}</TableCell>
                                        <TableCell className="text-right text-xs text-muted-foreground">{log.time}</TableCell>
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
