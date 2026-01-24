"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"

export function SettingsForm() {
  const [settings, setSettings] = useState({
    companyName: "ESSIVI-Sarl",
    email: "contact@essivi.com",
    phone: "+221 33 XXX XX XX",
    timezone: "Africa/Dakar",
  })
  const { toast } = useToast()

  const handleSave = () => {
    toast({
      title: "Succès",
      description: "Les paramètres ont été mis à jour.",
    })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Informations entreprise</CardTitle>
          <CardDescription>Paramètres généraux de la plateforme</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="company">Nom de l'entreprise</Label>
            <Input
              id="company"
              value={settings.companyName}
              onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Téléphone</Label>
            <Input
              id="phone"
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="currency">Devise</Label>
              <Input id="currency" value={settings.currency} readOnly />
            </div>
            <div className="space-y-2">
              <Label htmlFor="timezone">Fuseau horaire</Label>
              <Input id="timezone" value={settings.timezone} readOnly />
            </div>
          </div>

          <Button className="mt-6" onClick={handleSave}>Enregistrer les modifications</Button>
        </CardContent>
      </Card>
    </div>
  )
}
