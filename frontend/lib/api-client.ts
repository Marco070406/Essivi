/**
 * Centralized API Client for ESSIVI Backend
 */

import type {
  LoginRequest,
  ClientLoginRequest,
  AuthResponse,
  Agent,
  Client,
  Order,
  CreateOrderRequest,
  Delivery,
  CreateDeliveryRequest,
  GPSLocation,
  GPSLocationResponse,
  DeliveryValidation,
  DeliveryValidationResponse,
  AgentRoute,
  SMSRequest,
  SMSResponse,
  Notification,
  NotificationResponse,
  APIError,
} from './api-types'

class APIClient {
  private baseURL: string
  private token: string | null = null

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
  }

  /**
   * Set authentication token
   */
  setToken(token: string | null) {
    this.token = token
  }

  /**
   * Get authentication token
   */
  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token')
    }
    return this.token
  }

  /**
   * Make API request
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    }

    const token = this.getToken()
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.error || `API Error: ${response.status}`
        )
      }

      return data
    } catch (error) {
      console.error(`API Error: ${endpoint}`, error)
      throw error
    }
  }

  // ==================== AUTH ====================

  async agentLogin(credentials: LoginRequest): Promise<AuthResponse> {
    return this.request('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
  }

  async clientLogin(credentials: ClientLoginRequest): Promise<AuthResponse> {
    return this.request('/api/v1/auth/client-login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
  }

  async registerAgent(data: Omit<Agent, 'id' | 'created_at' | 'updated_at'> & { password: string }): Promise<AuthResponse> {
    return this.request('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // ==================== AGENTS ====================

  async listAgents(): Promise<Agent[]> {
    return this.request('/api/v1/agents', {
      method: 'GET',
    })
  }

  async getAgent(id: number): Promise<Agent> {
    return this.request(`/api/v1/agents/${id}`, {
      method: 'GET',
    })
  }

  async createAgent(data: Omit<Agent, 'id' | 'created_at' | 'updated_at'> & { password: string }): Promise<Agent> {
    return this.request('/api/v1/agents', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // ==================== CLIENTS ====================

  async listClients(): Promise<Client[]> {
    return this.request('/api/v1/clients', {
      method: 'GET',
    })
  }

  async getClient(id: number): Promise<Client> {
    return this.request(`/api/v1/clients/${id}`, {
      method: 'GET',
    })
  }

  async createClient(data: Omit<Client, 'id' | 'created_at' | 'updated_at'>): Promise<Client> {
    return this.request('/api/v1/clients', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // ==================== ORDERS ====================

  async listOrders(): Promise<Order[]> {
    return this.request('/api/v1/orders', {
      method: 'GET',
    })
  }

  async getOrder(id: number): Promise<Order> {
    return this.request(`/api/v1/orders/${id}`, {
      method: 'GET',
    })
  }

  async createOrder(data: CreateOrderRequest): Promise<Order> {
    return this.request('/api/v1/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateOrderStatus(id: number, status: string): Promise<Order> {
    return this.request(`/api/v1/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    })
  }

  // ==================== DELIVERIES ====================

  async listDeliveries(): Promise<Delivery[]> {
    return this.request('/api/v1/deliveries', {
      method: 'GET',
    })
  }

  async getDelivery(id: number): Promise<Delivery> {
    return this.request(`/api/v1/deliveries/${id}`, {
      method: 'GET',
    })
  }

  async createDelivery(data: CreateDeliveryRequest): Promise<Delivery> {
    return this.request('/api/v1/deliveries', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateDeliveryStatus(id: number, status: string): Promise<Delivery> {
    return this.request(`/api/v1/deliveries/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    })
  }

  // ==================== GPS ====================

  async saveGPSLocation(location: GPSLocation): Promise<GPSLocationResponse> {
    return this.request('/api/v1/gps/location', {
      method: 'POST',
      body: JSON.stringify(location),
    })
  }

  async getAgentRoute(agentId: number, minutes: number = 60): Promise<AgentRoute[]> {
    return this.request(`/api/v1/gps/route/${agentId}?minutes=${minutes}`, {
      method: 'GET',
    })
  }

  async getActiveAgentsMap(): Promise<any[]> {
    return this.request('/api/v1/gps/active-agents', {
      method: 'GET',
    })
  }

  async validateDeliveryLocation(validation: DeliveryValidation): Promise<DeliveryValidationResponse> {
    return this.request('/api/v1/gps/validate-delivery', {
      method: 'POST',
      body: JSON.stringify(validation),
    })
  }

  // ==================== SMS ====================

  async sendSMS(data: SMSRequest): Promise<SMSResponse> {
    return this.request('/api/v1/sms/send', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // ==================== NOTIFICATIONS ====================

  async getUnreadNotifications(userType: 'agent' | 'client'): Promise<Notification[]> {
    return this.request(`/api/v1/notifications/unread?type=${userType}`, {
      method: 'GET',
    })
  }

  async markNotificationAsRead(notificationId: number): Promise<Notification> {
    return this.request(`/api/v1/notifications/${notificationId}/read`, {
      method: 'PUT',
    })
  }

  // ==================== HEALTH ====================

  async health(): Promise<{ status: string }> {
    return this.request('/health', {
      method: 'GET',
    })
  }
}

// Export singleton instance
export const apiClient = new APIClient()
export type { APIClient }
