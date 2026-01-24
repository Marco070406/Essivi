"use client"

import { useEffect, useRef } from "react"
import { useGPS } from "@/hooks/use-api"
import { useAuth } from "@/components/auth-provider"

/**
 * HeadlessGPSTracker
 * Envoie périodiquement la position de l'agent au backend sans UI.
 */
export function HeadlessGPSTracker() {
    const { user } = useAuth()
    const { saveLocation } = useGPS()
    const watchIdRef = useRef<number | null>(null)
    const lastUpdateRef = useRef<number>(0)

    useEffect(() => {
        // Uniquement pour les agents
        if (user?.role?.toLowerCase() !== "agent") return

        if (!("geolocation" in navigator)) {
            console.warn("Géolocalisation non supportée")
            return
        }

        const startTracking = () => {
            watchIdRef.current = navigator.geolocation.watchPosition(
                async (position) => {
                    const now = Date.now()
                    // Throttle updates: Max 1 per 30 seconds to save battery/bandwidth
                    if (now - lastUpdateRef.current < 30000) return

                    const { latitude, longitude, accuracy, speed } = position.coords
                    try {
                        await saveLocation({
                            latitude,
                            longitude,
                            accuracy: accuracy || undefined,
                            speed: speed || undefined
                        })
                        lastUpdateRef.current = now
                    } catch (e) {
                        console.error("Erreur saveLocation background:", e)
                    }
                },
                (err) => {
                    // Silently fail - GPS might not be available on desktop or permissions denied
                    // This is expected behavior and not an error
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
            )
        }

        startTracking()

        return () => {
            if (watchIdRef.current !== null) {
                navigator.geolocation.clearWatch(watchIdRef.current)
            }
        }
    }, [user, saveLocation])

    return null // Ce composant n'affiche rien
}
