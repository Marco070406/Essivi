"use client"

import type React from "react"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/components/auth-provider"

export function AddClientDialog() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { toast } = useToast()
  const { token } = useAuth()
  const [formData, setFormData] = useState({
    businessName: "",
    contactName: "",
    phone: "+228",
    location: "",
    address: "",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value
    if (!value.startsWith("+228")) {
      value = "+228" + value.replace(/\D/g, "")
    }
    setFormData((prev) => ({
      ...prev,
      phone: value,
    }))
  }

  const validateForm = () => {
    if (!formData.businessName.trim()) {
      toast({ title: "Erreur", description: "Le nom du point de vente est requis", variant: "destructive" })
      return false
    }
    if (!formData.contactName.trim()) {
      toast({ title: "Erreur", description: "Le nom du contact est requis", variant: "destructive" })
      return false
    }
    if (formData.phone.length < 12) {
      toast({
        title: "Erreur",
        description: "Numéro de téléphone invalide (minimum 8 chiffres après +228)",
        variant: "destructive",
      })
      return false
    }
    if (!formData.location.trim()) {
      toast({ title: "Erreur", description: "La localisation est requise", variant: "destructive" })
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setLoading(true)
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/v1/clients`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formData.businessName,
          phone: formData.phone,
          contact_person: formData.contactName,
          location: formData.location
        }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || "Erreur lors de l'ajout")
      }

      toast({
        title: "Succès",
        description: `Client "${formData.businessName}" ajouté avec succès`,
        variant: "default",
      })

      setFormData({
        businessName: "",
        contactName: "",
        phone: "+228",
        location: "",
        address: "",
      })
      setOpen(false)
      window.location.reload()
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Ajouter un client
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Ajouter un nouveau client</DialogTitle>
          <DialogDescription>Remplissez les informations du point de distribution</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="businessName">Nom du point de vente *</Label>
            <Input
              id="businessName"
              name="businessName"
              placeholder="Ex: Boutique Centrale"
              value={formData.businessName}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contactName">Nom du contact *</Label>
            <Input
              id="contactName"
              name="contactName"
              placeholder="Ex: Papa Sow"
              value={formData.contactName}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Téléphone (Togo) *</Label>
            <Input
              id="phone"
              type="tel"
              name="phone"
              placeholder="+228 XX XX XX XX"
              value={formData.phone}
              onChange={handlePhoneChange}
              required
            />
            <p className="text-xs text-muted-foreground">Format: +228 suivi de 8 chiffres</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Localisation (Ville) *</Label>
            <Input
              id="location"
              name="location"
              placeholder="Ex: Lomé"
              value={formData.location}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Adresse complète</Label>
            <Input
              id="address"
              name="address"
              placeholder="Ex: Rue du commerce, Quartier Liberté"
              value={formData.address}
              onChange={handleInputChange}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Ajout en cours..." : "Ajouter le client"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
