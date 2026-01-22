'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth-provider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export default function ClientLoginPage() {
  const router = useRouter()
  const { login } = useAuth()
  const { toast } = useToast()

  const [phone, setPhone] = useState('')
  const [pin, setPin] = useState('')
  const [step, setStep] = useState<'phone' | 'pin'>('phone')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!phone || phone.length < 7) {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Veuillez entrer un numéro de téléphone valide',
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/api/clients/request-pin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de la demande du PIN')
      }

      setStep('pin')
      toast({
        title: 'Succès',
        description: 'Code PIN envoyé par SMS',
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur réseau'
      setError(message)
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: message,
      })
    } finally {
      setLoading(false)
    }
  }

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!pin || pin.length < 4) {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Le code PIN doit avoir au moins 4 chiffres',
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/api/clients/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, pin }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'PIN invalide')
      }

      login(data.access_token, {
        id: data.client.id,
        name: data.client.name,
        phone: data.client.phone,
      })

      toast({
        title: 'Succès',
        description: `Bienvenue ${data.client.name}!`,
      })

      router.push('/client/dashboard')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur de connexion'
      setError(message)
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: message,
      })
      setPin('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-50 to-white">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">ESSIVI</h1>
          <p className="text-gray-600 mt-2">Client - Plateforme d'Eau</p>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handlePhoneSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Numéro de téléphone
              </label>
              <Input
                type="tel"
                placeholder="+221 77 123 45 67"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={loading}
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700"
              disabled={loading}
            >
              {loading ? 'Chargement...' : 'Continuer'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-2">
                Connecté avec: <strong>{phone}</strong>
              </p>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Code PIN
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                disabled={loading}
                placeholder="0000"
                className="w-full text-center text-2xl tracking-widest border border-gray-300 rounded-md p-3"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700"
              disabled={loading}
            >
              {loading ? 'Vérification...' : 'Se connecter'}
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => {
                setStep('phone')
                setPin('')
                setError('')
              }}
              disabled={loading}
            >
              Changer de numéro
            </Button>
          </form>
        )}
      </Card>
    </div>
  )
}