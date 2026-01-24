/**
 * API Hooks - Réutilisables dans les composants
 */

'use client'

import { useState, useCallback } from 'react'
import { useToast } from '@/hooks/use-toast'
import { apiClient } from '@/lib/api-client'
import type {
  Agent,
  Client,
  Order,
  CreateOrderRequest,
  Delivery,
  CreateDeliveryRequest,
  GPSLocation,
  SMSRequest,
  Notification,
} from '@/lib/api-types'

// ==================== useAgentLogin ====================

export function useAgentLogin() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const login = useCallback(
    async (email: string, password: string) => {
      setLoading(true)
      setError(null)
      try {
        const response = await apiClient.agentLogin({ email, password })
        apiClient.setToken(response.access_token)
        return response
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erreur de connexion'
        setError(message)
        toast({
          variant: 'destructive',
          title: 'Erreur',
          description: message,
        })
        throw err
      } finally {
        setLoading(false)
      }
    },
    [toast]
  )

  return { login, loading, error }
}

// ==================== useClientLogin ====================

export function useClientLogin() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const login = useCallback(
    async (phone: string, pin: string) => {
      setLoading(true)
      setError(null)
      try {
        const response = await apiClient.clientLogin({ phone, pin })
        apiClient.setToken(response.access_token)
        return response
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erreur de connexion'
        setError(message)
        toast({
          variant: 'destructive',
          title: 'Erreur',
          description: message,
        })
        throw err
      } finally {
        setLoading(false)
      }
    },
    [toast]
  )

  return { login, loading, error }
}

// ==================== useAgents ====================

export function useAgents() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const listAgents = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await apiClient.listAgents()
      setAgents(data)
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const createAgent = useCallback(
    async (data: any) => {
      try {
        const agent = await apiClient.createAgent(data)
        setAgents((prev) => [...prev, agent])
        return agent
      } catch (err) {
        throw err
      }
    },
    []
  )

  const updateAgent = useCallback(
    async (id: number, data: any) => {
      try {
        const agent = await apiClient.updateAgent(id, data)
        setAgents((prev) => prev.map((a) => (a.id === id ? agent : a)))
        return agent
      } catch (err) {
        throw err
      }
    },
    []
  )

  return { agents, listAgents, createAgent, updateAgent, loading, error }
}

// ==================== useClients ====================

export function useClients() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const listClients = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await apiClient.listClients()
      setClients(data)
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const createClient = useCallback(
    async (data: any) => {
      try {
        const client = await apiClient.createClient(data)
        setClients((prev) => [...prev, client])
        return client
      } catch (err) {
        throw err
      }
    },
    []
  )



  const updateClient = useCallback(
    async (id: number, data: any) => {
      try {
        const client = await apiClient.updateClient(id, data)
        setClients((prev) => prev.map((c) => (c.id === id ? client : c)))
        return client
      } catch (err) {
        throw err
      }
    },
    []
  )

  return { clients, listClients, createClient, updateClient, loading, error }
}

// ==================== useOrders ====================

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const listOrders = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await apiClient.listOrders()
      setOrders(data)
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const listMyOrders = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await apiClient.listMyOrders()
      setOrders(data)
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const createOrder = useCallback(
    async (data: CreateOrderRequest) => {
      try {
        const order = await apiClient.createOrder(data)
        setOrders((prev) => [...prev, order])
        toast({
          title: 'Succès',
          description: 'Commande créée avec succès',
        })
        return order
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erreur'
        toast({
          variant: 'destructive',
          title: 'Erreur',
          description: message,
        })
        throw err
      }
    },
    [toast]
  )

  const updateOrderStatus = useCallback(
    async (orderId: number, status: string, extraData: Record<string, any> = {}) => {
      try {
        const order = await apiClient.updateOrderStatus(orderId, status, extraData)
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? order : o))
        )
        return order
      } catch (err) {
        throw err
      }
    },
    []
  )

  return { orders, listOrders, listMyOrders, createOrder, updateOrderStatus, loading, error }
}

// ==================== useDeliveries ====================

