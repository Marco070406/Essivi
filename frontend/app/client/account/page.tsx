"use client"

import { ClientLayout } from "@/components/client/client-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"

export default function AccountPage() {
  return (
    <ClientLayout>
      <div className="p-4 space-y-4 pb-20">
        <h1 className="text-2xl font-bold">Mon compte</h1>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Informations personnelles</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Nom du point de vente</Label>
              <Input defaultValue="Boutique Centrale" disabled />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Contact responsable</Label>
              <Input defaultValue="Papa Sow" disabled />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Téléphone</Label>
              <Input defaultValue="+221 77 100 00 01" disabled />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Localisation</Label>
              <Input defaultValue="Dakar" disabled />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Situation du compte</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-sm">Crédits disponibles</span>
              <span className="font-bold">50,000 FCFA</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b">
              <span className="text-sm">Montant dû</span>
              <span className="font-bold">0 FCFA</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm">Statut</span>
              <Badge className="bg-success">Actif</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full bg-transparent">
              Ajouter des crédits
            </Button>
            <Button variant="outline" className="w-full bg-transparent">
              Récupérer mot de passe
            </Button>
            <Button variant="destructive" className="w-full">
              Déconnexion
            </Button>
          </CardContent>
        </Card>
      </div>
    </ClientLayout>
  )
}
