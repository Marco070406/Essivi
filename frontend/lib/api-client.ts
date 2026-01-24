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
  public onUnauthorized?: () => void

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
   * Get authentication token from storage
   */
  getToken(): string | null {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token')
      // Defensive check against stringified "null" or "undefined"
      if (!token || token === 'null' || token === 'undefined' || token === '') {
        return null
      }
      return token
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
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    // Add optional headers from options
    if (options.headers) {
      const extraHeaders = options.headers as Record<string, string>
      Object.assign(headers, extraHeaders)
    }

    const isAuthEndpoint = endpoint.includes('/auth/') || endpoint.includes('/login') || endpoint === '/health'
    const token = this.getToken()

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    } else if (!isAuthEndpoint) {
      console.warn(`[API Client] Blocking request to protected endpoint ${endpoint} (No token available)`)
      throw new Error('Authentication required')
    }

    // Timeout logic
    const timeout = Number(process.env.NEXT_PUBLIC_API_TIMEOUT) || 10000
    const controller = new AbortController()
    const id = setTimeout(() => controller.abort(), timeout)

    console.log(`[API Debug] Fetching: ${url}`, { method: options.method || 'GET', headers })

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      })

      clearTimeout(id)

      let data: any
      const contentType = response.headers.get('content-type')
      if (contentType && contentType.includes('application/json')) {
        data = await response.json()
      } else {
        data = { message: await response.text() }
      }

      if (!response.ok) {
        // Handle 401 Unauthorized (exclude auth endpoints to allow login/2FA errors, but ALLOW logout to trigger global handler)
        const isAuthEndpoint = (endpoint.includes('/auth/') || endpoint.includes('/login')) && !endpoint.includes('logout')

        // Only log error if it's NOT a handled 401 and NOT a handled 403 on auth endpoints
        const isHandledError = (response.status === 401 && !isAuthEndpoint) || (response.status === 403 && isAuthEndpoint)

        if (!isHandledError) {
          console.error(`API Error ${response.status} on ${endpoint}:`, data)
        }

        if (response.status === 401 && this.onUnauthorized && !isAuthEndpoint) {
          console.warn(`[API Client] Unauthorized (401) on ${endpoint}. Triggering logout callback.`)
          this.onUnauthorized()
        }

        const errorMessage = data.error || data.message || `API Error: ${response.status}`
        throw new Error(errorMessage)
      }

      return data
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.error(`Request timeout after ${timeout}ms on ${endpoint}`)
        throw new Error(`Request timeout after ${timeout}ms`)
      }
      // Don't spam console with fetch errors (backend might be restarting)
      throw error
    }
  }

  // ==================== AUTH ====================

  async unifiedLogin(data: { identifier: string; secret: string }): Promise<AuthResponse> {
    return this.request('/api/v1/auth/unified-login', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async agentLogin(data: LoginRequest): Promise<AuthResponse> {
    return this.unifiedLogin({ identifier: data.email, secret: data.password })
  }

  async clientLogin(data: ClientLoginRequest): Promise<AuthResponse> {
    return this.unifiedLogin({ identifier: data.phone, secret: data.pin })
  }

  async verify2FA(data: { user_id: number; user_type: string; code: string; remember_me?: boolean }): Promise<AuthResponse> {
    return this.request('/api/v1/auth/verify-2fa', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async resend2FA(data: { user_id: number; user_type: string }): Promise<{ message: string }> {
    return this.request('/api/v1/auth/resend-2fa', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async registerAgent(data: Omit<Agent, 'id' | 'created_at' | 'updated_at'> & { password: string }): Promise<AuthResponse> {
    return this.request('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async logout(): Promise<{ message: string }> {
    try {
      return await this.request('/api/v1/auth/logout', {
        method: 'DELETE',
      })
    } catch (e) {
      console.warn('Backend logout failed, proceeding with local logout', e)
      return { message: 'Logged out locally' }
    }
  }

  async logoutAll(): Promise<{ message: string }> {
    return this.request('/api/v1/auth/logout-all', {
      method: 'DELETE',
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

  async updateAgent(id: number, data: Partial<Agent> & { password?: string }): Promise<Agent> {
    return this.request(`/api/v1/agents/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteAgent(id: number): Promise<{ message: string }> {
    return this.request(`/api/v1/agents/${id}`, {
      method: 'DELETE',
    })
  }

  async getLiveGPSPositions(): Promise<any[]> {
    return this.request('/api/v1/gps/live-positions', {
      method: 'GET',
    })
  }


  // ==================== CLIENTS ====================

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

  async updateClient(id: number, data: Partial<Client>): Promise<Client> {
    return this.request(`/api/v1/clients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  // ==================== ORDERS ====================

  async listOrders(): Promise<Order[]> {
    return this.request('/api/v1/orders', {
      method: 'GET',
    })
  }

  async listMyOrders(): Promise<Order[]> {
    return this.request('/api/v1/orders/my', {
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

  async updateOrderStatus(id: number, status: string, extraData: Record<string, any> = {}): Promise<Order> {
    return this.request(`/api/v1/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status, ...extraData }),
    })
  }

  // ==================== DELIVERIES ====================

  async listDeliveries(): Promise<Delivery[]> {
    return this.request('/api/v1/deliveries', {
      method: 'GET',
    })
  }

  async listMyDeliveries(): Promise<Delivery[]> {
    return this.request('/api/v1/deliveries/my', {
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



  async updateDelivery(id: number, data: Partial<Delivery>): Promise<Delivery> {
    return this.request(`/api/v1/deliveries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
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

  async getUnreadNotifications(): Promise<Notification[]> {
    return this.request('/api/v1/notifications/unread', {
      method: 'GET',
    })
  }

  async getAllNotifications(): Promise<Notification[]> {
    return this.request('/api/v1/notifications/all', {
      method: 'GET',
    })
  }

  async markNotificationAsRead(id: number): Promise<void> {
    return this.request(`/api/v1/notifications/mark-read/${id}`, {
      method: 'POST',
    })
  }

  async markAllNotificationsAsRead(): Promise<void> {
    return this.request('/api/v1/notifications/mark-all-read', {
      method: 'POST',
    })
  }

  // ==================== HEALTH ====================

  // ==================== SETTINGS ====================

  async getSettings(): Promise<Record<string, any>> {
    return this.request('/api/v1/settings', {
      method: 'GET',
    })
  }

  async updateSettings(settings: Record<string, any>): Promise<{ message: string }> {
    return this.request('/api/v1/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    })
  }

  async getReportStats(): Promise<any> {
    return this.request('/api/v1/reports/stats', {
      method: 'GET',
    })
  }

  async sendReportEmail(email: string, data: any): Promise<{ message: string }> {
    return this.request('/api/v1/reports/send-email', {
      method: 'POST',
      body: JSON.stringify({ email, data }),
    })
  }

  async getSalesComparison(): Promise<any[]> {
    return this.request('/api/v1/reports/sales-comparison', {
      method: 'GET',
    })
  }

  async getAgentPerformanceRanking(): Promise<any[]> {
    return this.request('/api/v1/reports/agent-performance', {
      method: 'GET',
    })
  }

  async getZoneStats(): Promise<any[]> {
    return this.request('/api/v1/reports/zone-stats', {
      method: 'GET',
    })
  }

  async getConnectionLogs(): Promise<any[]> {
    return this.request('/api/v1/logs/connections', {
      method: 'GET',
    })
  }

  async getActivityLogs(): Promise<any[]> {
    return this.request('/api/v1/logs/activity', {
      method: 'GET',
    })
  }
}

// Export singleton instance
export const apiClient = new APIClient()
export type { APIClient }
