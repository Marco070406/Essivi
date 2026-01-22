/**
 * Composant Liste des Commandes - Intégration API
 */

'use client'

import { useEffect } from 'react'
import { useOrders } from '@/hooks/use-api'
import { useAuth } from '@/components/auth-provider'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, Plus, Trash2 } from 'lucide-react'

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  assigned: 'bg-blue-100 text-blue-800',
  in_transit: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export function OrdersList() {
  const { user } = useAuth()
  const { orders, listOrders, loading, error } = useOrders()

  useEffect(() => {
    listOrders()
  }, [listOrders])

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    try {
      // À implémenter: updateOrderStatus(orderId, newStatus)
      console.log(`Mise à jour commande ${orderId} au statut ${newStatus}`)
    } catch (err) {
      console.error('Erreur:', err)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (error) {
    return (
      <Card className="p-4 bg-red-50 border-red-200">
        <p className="text-red-700">Erreur: {error}</p>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Commandes ({orders.length})</h2>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Nouvelle commande
        </Button>
      </div>

      {orders.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-gray-500">Aucune commande trouvée</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold">
                    Commande #{order.id}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Client: {order.client_name}
                  </p>
                </div>
                <Badge
                  className={statusColors[order.status] || 'bg-gray-100 text-gray-800'}
                >
                  {order.status}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-500">Montant</p>
                  <p className="text-xl font-semibold text-green-600">
                    {order.total_amount.toLocaleString()} FCFA
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Date de livraison</p>
                  <p className="font-semibold">
                    {order.delivery_date
                      ? new Date(order.delivery_date).toLocaleDateString('fr-FR')
                      : 'Non définie'}
                  </p>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-500 mb-2">Articles</p>
                <div className="flex flex-wrap gap-2">
                  {Array.isArray(order.items)
                    ? order.items.map((item, idx) => (
                        <Badge key={idx} variant="secondary">
                          {item}
                        </Badge>
                      ))
                    : <span className="text-gray-500">Aucun article</span>}
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => console.log('Afficher détails')}
                >
                  Détails
                </Button>
                {order.status === 'pending' && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(order.id, 'assigned')}
                    >
                      Assigner
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleStatusChange(order.id, 'cancelled')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </>
                )}
              </div>

              <div className="text-xs text-gray-400 mt-4 pt-4 border-t">
                Créée le {new Date(order.created_at).toLocaleString('fr-FR')}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
