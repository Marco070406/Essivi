"use client"

import React, { createContext, useContext, useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { apiClient } from "@/lib/api-client"
import type { User } from "@/lib/api-types"
import { useToast } from "@/hooks/use-toast"

interface AuthContextType {
  user: User | null
  token: string | null
  login: (token: string, user: User, rememberMe?: boolean) => void
  logout: () => void
  isLoading: boolean
  isAdmin: boolean
  isSuperAdmin: boolean
  isManager: boolean
  isSupervisor: boolean
  isAgent: boolean
  isClient: boolean
  updateUser: (user: User) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const isLoggingOut = useRef(false)
  const router = useRouter()

  // --- Session Management & Inactivity ---
  const IDLE_TIMEOUT = 30 * 60 * 1000 // 30 minutes

  const { toast } = useToast()

  // --- Backend Connectivity Check ---
  const checkHealth = async () => {
    try {
      const data = await apiClient.health() as any
      if (data.status !== 'ok') {
        throw new Error(data.message || 'Le service est instable')
      }
      console.log("Backend connection healthy:", data)
    } catch (error: any) {
      console.warn("Backend connectivity check failed:", error.message)
      toast({
        variant: "destructive",
        title: "Erreur de connexion",
        description: "Impossible de contacter le serveur. Vérifiez que le backend est lancé.",
      })
    }
  }

  useEffect(() => {
    // 1. Initial health check
    checkHealth()

    // 2. Load session from storage
    const savedToken = localStorage.getItem("token") || sessionStorage.getItem("token")
    const savedUser = localStorage.getItem("user") || sessionStorage.getItem("user")

    if (savedToken && savedUser) {
      setToken(savedToken)
      apiClient.setToken(savedToken)
      try {
        const parsedUser = JSON.parse(savedUser)
        setUser(parsedUser)
      } catch (e) {
        logout()
      }
    }
    setIsLoading(false)
  }, [])

  // --- API Callback ---
  useEffect(() => {
    apiClient.onUnauthorized = () => {
      console.warn("Unauthorized API call, logging out...")
      logout()
    }
  }, [])

  // 2. Inactivity Listener
  useEffect(() => {
    if (!token) return

    let idleTimer: NodeJS.Timeout

    const resetTimer = () => {
      clearTimeout(idleTimer)
      idleTimer = setTimeout(() => {
        console.log("Session expired due to inactivity")
        logout()
      }, IDLE_TIMEOUT)
    }

    const events = ["mousedown", "keydown", "scroll", "touchstart"]
    events.forEach((event) => document.addEventListener(event, resetTimer))
    resetTimer()

    return () => {
      events.forEach((event) => document.removeEventListener(event, resetTimer))
      clearTimeout(idleTimer)
    }
  }, [token])

  const login = (newToken: string, newUser: User, rememberMe = false) => {
    const storage = rememberMe ? localStorage : sessionStorage

    setToken(newToken)
    setUser(newUser)
    apiClient.setToken(newToken)

    storage.setItem("token", newToken)
    storage.setItem("user", JSON.stringify(newUser))

    // Redirect based on user type
    const role = newUser.role?.toLowerCase()
    if (role === "admin") router.push("/dashboard")
    else if (role === "agent") router.push("/agent")
    else router.push("/client")
  }

  const logout = async () => {
    if (isLoggingOut.current) return
    isLoggingOut.current = true

    console.log("[Auth] Clearing session state...")

    // 1. Clear local state IMMEDIATELY (sync)
    setToken(null)
    setUser(null)
    apiClient.setToken(null)

    if (typeof window !== "undefined") {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      sessionStorage.removeItem("token")
      sessionStorage.removeItem("user")
    }

    // 2. Redirect IMMEDIATELY
    router.push("/login")

    // 3. Attempt backend logout (async, background)
    if (token) {
      try {
        await apiClient.logout()
      } catch (e) {
        console.warn("Backend logout notification failed (token likely invalid already)")
      }
    }

    isLoggingOut.current = false
  }

  const updateUser = (newUser: User) => {
    setUser(newUser)
    const storage = localStorage.getItem("token") ? localStorage : sessionStorage
    storage.setItem("user", JSON.stringify(newUser))
  }

  const role = user?.role?.toLowerCase()
  const isAdmin = role === "admin" || role === "super admin"
  const isSuperAdmin = role === "super admin"
  const isManager = role === "gestionnaire" || role === "manager"
  const isSupervisor = role === "superviseur" || role === "supervisor"
  const isAgent = role === "agent"
  const isClient = !!user && !role

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isLoading,
        isAdmin: !!isAdmin,
        isSuperAdmin: !!isSuperAdmin,
        isManager: !!isManager,
        isSupervisor: !!isSupervisor,
        isAgent: !!isAgent,
        isClient: !!isClient,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
