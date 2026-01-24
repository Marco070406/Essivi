"use client"

import { useState, useEffect } from "react"
import { useAgents } from "@/hooks/use-api"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { MoreHorizontal, Shield, UserPlus, Trash, Edit } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useToast } from "@/hooks/use-toast"
import { AddAgentDialog } from "@/components/agents/add-agent-dialog"
import { apiClient } from "@/lib/api-client"

export function UsersTable() {
    const { agents, listAgents } = useAgents()
    const { toast } = useToast()
    const [addUserOpen, setAddUserOpen] = useState(false)
    const [agentToEdit, setAgentToEdit] = useState<any>(null)

    useEffect(() => {
        listAgents()
    }, [listAgents])

    const handleDelete = async (id: number) => {
        if (!confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) return;

        try {
            await apiClient.deleteAgent(id)
            toast({
                title: "Succès",
                description: "Utilisateur supprimé (ou désactivé si lié à des données).",
            })
            listAgents()
        } catch (error) {
            toast({
                title: "Erreur",
                description: "Impossible de supprimer l'utilisateur.",
                variant: "destructive"
            })
        }
    }

    const handleEdit = (agent: any) => {
        setAgentToEdit(agent)
        setAddUserOpen(true)
    }

    const handleDialogChange = (open: boolean) => {
        setAddUserOpen(open)
        if (!open) setAgentToEdit(null)
    }

    return (
        <>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Utilisateurs</CardTitle>
                        <CardDescription>Gérez les comptes administrateurs, managers et agents.</CardDescription>
                    </div>
                    <Button onClick={() => setAddUserOpen(true)}>
                        <UserPlus className="mr-2 h-4 w-4" />
                        Ajouter Utilisateur
                    </Button>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nom</TableHead>
                                <TableHead>Email / Login</TableHead>
                                <TableHead>Rôle</TableHead>
                                <TableHead>Statut</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {agents.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">{user.name}</TableCell>
                                    <TableCell>{user.email || user.phone}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {user.role === 'admin' && <Shield className="w-4 h-4 text-purple-600" />}
                                            <Badge variant={user.role === 'admin' ? "default" : user.role === 'agent' ? "outline" : "secondary"}>
                                                {user.role}
                                            </Badge>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={(user.status === 'active' || !user.status || user.status === 'Actif') ? "default" : "destructive"} className={(user.status === 'active' || !user.status || user.status === 'Actif') ? "bg-green-600 hover:bg-green-700" : ""}>
                                            {user.status || 'Actif'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon">
                                                    <MoreHorizontal className="w-4 h-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuItem onClick={() => handleEdit(user)}>
                                                    <Edit className="mr-2 h-4 w-4" /> Modifier
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(user.id)}>
                                                    <Trash className="mr-2 h-4 w-4" /> Supprimer
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <AddAgentDialog
                open={addUserOpen}
                onOpenChange={handleDialogChange}
                agentToEdit={agentToEdit}
            />
        </>
    )
}
