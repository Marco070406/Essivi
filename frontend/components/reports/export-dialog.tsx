"use client"

import { useState } from "react"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Download, Mail } from "lucide-react"
import { apiClient } from "@/lib/api-client"

import * as XLSX from "xlsx"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"

interface ExportDialogProps {
    data?: {
        revenue: { total: number; change_percent: number }
        deliveries: { completed: number; change_percent: number }
        agent_performance: { success_rate: number }
        new_clients: { count: number; change_percent: number }
    }
}

export function ExportDialog({ data }: ExportDialogProps) {
    const [open, setOpen] = useState(false)
    const [email, setEmail] = useState("")
    const [isSending, setIsSending] = useState(false)
    const { toast } = useToast()

    const handleExport = (type: 'pdf' | 'excel') => {
        if (!data) return

        if (type === 'excel') {
            const exportData = [
                { "Indicateur": "Chiffre d'Affaires", "Valeur": `${data.revenue.total} FCFA`, "Evolution": `${data.revenue.change_percent}%` },
                { "Indicateur": "Livraisons Complétées", "Valeur": data.deliveries.completed, "Evolution": `${data.deliveries.change_percent}%` },
                { "Indicateur": "Performance Agents", "Valeur": `${data.agent_performance.success_rate}%`, "Evolution": "-" },
                { "Indicateur": "Nouveaux Clients", "Valeur": data.new_clients.count, "Evolution": `${data.new_clients.change_percent}%` }
            ]

            const ws = XLSX.utils.json_to_sheet(exportData)
            const wb = XLSX.utils.book_new()
            XLSX.utils.book_append_sheet(wb, ws, "Rapport")
            XLSX.writeFile(wb, `rapport_stats_${new Date().toISOString().split('T')[0]}.xlsx`)

            toast({
                title: "Rapport exporté",
                description: "Le fichier Excel a été généré avec succès.",
            })
        } else {
            const doc = new jsPDF()

            // Header
            doc.setFontSize(20)
            doc.text("ESSIVI - Rapport de Statistiques", 14, 22)

            doc.setFontSize(11)
            doc.setTextColor(100)
            doc.text(`Généré le : ${new Date().toLocaleString()}`, 14, 30)

            // Table
            const tableData = [
                ["Chiffre d'Affaires", `${data.revenue.total.toLocaleString()} FCFA`, `${data.revenue.change_percent}%`],
                ["Livraisons Complétées", data.deliveries.completed.toString(), `${data.deliveries.change_percent}%`],
                ["Performance Agents", `${data.agent_performance.success_rate}%`, "-"],
                ["Nouveaux Clients", data.new_clients.count.toString(), `${data.new_clients.change_percent}%`]
            ]

            autoTable(doc, {
                startY: 40,
                head: [["Indicateur", "Valeur", "Evolution (Mois Dernier)"]],
                body: tableData,
                theme: 'striped',
                headStyles: { fillColor: [37, 99, 235] }, // primary blue
            })

            doc.save(`rapport_stats_${new Date().toISOString().split('T')[0]}.pdf`)

            toast({
                title: "Rapport exporté",
                description: "Le fichier PDF a été généré avec succès.",
            })
        }
        setOpen(false)
    }

    const handleEmail = async () => {
        if (!email) {
            toast({
                title: "Email requis",
                description: "Veuillez saisir une adresse email valide.",
                variant: "destructive"
            })
            return
        }

        setIsSending(true)
        try {
            await apiClient.sendReportEmail(email, data)
            toast({
                title: "Email envoyé",
                description: `Le rapport a été envoyé à ${email}.`,
            })
            setOpen(false)
            setEmail("")
        } catch (error) {
            toast({
                title: "Erreur",
                description: "Impossible d'envoyer l'email.",
                variant: "destructive"
            })
        } finally {
            setIsSending(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Download className="mr-2 h-4 w-4" />
                    Exporter / Envoyer
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Exporter le Rapport</DialogTitle>
                    <DialogDescription>
                        Choisissez un format d'export ou envoyez le rapport par email.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-6 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <Button variant="outline" className="h-20 flex flex-col gap-2" onClick={() => handleExport('excel')}>
                            <span className="text-green-600 font-bold text-xl">XLSX</span>
                            <span>Excel</span>
                        </Button>
                        <Button variant="outline" className="h-20 flex flex-col gap-2" onClick={() => handleExport('pdf')}>
                            <span className="text-red-600 font-bold text-xl">PDF</span>
                            <span>Document PDF</span>
                        </Button>
                    </div>

                    <div className="space-y-4 pt-4 border-t">
                        <Label>Envoi automatique par email</Label>
                        <div className="flex gap-2">
                            <Input
                                placeholder="exemple@essivi.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                            <Button onClick={handleEmail} disabled={isSending}>
                                {isSending ? (
                                    <span className="animate-spin">⏳</span>
                                ) : (
                                    <Mail className="w-4 h-4" />
                                )}
                            </Button>
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="ghost" onClick={() => setOpen(false)}>Fermer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
