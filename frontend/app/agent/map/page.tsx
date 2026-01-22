"use client"

import { AgentTourLayout } from "@/components/agent/agent-tour-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function MapPage() {
  return (
    <AgentTourLayout>
      <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold">Localisation en temps réel</h1>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Carte interactive</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full h-96 bg-muted rounded-lg flex items-center justify-center text-muted-foreground">
              Intégration Leaflet / Google Maps
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Points de livraison</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              { name: "Boutique Centrale", distance: "0.5 km" },
              { name: "Kiosque Marché", distance: "1.2 km" },
              { name: "Restaurant", distance: "2.1 km" },
            ].map((point, idx) => (
              <div key={idx} className="p-2 bg-muted rounded flex justify-between text-sm">
                <span>{point.name}</span>
                <span className="text-muted-foreground">{point.distance}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AgentTourLayout>
  )
}
