"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle2, MapPin, DollarSign, Clock, Zap } from "lucide-react"

interface EndTourScreenProps {
  onStartNew: () => void
}

export function EndTourScreen({ onStartNew }: EndTourScreenProps) {
  const tourSummary = {
    deliveries: 13,
    totalAmount: 162000,
    duration: "8h 30m",
    distance: 12.5,
    startTime: "06:00",
    endTime: "14:30",
  }

  return (
    <div className="p-4 space-y-6 max-w-2xl mx-auto pb-8">
      {/* Succès message */}
      <div className="text-center space-y-3 pt-8">
        <div className="w-16 h-16 bg-success/10 border-2 border-success rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8 text-success" />
        </div>
        <div className="space-y-1">
          <h2 className="text-3xl font-bold text-foreground">Tournée complétée !</h2>
          <p className="text-muted-foreground text-sm">Résumé de votre journée de travail</p>
        </div>
      </div>

      {/* Rapport final - Grille */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="pt-4">
            <Zap className="w-5 h-5 text-primary mb-2" />
            <p className="text-xs text-muted-foreground">Livraisons</p>
            <p className="text-2xl font-bold text-primary">{tourSummary.deliveries}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-secondary/5 to-secondary/10 border-secondary/20">
          <CardContent className="pt-4">
            <DollarSign className="w-5 h-5 text-secondary mb-2" />
            <p className="text-xs text-muted-foreground">Collecté</p>
            <p className="text-2xl font-bold text-secondary">{(tourSummary.totalAmount / 1000).toFixed(0)}K</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-accent/5 to-accent/10 border-accent/20">
          <CardContent className="pt-4">
            <Clock className="w-5 h-5 text-accent mb-2" />
            <p className="text-xs text-muted-foreground">Durée</p>
            <p className="text-2xl font-bold text-accent">{tourSummary.duration}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="pt-4">
            <MapPin className="w-5 h-5 text-primary mb-2" />
            <p className="text-xs text-muted-foreground">Distance</p>
            <p className="text-2xl font-bold text-primary">{tourSummary.distance} km</p>
          </CardContent>
        </Card>
      </div>

      {/* Détails horaires */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Détails horaires</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <span className="text-sm text-muted-foreground">Heure de départ</span>
            <span className="text-sm font-semibold font-mono">{tourSummary.startTime}</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <span className="text-sm text-muted-foreground">Heure de fin</span>
            <span className="text-sm font-semibold font-mono">{tourSummary.endTime}</span>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="space-y-3 pt-4">
        <Button onClick={onStartNew} size="lg" className="w-full h-12 font-semibold">
          Commencer une nouvelle tournée
        </Button>
        <Button variant="outline" size="lg" className="w-full h-12 font-semibold bg-transparent">
          Voir l'historique détaillé
        </Button>
      </div>
    </div>
  )
}
