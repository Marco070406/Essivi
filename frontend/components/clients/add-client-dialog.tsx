"use client"

import type React from "react"

import { useState, useEffect } from "react"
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
import { useClients } from "@/hooks/use-api"

interface AddClientDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  clientToEdit?: any
}

export function AddClientDialog({ open, onOpenChange, clientToEdit }: AddClientDialogProps) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { toast } = useToast()
  const { token } = useAuth()
  const { createClient, updateClient, loading } = useClients()
  const [formData, setFormData] = useState({
    businessName: "",
    contactName: "",
    phone: "+228",
    location: "",
    address: "",
  })

  // Load data when clientToEdit changes
  useEffect(() => {
    if (clientToEdit) {
      setFormData({
        businessName: clientToEdit.name || "",
        contactName: clientToEdit.contact_person || "",
        phone: clientToEdit.phone || "+228",
        location: clientToEdit.location || "",
        address: "", // Address might not be in the basic client object
      })
    } else {
      setFormData({
        businessName: "",
        contactName: "",
        phone: "+228",
        location: "",
        address: "",
      })
    }
  }, [clientToEdit, open])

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

    // setLoading(true) - handled by hook
    try {
      if (clientToEdit) {
        await updateClient(clientToEdit.id, {
          name: formData.businessName,
          phone: formData.phone,
          contact_person: formData.contactName,
          location: formData.location
        })
        toast({
          title: "Succès",
          description: "Client modifié avec succès",
        })
      } else {
        await createClient({
          name: formData.businessName,
          phone: formData.phone,
          contact_person: formData.contactName,
          location: formData.location,
          credit: 0,
          status: 'active'
        })
        toast({
          title: "Succès",
          description: `Client "${formData.businessName}" ajouté avec succès`,
        })
      }

      setFormData({
        businessName: "",
        contactName: "",
        phone: "+228",
        location: "",
        address: "",
      })
      onOpenChange(false)
      // window.location.reload() // No need to reload, hook updates state
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Une erreur est survenue",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{clientToEdit ? "Modifier le client" : "Ajouter un nouveau client"}</DialogTitle>
          <DialogDescription>{clientToEdit ? "Modifier les informations du point de distribution" : "Remplissez les informations du point de distribution"}</DialogDescription>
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
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Traitement..." : (clientToEdit ? "Modifier" : "Ajouter le client")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
