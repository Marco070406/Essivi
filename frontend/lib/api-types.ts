/**
 * API Types - Réponses du backend ESSIVI
 */

// ==================== Auth ====================
export interface LoginRequest {
  email: string
  password: string
}

export interface ClientLoginRequest {
  phone: string
  pin: string
}

export interface AuthResponse {
  access_token: string
  agent?: Agent
  client?: Client
  two_factor_required?: boolean
  user_id?: number
  user_type?: string
}

export type User = Agent | Client

// ==================== User Models ====================
export interface Agent {
  id: number
  name: string
  email: string
  phone: string
  role: string
  tricycle_id?: string | null
  status: string
  photo_url?: string | null
  hire_date?: string
  created_at: string
  updated_at: string
}

export interface Client {
  id: number
  name: string
  phone: string
  contact_person?: string
  email?: string
  location?: string
  latitude?: number
  longitude?: number
  credit: number
  status: string
  role?: string
  orders?: number
  created_at: string
  updated_at: string
}

// ==================== Orders ====================
export interface Order {
  id: number
  client_id: number
  client_name?: string
  agent_id?: number
  items: string[] | Record<string, any>
  total_amount: number
  delivery_date?: string
  eta?: string // Estimated Time of Arrival
  delivery_address?: string
  status: string // pending, assigned, in_transit, delivered, cancelled
  notes?: string
  created_at: string
  updated_at: string
}

export interface CreateOrderRequest {
  client_id: number
  items: string[] | Record<string, any>
  total_amount: number
  delivery_date?: string
  delivery_address?: string
  notes?: string
}

// ==================== Deliveries ====================
export interface Delivery {
  id: number
  agent_id: number
  agent_name?: string
  client_id: number
  client_name?: string
  amount: number
  latitude?: number
  longitude?: number
  distance_validated: boolean
  photo_url?: string | null
  signature_url?: string | null
  notes?: string
  status: string // pending, in_transit, completed, failed
  duration?: number // in minutes
  is_suspicious?: boolean
  created_at: string
  updated_at: string
}

export interface CreateDeliveryRequest {
  agent_id: number
  client_id: number
  amount: number
  notes?: string
}

// ==================== GPS ====================
export interface GPSLocation {
  latitude: number
  longitude: number
  accuracy?: number
  speed?: number
}

export interface GPSLocationResponse {
  id: number
  timestamp: string
}

export interface DeliveryValidation {
  agent_lat: number
  agent_lon: number
  client_lat: number
  client_lon: number
  max_distance_m?: number
}

export interface DeliveryValidationResponse {
  valid: boolean
  distance_meters: number
}

export interface AgentRoute {
  latitude: number
  longitude: number
  created_at: string
}

// ==================== SMS ====================
export interface SMSRequest {
  phone: string
  message: string
}

export interface SMSResponse {
  status: 'success' | 'error'
  message_id?: string
  timestamp: string
  message?: string
}

// ==================== Notifications ====================
export interface Notification {
  id: number
  user_id: number
  user_type: string // 'agent' | 'client'
  title: string
  message: string
  action_type?: string
  action_data?: Record<string, any>
  read: boolean
  read_at?: string | null
  created_at: string
}

export interface NotificationResponse {
  notifications: Notification[]
  unread_count: number
}

// ==================== API Error ====================
export interface APIError {
  error: string
  message?: string
  status?: number
}

// ==================== Pagination ====================
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  per_page: number
  total_pages: number
}

// ==================== Response Wrapper ====================
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}
