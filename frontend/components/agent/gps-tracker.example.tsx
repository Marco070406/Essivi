/**
 * Composant GPS - Tracking et Validation de Livraison
 */

'use client'

import { useState, useEffect } from 'react'
import { useGPS } from '@/hooks/use-api'
import { useAuth } from '@/components/auth-provider'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MapPin, Navigation, CheckCircle2, AlertCircle } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface DeliveryLocation {
  clientLat: number
  clientLon: number
  clientName: string
  deliveryId: number
}

export function GPSTracker({ delivery }: { delivery: DeliveryLocation }) {
  const { user } = useAuth()
  const { saveLocation, validateLocation, loading, error } = useGPS()
  const { toast } = useToast()

  const [currentLat, setCurrentLat] = useState<number | null>(null)
  const [currentLon, setCurrentLon] = useState<number | null>(null)
  const [isValid, setIsValid] = useState(false)
  const [distance, setDistance] = useState<number | null>(null)
  const [tracking, setTracking] = useState(false)

  // Obtenir la position géographique au démarrage
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          setCurrentLat(latitude)
          setCurrentLon(longitude)
          saveLocationToBackend(latitude, longitude)
        },
        (error) => {
          console.error('Erreur GPS:', error)
          toast({
            variant: 'destructive',
            title: 'Erreur GPS',
            description: 'Impossible d\'obtenir votre position',
          })
        }
      )
    }
  }, [])

  // Suivi continu de la position
  useEffect(() => {
    if (!tracking) return

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        setCurrentLat(latitude)
        setCurrentLon(longitude)
        saveLocationToBackend(latitude, longitude)
      },
      (error) => console.error('Erreur suivi GPS:', error),
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [tracking])

  const saveLocationToBackend = async (lat: number, lon: number) => {
    try {
      await saveLocation({
        latitude: lat,
        longitude: lon,
        accuracy: 5,
      })
    } catch (err) {
      console.error('Erreur sauvegarde position:', err)
    }
  }

  const handleValidateDelivery = async () => {
    if (!currentLat || !currentLon) {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Position non disponible',
      })
      return
    }

    try {
      const result = await validateLocation(
        currentLat,
        currentLon,
        delivery.clientLat,
        delivery.clientLon
      )

      setIsValid(result.valid)
      setDistance(result.distance_meters)

      if (result.valid) {
        toast({
          title: 'Succès',
          description: `Vous êtes à ${result.distance_meters.toFixed(0)}m du client`,
        })
      } else {
        toast({
          variant: 'destructive',
          title: 'Trop loin',
          description: `Distance: ${result.distance_meters.toFixed(0)}m (Max: 50m)`,
        })
      }
    } catch (err) {
      console.error('Erreur validation:', err)
    }
  }

  const handleStartTracking = () => {
    setTracking(!tracking)
    if (!tracking) {
      toast({
        title: 'Suivi activé',
        description: 'Votre position est enregistrée en temps réel',
      })
    } else {
      toast({
        title: 'Suivi désactivé',
        description: 'Enregistrement de position arrêté',
      })
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              Localisation de Livraison
            </h3>
            <Badge variant={tracking ? 'default' : 'secondary'}>
              {tracking ? 'En suivi' : 'Arrêté'}
            </Badge>
          </div>

          {/* Position Client */}
          <div className="bg-white rounded p-4">
            <p className="text-sm text-gray-600 mb-2">Localisation Client</p>
            <p className="font-semibold">{delivery.clientName}</p>
            <p className="text-sm text-gray-500">
              {delivery.clientLat.toFixed(4)}, {delivery.clientLon.toFixed(4)}
            </p>
          </div>

          {/* Position Courante */}
          {currentLat && currentLon && (
            <div className="bg-white rounded p-4">
              <p className="text-sm text-gray-600 mb-2">Votre Position</p>
              <p className="text-sm text-gray-500">
                {currentLat.toFixed(4)}, {currentLon.toFixed(4)}
              </p>

              {distance !== null && (
                <div className="mt-3 flex items-center gap-2">
                  {isValid ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <span className="text-green-600 font-semibold">
                        À proximité ({distance.toFixed(0)}m)
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      <span className="text-red-600 font-semibold">
                        Trop loin ({distance.toFixed(0)}m)
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Boutons d'action */}
          <div className="flex gap-2">
            <Button
              onClick={handleStartTracking}
              className={tracking ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}
              disabled={loading}
            >
              <Navigation className="w-4 h-4 mr-2" />
              {tracking ? 'Arrêter suivi' : 'Commencer suivi'}
            </Button>

            <Button
              onClick={handleValidateDelivery}
              variant="outline"
              disabled={!currentLat || loading}
            >
              Valider Localisation
            </Button>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
              {error}
            </div>
          )}

          {isValid && (
            <div className="p-3 bg-green-50 border border-green-200 rounded text-green-700 text-sm">
              ✓ Vous êtes à la bonne localisation. Vous pouvez effectuer la livraison.
            </div>
          )}
        </div>
      </Card>

      {/* Infos Supplémentaires */}
      <Card className="p-4 bg-gray-50">
        <h4 className="font-semibold text-sm mb-2">Notes GPS</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Precision requise: ±50m du client</li>
          <li>• Le GPS fonctionne mieux en plein air</li>
          <li>• Assurez-vous que la géolocalisation est activée</li>
          <li>• Position mise à jour toutes les 5 secondes</li>
        </ul>
      </Card>
    </div>
  )
}
