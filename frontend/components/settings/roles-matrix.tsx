"use client"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Check, X } from "lucide-react"

const permissions = [
    { id: "view_dashboard", label: "Voir Dashboard" },
    { id: "manage_users", label: "Gérer Utilisateurs" },
    { id: "manage_orders", label: "Gérer Commandes" },
    { id: "manage_deliveries", label: "Gérer Livraisons" },
    { id: "view_reports", label: "Voir Rapports" },
    { id: "export_data", label: "Exporter Données" },
]

const roles = [
    {
        id: "admin",
        name: "Admin",
        perms: ["view_dashboard", "manage_users", "manage_orders", "manage_deliveries", "view_reports", "export_data"]
    },
    {
        id: "manager",
        name: "Manager",
        perms: ["view_dashboard", "manage_orders", "manage_deliveries", "view_reports"]
    },
    {
        id: "agent",
        name: "Agent Terrain",
        perms: ["manage_deliveries"]
    },
]

export function RolesMatrix() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Rôles & Permissions</CardTitle>
                <CardDescription>Définition des accès par rôle.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[300px]">Permission</TableHead>
                            {roles.map(role => (
                                <TableHead key={role.id} className="text-center">{role.name}</TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {permissions.map(perm => (
                            <TableRow key={perm.id}>
                                <TableCell className="font-medium">{perm.label}</TableCell>
                                {roles.map(role => (
                                    <TableCell key={role.id} className="text-center">
                                        <div className="flex justify-center">
                                            {role.perms.includes(perm.id) ? (
                                                <Check className="w-5 h-5 text-green-600" />
                                            ) : (
                                                <X className="w-5 h-5 text-muted-foreground/30" />
                                            )}
                                        </div>
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
