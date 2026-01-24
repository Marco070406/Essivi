"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Upload } from "lucide-react"
import { useEffect } from "react"
import { apiClient } from "@/lib/api-client"

export function GeneralSettings() {
    const { toast } = useToast()
    const [settings, setSettings] = useState({
        companyName: "ESSIVI-Sarl",
        email: "contact@essivi.com",
        phone: "+228 90 XX XX XX",
        address: "Lomé, Togo",
        currency: "XOF",
        timezone: "Africa/Lome",
        language: "fr"
    })
    const [logoPreview, setLogoPreview] = useState<string | null>(null)
    const [logoFile, setLogoFile] = useState<File | null>(null)

    // Load settings on mount
    useEffect(() => {
        apiClient.getSettings().then((data) => {
            if (data.general) {
                setSettings({ ...settings, ...data.general })
                if (data.general.logo) {
                    setLogoPreview(data.general.logo)
                }
            }
        }).catch((error) => {
            // Silently ignore auth errors - user will be redirected to login
            if (error.message !== 'Authentication required') {
                console.error('Error loading settings:', error)
            }
        })
    }, [])

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            // Check file size (max 2MB)
            if (file.size > 2 * 1024 * 1024) {
                toast({
                    title: "Fichier trop volumineux",
                    description: "Le logo ne doit pas dépasser 2MB.",
                    variant: "destructive"
                })
                return
            }

            // Check file type
            if (!file.type.startsWith('image/')) {
                toast({
                    title: "Type de fichier invalide",
                    description: "Veuillez sélectionner une image (PNG, JPG).",
                    variant: "destructive"
                })
                return
            }

            setLogoFile(file)

            // Create preview
            const reader = new FileReader()
            reader.onloadend = () => {
                setLogoPreview(reader.result as string)
            }
            reader.readAsDataURL(file)

            toast({
                title: "Logo sélectionné",
                description: "Cliquez sur 'Enregistrer' pour sauvegarder le logo.",
            })
        }
    }

    const handleSave = async () => {
        try {
            await apiClient.updateSettings({ general: settings })
            toast({
                title: "Paramètres sauvegardés",
                description: "Les informations de l'entreprise ont été mises à jour.",
            })
        } catch (error) {
            toast({
                title: "Erreur",
                description: "Impossible de sauvegarder les paramètres.",
                variant: "destructive"
            })
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Informations Générales</CardTitle>
                <CardDescription>Identité de l'entreprise et localisation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Logo Upload */}
                <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center border-2 border-dashed overflow-hidden">
                        {logoPreview ? (
                            <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
                        ) : (
                            <Upload className="w-6 h-6 text-muted-foreground" />
                        )}
                    </div>
                    <div>
                        <Label>Logo de l'entreprise</Label>
                        <p className="text-xs text-muted-foreground mb-2">PNG, JPG jusqu'à 2MB</p>
                        <input
                            type="file"
                            id="logo-upload"
                            accept="image/png,image/jpeg,image/jpg"
                            onChange={handleLogoChange}
                            className="hidden"
                        />
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => document.getElementById('logo-upload')?.click()}
                        >
                            Télécharger
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="company">Nom de l'entreprise</Label>
                        <Input
                            id="company"
                            value={settings.companyName}
                            onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email de contact</Label>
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
                    <div className="space-y-2">
                        <Label htmlFor="address">Adresse</Label>
                        <Input
                            id="address"
                            value={settings.address}
                            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                        />
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                        <Label>Devise</Label>
                        <Select value={settings.currency} onValueChange={(val) => setSettings({ ...settings, currency: val })}>
                            <SelectTrigger>
                                <SelectValue placeholder="Devise" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="XOF">FCFA (XOF)</SelectItem>
                                <SelectItem value="USD">Dollar (USD)</SelectItem>
                                <SelectItem value="EUR">Euro (EUR)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>Fuseau horaire</Label>
                        <Select value={settings.timezone} onValueChange={(val) => setSettings({ ...settings, timezone: val })}>
                            <SelectTrigger>
                                <SelectValue placeholder="Timezone" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Africa/Lome">Lomé (GMT)</SelectItem>
                                <SelectItem value="Africa/Abidjan">Abidjan (GMT)</SelectItem>
                                <SelectItem value="Africa/Dakar">Dakar (GMT)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>Langue</Label>
                        <Select value={settings.language} onValueChange={(val) => setSettings({ ...settings, language: val })}>
                            <SelectTrigger>
                                <SelectValue placeholder="Langue" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="fr">Français</SelectItem>
                                <SelectItem value="en">Anglais</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="flex justify-end">
                    <Button onClick={handleSave}>Enregistrer</Button>
                </div>
            </CardContent>
        </Card>
    )
}
