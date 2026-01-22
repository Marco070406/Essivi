"use client"

import { AgentTourLayout } from "@/components/agent/agent-tour-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { User, Phone, Mail, Truck, Key } from "lucide-react"
import { useState } from "react"

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false)

  return (
    <AgentTourLayout>
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Profil</h1>
          {!isEditing && <Button onClick={() => setIsEditing(true)}>Éditer</Button>}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="w-5 h-5" />
              Informations personnelles
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Nom complet</Label>
              <Input defaultValue="Mamadou Diallo" disabled={!isEditing} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-2">
                <Phone className="w-4 h-4" />
                Téléphone
              </Label>
              <Input defaultValue="+221 77 123 45 67" disabled={!isEditing} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email
              </Label>
              <Input defaultValue="mamadou@essivi.com" disabled={!isEditing} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Truck className="w-5 h-5" />
              Informations tricycle
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Tricycle assigné</Label>
              <Input defaultValue="TRC-001" disabled />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Plaque d'immatriculation</Label>
              <Input defaultValue="SN-2024-XYZ" disabled />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Key className="w-5 h-5" />
              Sécurité
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full bg-transparent">
              Changer le mot de passe
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-2 pb-20">
          {isEditing && (
            <>
              <Button className="w-full">Enregistrer les modifications</Button>
              <Button variant="outline" className="w-full bg-transparent" onClick={() => setIsEditing(false)}>
                Annuler
              </Button>
            </>
          )}
          <Button variant="destructive" className="w-full">
            Déconnexion
          </Button>
        </div>
      </div>
    </AgentTourLayout>
  )
}
