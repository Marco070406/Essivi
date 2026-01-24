"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { Plus } from "lucide-react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { useOrders, useClients } from "@/hooks/use-api"

// Produits disponibles (à remplacer par une API si disponible)
const AVAILABLE_PRODUCTS = [
    { id: 1, name: "Vitale 50L", price: 5000 },
    { id: 2, name: "Voltic 50L", price: 4500 },
    { id: 3, name: "Boisson 1.5L", price: 1500 },
]

export function CreateOrderDialog() {
    const [open, setOpen] = useState(false)
    const { createOrder, listOrders } = useOrders()
    const { clients, listClients } = useClients()
    const { toast } = useToast()

    // État local pour les produits sélectionnés
    const [selectedProducts, setSelectedProducts] = useState<{ [key: number]: number }>({})

    // Formulaire pour les autres champs
    const form = useForm({
        defaultValues: {
            client_id: "",
            delivery_date: "",
            delivery_time: "",
            delivery_address: "",
            notes: "",
        },
    })

    // Charger les clients à l'ouverture du dialog
    useEffect(() => {
        if (open) {
            listClients()
        }
    }, [open, listClients])

    const total = Object.entries(selectedProducts).reduce((sum, [productId, qty]) => {
        const product = AVAILABLE_PRODUCTS.find((p) => p.id === Number(productId))
        return sum + (product?.price || 0) * qty
    }, 0)

    const onSubmit = async (data: any) => {
        try {
            // Préparer les articles
            const orderItems = Object.entries(selectedProducts)
                .filter(([_, qty]) => qty > 0)
                .map(([id, qty]) => {
                    const p = AVAILABLE_PRODUCTS.find((p) => p.id === Number(id))
                    return { id, name: p?.name, quantity: qty, price: p?.price }
                })

            if (orderItems.length === 0) {
                toast({
                    variant: "destructive",
                    title: "Erreur",
                    description: "Veuillez sélectionner au moins un produit.",
                })
                return
            }

            await createOrder({
                client_id: Number(data.client_id),
                items: orderItems,
                total_amount: total,
                delivery_address: data.delivery_address,
                delivery_date: data.delivery_date ? `${data.delivery_date}T${data.delivery_time || "00:00"}:00` : undefined,
                notes: data.notes,
            })

            setOpen(false)
            form.reset()
            setSelectedProducts({})
            listOrders() // Rafraîchir la liste
        } catch (error) {
            // Erreur gérée par le hook useOrders
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Nouvelle Commande
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Créer une commande</DialogTitle>
                    <DialogDescription>
                        Remplissez les détails pour créer une nouvelle commande pour un client.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        {/* Sélection du Client */}
                        <FormField
                            control={form.control}
                            name="client_id"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Client</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Sélectionner un client" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {clients.map((client) => (
                                                <SelectItem key={client.id} value={client.id.toString()}>
                                                    {client.name} {client.phone && `(${client.phone})`}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Sélection des Produits */}
                        <div className="space-y-2">
                            <FormLabel>Produits</FormLabel>
                            <div className="border rounded-md p-4 space-y-2">
                                {AVAILABLE_PRODUCTS.map((product) => (
                                    <div key={product.id} className="flex items-center justify-between">
                                        <span className="text-sm">
                                            {product.name} ({product.price.toLocaleString()} FCFA)
                                        </span>
                                        <Input
                                            type="number"
                                            min="0"
                                            className="w-20 h-8"
                                            value={selectedProducts[product.id] || 0}
                                            onChange={(e) =>
                                                setSelectedProducts({
                                                    ...selectedProducts,
                                                    [product.id]: Number(e.target.value) || 0,
                                                })
                                            }
                                        />
                                    </div>
                                ))}
                                <div className="pt-2 border-t flex justify-between font-bold">
                                    <span>Total</span>
                                    <span>{total.toLocaleString()} FCFA</span>
                                </div>
                            </div>
                        </div>

                        {/* Date et Heure de Livraison */}
                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="delivery_date"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Date de livraison</FormLabel>
                                        <FormControl>
                                            <Input type="date" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="delivery_time"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Heure (optionnel)</FormLabel>
                                        <FormControl>
                                            <Input type="time" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        {/* Adresse */}
                        <FormField
                            control={form.control}
                            name="delivery_address"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Adresse de livraison</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Adresse complète..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Notes */}
                        <FormField
                            control={form.control}
                            name="notes"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Notes</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Instructions spéciales..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                                Annuler
                            </Button>
                            <Button type="submit">Créer la commande</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
