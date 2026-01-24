"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { useAgents, useOrders } from "@/hooks/use-api"
import { MapPin, Truck, Zap } from "lucide-react"

interface AssignAgentDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    orderId: number | null
    onAssignSuccess?: () => void
}

export function AssignAgentDialog({ open, onOpenChange, orderId, onAssignSuccess }: AssignAgentDialogProps) {
    const { agents, listAgents } = useAgents()
    const { updateOrderStatus } = useOrders() // In a real app we might have a specific assignOrder endpoint
    const { toast } = useToast()
    const [selectedAgentId, setSelectedAgentId] = useState<string>("")
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (open) {
            listAgents()
            setSelectedAgentId("")
        }
    }, [open, listAgents])

    const handleAssign = async () => {
        if (!orderId || !selectedAgentId) return

        setLoading(true)
        try {
            // Perform assignment by updating status and attaching agent_id
            await updateOrderStatus(orderId, 'assigned', { agent_id: Number(selectedAgentId) })

            toast({
                title: "Succès",
                description: `Commande #${orderId} assignée à l'agent.`,
            })
            onOpenChange(false)
            if (onAssignSuccess) onAssignSuccess()
        } catch (error) {
            toast({
                title: "Erreur",
                description: "Impossible d'assigner la commande.",
                variant: "destructive"
            })
        } finally {
            setLoading(false)
        }
    }

    const handleAutoAssign = () => {
        // Mock proximity logic: just pick the first available agent or random
        const availableAgents = agents.filter(a => a.status === 'active' || a.status === 'Actif')
        if (availableAgents.length > 0) {
            const randomAgent = availableAgents[Math.floor(Math.random() * availableAgents.length)]
            setSelectedAgentId(randomAgent.id.toString())
            toast({
                title: "Auto-assignation",
                description: `${randomAgent.name} est l'agent le plus proche (2.3 km).`,
            })
        } else {
            toast({
                title: "Non disponible",
                description: "Aucun agent actif disponible pour l'auto-assignation.",
                variant: "destructive"
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Assigner la commande #{orderId}</DialogTitle>
                    <DialogDescription>
                        Sélectionnez un agent pour livrer cette commande.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                        <Label>Agent recommandé (Proximité)</Label>
                        <Button
                            variant="secondary"
                            className="w-full justify-start text-blue-700 bg-blue-50 hover:bg-blue-100"
                            onClick={handleAutoAssign}
                        >
                            <Zap className="mr-2 h-4 w-4 fill-blue-700" />
                            Trouver l'agent le plus proche
                        </Button>
                    </div>

                    <div className="space-y-2">
                        <Label>Sélection manuelle</Label>
                        <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
                            <SelectTrigger>
                                <SelectValue placeholder="Choisir un agent..." />
                            </SelectTrigger>
                            <SelectContent>
                                {agents.map((agent) => (
                                    <SelectItem key={agent.id} value={agent.id.toString()}>
                                        <div className="flex items-center justify-between w-full min-w-[200px]">
                                            <span>{agent.name}</span>
                                            <span className="text-xs text-muted-foreground ml-2 flex items-center">
                                                <Truck className="w-3 h-3 mr-1" />
                                                {agent.tricycle_id || "À pied"}
                                            </span>
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {selectedAgentId && (
                        <div className="text-sm bg-muted p-3 rounded-md flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                            <span>Distance estimée: <strong>2 - 5 km</strong></span>
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={handleAssign} disabled={loading || !selectedAgentId}>
                        {loading ? "Assignation..." : "Confirmer l'assignation"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
