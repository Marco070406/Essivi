"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export function DeliveryMap() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Livraisons en cours</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-muted rounded-lg h-32 flex items-center justify-center text-muted-foreground">
          Carte interactive (Intégration Leaflet)
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Agents actifs</span>
            <Badge>12</Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">En transit</span>
            <Badge variant="secondary">8</Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Complétées</span>
            <Badge variant="outline">4</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