export function useDeliveries() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const listDeliveries = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await apiClient.listDeliveries()
      setDeliveries(data)
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const listMyDeliveries = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await apiClient.listMyDeliveries()
      setDeliveries(data)
      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const createDelivery = useCallback(
    async (data: CreateDeliveryRequest) => {
      try {
        const delivery = await apiClient.createDelivery(data)
        setDeliveries((prev) => [...prev, delivery])
        return delivery
      } catch (err) {
        throw err
      }
    },
    []
  )

  const updateDeliveryStatus = useCallback(
    async (deliveryId: number, status: string) => {
      try {
        const delivery = await apiClient.updateDeliveryStatus(deliveryId, status)
        setDeliveries((prev) =>
          prev.map((d) => (d.id === deliveryId ? delivery : d))
        )
        return delivery
      } catch (err) {
        throw err
      }
    },
    []
  )

  const updateDelivery = useCallback(
    async (id: number, data: any) => {
      try {
        const delivery = await apiClient.updateDelivery(id, data)
        setDeliveries((prev) => prev.map((d) => (d.id === id ? delivery : d)))
        return delivery
      } catch (err) {
        throw err
      }
    },
    []
  )

  return { deliveries, listDeliveries, listMyDeliveries, createDelivery, updateDeliveryStatus, updateDelivery, loading, error }
}

// ==================== useGPS ====================

export function useGPS() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const saveLocation = useCallback(
    async (location: GPSLocation) => {
      setLoading(true)
      setError(null)
      try {
        const result = await apiClient.saveGPSLocation(location)
        return result
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erreur GPS'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const validateLocation = useCallback(
    async (
      agentLat: number,
      agentLon: number,
      clientLat: number,
      clientLon: number
    ) => {
      setLoading(true)
      setError(null)
      try {
        const result = await apiClient.validateDeliveryLocation({
          agent_lat: agentLat,
          agent_lon: agentLon,
          client_lat: clientLat,
          client_lon: clientLon,
        })
        return result
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erreur de validation'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const getRoute = useCallback(
    async (agentId: number, minutes?: number) => {
      try {
        const route = await apiClient.getAgentRoute(agentId, minutes)
        return route
      } catch (err) {
        throw err
      }
    },
    []
  )

  const listActiveAgents = useCallback(
    async () => {
      setLoading(true)
      setError(null)
      try {
        return await apiClient.getActiveAgentsMap()
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erreur'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return { saveLocation, validateLocation, getRoute, listActiveAgents, loading, error }
}

// ==================== useSMS ====================

export function useSMS() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const sendSMS = useCallback(
    async (phone: string, message: string) => {
      setLoading(true)
      setError(null)
      try {
        const result = await apiClient.sendSMS({ phone, message })
        if (result.status === 'success') {
          toast({
            title: 'SMS envoyé',
            description: `Message envoyé à ${phone}`,
          })
        }
        return result
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erreur SMS'
        setError(message)
        toast({
          variant: 'destructive',
          title: 'Erreur',
          description: message,
        })
        throw err
      } finally {
        setLoading(false)
      }
    },
    [toast]
  )

  return { sendSMS, loading, error }
}

// ==================== useNotifications ====================

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getUnread = useCallback(
    async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await apiClient.getUnreadNotifications()
        setNotifications(data)
        return data
      } catch (err) {
        // Silently fail for notifications - don't spam console
        // Backend might be restarting or notifications service unavailable
        setNotifications([])
        return []
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const getAll = useCallback(
    async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await apiClient.getAllNotifications()
        setNotifications(data)
        return data
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erreur'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const markAsRead = useCallback(
    async (notificationId: number) => {
      try {
        await apiClient.markNotificationAsRead(notificationId)
        setNotifications((prev) =>
          prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
        )
      } catch (err) {
        throw err
      }
    },
    []
  )

  const markAllRead = useCallback(
    async () => {
      try {
        await apiClient.markAllNotificationsAsRead()
        setNotifications([])
      } catch (err) {
        throw err
      }
    },
    []
  )

  return { notifications, getUnread, getAll, markAsRead, markAllRead, loading, error }
}
