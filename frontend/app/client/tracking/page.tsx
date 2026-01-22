"use client"

import { ClientLayout } from "@/components/client/client-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Clock, User } from "lucide-react"

export default function TrackingPage() {
  return (
    <ClientLayout>
      <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold">Suivi des commandes</h1>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center justify-between">
              <span>CMD-045</span>
              <Badge className="bg-secondary">En cours</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted/50 rounded-lg h-48 flex items-center justify-center mb-4">
              Carte de suivi en temps réel
            </div>

            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-secondary" />
                  <div className="w-0.5 h-12 bg-border" />
                </div>
                <div className="pb-4">
                  <p className="text-sm font-medium">Commandé</p>
                  <p className="text-xs text-muted-foreground">09 Dec 10:30</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-secondary" />
                  <div className="w-0.5 h-12 bg-border" />
                </div>
                <div className="pb-4">
                  <p className="text-sm font-medium">Acceptée</p>
                  <p className="text-xs text-muted-foreground">09 Dec 10:35</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-secondary" />
                  <div className="w-0.5 h-12 bg-border" />
                </div>
                <div className="pb-4">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <p className="text-sm font-medium">Agent assigné</p>
                  </div>
                  <p className="text-xs text-muted-foreground">Mamadou Diallo (TRC-001)</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-secondary" />
                  <div className="w-0.5 h-12 bg-border" />
                </div>
                <div className="pb-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <p className="text-sm font-medium">En route</p>
                  </div>
                  <p className="text-xs text-muted-foreground">ETA: 14h45</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-border" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <p className="text-sm font-medium text-muted-foreground">Livraison</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Détails agent</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="p-3 bg-muted rounded">
              <p className="font-medium text-sm">Mamadou Diallo</p>
              <p className="text-xs text-muted-foreground mt-1">+221 77 123 45 67</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </ClientLayout>
  )
}
