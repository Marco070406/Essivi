"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, AlertCircle, CheckCircle2, Smartphone } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface StartTourScreenProps {
  onStart: () => void
}

export function StartTourScreen({ onStart }: StartTourScreenProps) {
  const gpsData = {
    enabled: true,
    latitude: 14.6928,
    longitude: -17.0467,
    accuracy: 5,
  }

  return (
    <div className="p-4 space-y-6 max-w-2xl mx-auto">
      {/* En-tête */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Démarrer une tournée</h1>
        <p className="text-sm text-muted-foreground mt-2">Préparez-vous avant de commencer vos livraisons</p>
      </div>

      {/* Alerte GPS */}
      <Alert className={gpsData.enabled ? "bg-success/10 border-success" : "bg-destructive/10 border-destructive"}>
        {gpsData.enabled ? (
          <CheckCircle2 className="h-4 w-4 text-success" />
        ) : (
          <AlertCircle className="h-4 w-4 text-destructive" />
        )}
        <AlertDescription>
          {gpsData.enabled ? "Localisation GPS activée et fonctionnelle" : "Veuillez activer la localisation GPS"}
        </AlertDescription>
      </Alert>

      {/* Localisation GPS - Détails */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-primary" />
            Localisation GPS
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Status badge */}
          <div className="bg-success/10 text-success border border-success/30 p-3 rounded-lg flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <span className="text-sm font-medium">Connecté et précis</span>
          </div>

          {/* Données GPS */}
          <div className="space-y-3 p-3 bg-muted rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Latitude</span>
              <span className="text-sm font-mono font-semibold">{gpsData.latitude.toFixed(4)}°N</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Longitude</span>
              <span className="text-sm font-mono font-semibold">{gpsData.longitude.toFixed(4)}°W</span>
            </div>
            <div className="flex items-center justify-between pt-3 border-t">
              <span className="text-sm text-muted-foreground">Précision</span>
              <span className="text-sm font-bold text-success">±{gpsData.accuracy}m</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Vérification de préparation */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Vérification avant tournée</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3 p-2">
            <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
            <span className="text-sm">Tricycle TRC-001 assigné</span>
          </div>
          <div className="flex items-center gap-3 p-2">
            <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
            <span className="text-sm">Stock initial: 50 sachets</span>
          </div>
          <div className="flex items-center gap-3 p-2">
            <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
            <span className="text-sm">Caisse: 50,000 FCFA</span>
          </div>
        </CardContent>
      </Card>

      {/* Bouton d'action */}
      <Button onClick={onStart} size="lg" className="w-full h-12 text-base font-semibold">
        <MapPin className="w-5 h-5 mr-2" />
        Démarrer la tournée
      </Button>
    </div>
  )
}
