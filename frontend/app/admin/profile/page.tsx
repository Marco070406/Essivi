"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { User, Phone, Mail, Key, Shield } from "lucide-react"
import { useState } from "react"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/hooks/use-toast"

export default function AdminProfilePage() {
    const [isEditing, setIsEditing] = useState(false)
    const { user } = useAuth()
    const { toast } = useToast()

    const handleSave = () => {
        // Simulation d'une sauvegarde
        setTimeout(() => {
            setIsEditing(false)
            toast({
                title: "Succès",
                description: "Les modifications ont été enregistrées.",
            })
        }, 500)
    }

    return (
        <DashboardLayout>
            <div className="p-8 space-y-8 max-w-4xl">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-bold tracking-tight">Profil Administrateur</h1>
                        <p className="text-muted-foreground">Gérez vos informations personnelles et paramètres de sécurité</p>
                    </div>
                    {!isEditing && <Button onClick={() => setIsEditing(true)}>Éditer</Button>}
                </div>

                <div className="grid gap-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <User className="w-5 h-5 text-primary" />
                                Informations personnelles
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Nom complet</Label>
                                    <Input defaultValue={user?.name || "Admin User"} disabled={!isEditing} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Rôle</Label>
                                    <div className="flex items-center gap-2 px-3 py-2 border rounded-md bg-muted/50 text-sm">
                                        <Shield className="w-4 h-4 text-primary" />
                                        <span className="capitalize">{user?.role || "Administrateur"}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="flex items-center gap-2">
                                    <Mail className="w-4 h-4" /> Email
                                </Label>
                                <Input defaultValue={user?.email || "admin@essivi.com"} disabled={!isEditing} />
                            </div>

                            <div className="space-y-2">
                                <Label className="flex items-center gap-2">
                                    <Phone className="w-4 h-4" /> Téléphone
                                </Label>
                                <Input defaultValue="+221 77 000 00 00" disabled={!isEditing} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Key className="w-5 h-5 text-primary" />
                                Sécurité
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Button variant="outline" className="w-full sm:w-auto">
                                Changer le mot de passe
                            </Button>
                        </CardContent>
                    </Card>

                    {isEditing && (
                        <div className="flex gap-4">
                            <Button className="w-full sm:w-auto" onClick={handleSave}>Enregistrer les modifications</Button>
                            <Button variant="outline" className="w-full sm:w-auto" onClick={() => setIsEditing(false)}>
                                Annuler
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    )
}
