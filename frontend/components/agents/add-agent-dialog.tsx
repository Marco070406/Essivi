"use client"

import type React from "react"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState, useEffect } from "react"

interface AddAgentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  agentToEdit?: any // If provided, mode is 'edit'
}

import { useAgents } from "@/hooks/use-api"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"

export function AddAgentDialog({ open, onOpenChange, agentToEdit }: AddAgentDialogProps) {
  const { toast } = useToast()
  const { createAgent, updateAgent, loading } = useAgents()

  // Initial state
  const initialData = {
    name: "",
    phone: "",
    email: "",
    tricycle: "",
    role: "agent",
    status: "active",
    password: "",
    hire_date: new Date().toISOString().split('T')[0]
  }

  const [formData, setFormData] = useState(initialData)

  // Load data when agentToEdit changes
  useEffect(() => {
    if (agentToEdit) {
      setFormData({
        name: agentToEdit.name || "",
        phone: agentToEdit.phone || "",
        email: agentToEdit.email || "",
        tricycle: agentToEdit.tricycle_id || "",
        role: agentToEdit.role || "agent",
        status: agentToEdit.status || "active",
        password: "", // Don't populate password on edit
        hire_date: agentToEdit.hire_date || new Date().toISOString().split('T')[0]
      })
    } else {
      setFormData(initialData)
    }
  }, [agentToEdit, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log("=== FORM SUBMIT STARTED ===")
    console.log("Form data:", formData)

    // Validation
    if (!formData.name || !formData.email || !formData.phone) {
      console.log("Validation failed: missing required fields")
      toast({
        title: "Erreur de validation",
        description: "Veuillez remplir tous les champs obligatoires (nom, email, téléphone)",
        variant: "destructive",
      })
      return
    }

    if (formData.role === 'agent' && !formData.tricycle) {
      console.log("Validation failed: missing tricycle for agent")
      toast({
        title: "Erreur de validation",
        description: "Le tricycle est obligatoire pour les agents",
        variant: "destructive",
      })
      return
    }

    console.log("Validation passed, calling createAgent...")

    try {
      if (agentToEdit) {
        console.log("Edit mode - calling updateAgent")
        const payload: any = {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          tricycle_id: formData.tricycle,
          role: formData.role,
          status: formData.status,
          hire_date: formData.hire_date
        }

        // Only include password if provided
        if (formData.password) {
          payload.password = formData.password
        }

        await updateAgent(agentToEdit.id, payload)

        toast({
          title: "Succès",
          description: "Agent modifié avec succès",
        })
      } else {
        const payload = {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          tricycle_id: formData.tricycle,
          role: formData.role,
          status: formData.status,
          password: formData.password || "1234",
        }
        console.log("Calling createAgent with payload:", payload)

        const result = await createAgent(payload)
        console.log("createAgent returned:", result)

        toast({
          title: "Succès",
          description: `Agent ajouté avec succès en tant que ${formData.role}. ` + (formData.password ? "" : "Mot de passe par défaut: 1234"),
        })
      }

      console.log("Closing dialog and reloading...")
      onOpenChange(false)
      if (!agentToEdit) setFormData(initialData)

      // Refresh the page to show the new agent
      setTimeout(() => {
        window.location.reload()
      }, 500)

    } catch (error: any) {
      console.error("=== ERROR CREATING AGENT ===")
      console.error("Error object:", error)
      console.error("Error message:", error.message)
      console.error("Error stack:", error.stack)

      toast({
        title: "Erreur",
        description: error.message || "Une erreur est survenue lors de l'opération",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{agentToEdit ? "Modifier l'agent" : "Ajouter un agent"}</DialogTitle>
          <DialogDescription>
            {agentToEdit
              ? "Modifier les informations de l'agent commercial."
              : "Remplissez les informations pour ajouter un nouvel agent commercial."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Photo placeholder */}
            <div className="col-span-2 flex justify-center mb-2">
              <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center text-muted-foreground border-2 border-dashed">
                Photo
              </div>
            </div>

            <div className="space-y-2 col-span-2">
              <Label htmlFor="name">Nom complet</Label>
              <Input
                id="name"
                placeholder="Ex: Mamadou Diallo"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Téléphone</Label>
              <Input
                id="phone"
                placeholder="+221 77 XXX XX XX"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="agent@essivi.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Rôle</Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger id="role">
                  <SelectValue placeholder="Choisir un rôle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="agent">Agent commercial</SelectItem>
                  <SelectItem value="admin">Administrateur</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hire_date">Date d'embauche</Label>
              <Input
                id="hire_date"
                type="date"
                value={formData.hire_date}
                onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tricycle">Tricycle assigné</Label>
              <Input
                id="tricycle"
                placeholder="Ex: TRC-001"
                value={formData.tricycle}
                onChange={(e) => setFormData({ ...formData, tricycle: e.target.value })}
                required={formData.role === "agent"}
              />
            </div>

            <div className="space-y-2 col-span-2">
              <Label htmlFor="password">Mot de passe {agentToEdit && "(Laisser vide pour ne pas changer)"}</Label>
              <Input
                id="password"
                type="password"
                placeholder={agentToEdit ? "********" : "Par défaut: 1234"}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            <div className="space-y-2 col-span-2 flex items-center justify-between border p-3 rounded-md">
              <Label htmlFor="status">Statut du compte (Actif/Inactif)</Label>
              <Switch
                id="status"
                checked={formData.status === 'active' || formData.status === 'Actif'}
                onCheckedChange={(checked) => setFormData({ ...formData, status: checked ? 'active' : 'inactive' })}
              />
            </div>

          </div>

          <div className="flex gap-4 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)} type="button">
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Traitement..." : (agentToEdit ? "Modifier" : "Ajouter")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
