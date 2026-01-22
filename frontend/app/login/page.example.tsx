/**
 * Page de Login Agent - Intégration avec le backend
 */

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth-provider'
import { useAgentLogin } from '@/hooks/use-api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'

export default function AgentLoginPage() {
  const router = useRouter()
  const { login } = useAuth()
  const { login: apiLogin, loading, error } = useAgentLogin()
  const { toast } = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email || !password) {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Veuillez remplir tous les champs',
      })
      return
    }

    try {
      const response = await apiLogin(email, password)
      
      if (response.agent) {
        login(response.access_token, {
          id: response.agent.id,
          name: response.agent.name,
          email: response.agent.email,
          phone: response.agent.phone,
          role: response.agent.role,
        })

        toast({
          title: 'Succès',
          description: `Bienvenue ${response.agent.name}!`,
        })
      }
    } catch (err) {
      console.error('Login error:', err)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-white">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">ESSIVI</h1>
          <p className="text-gray-600 mt-2">Plateforme de Distribution d'Eau</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <Input
              type="email"
              placeholder="agent@essivi.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mot de passe
            </label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            className="w-full bg-blue-600 hover:bg-blue-700"
            disabled={loading}
          >
            {loading ? 'Connexion en cours...' : 'Se connecter'}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t text-center">
          <p className="text-sm text-gray-600">
            Pas de compte?{' '}
            <button
              onClick={() => router.push('/register')}
              className="text-blue-600 hover:underline font-medium"
            >
              S'inscrire
            </button>
          </p>
        </div>
      </Card>
    </div>
  )
}
