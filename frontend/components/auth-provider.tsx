"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { apiClient } from "@/lib/api-client"
import type { Agent, Client } from "@/lib/api-types"

interface User extends Partial<Agent>, Partial<Client> {
  id: number
  name: string
  email?: string
  phone?: string
  role?: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (token: string, user: User) => void
  logout: () => void
  isLoading: boolean
  isAgent: boolean
  isClient: boolean
  updateUser: (user: User) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Check for saved token on mount
    const savedToken = localStorage.getItem("token")
    const savedUser = localStorage.getItem("user")

    if (savedToken && savedUser) {
      setToken(savedToken)
      apiClient.setToken(savedToken)
      try {
        const parsedUser = JSON.parse(savedUser)
        setUser(parsedUser)
      } catch (e) {
        console.error("Failed to parse user data", e)
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        apiClient.setToken(null)
      }
    }
    setIsLoading(false)
  }, [])

  const login = (newToken: string, newUser: User) => {
    setToken(newToken)
    setUser(newUser)
    apiClient.setToken(newToken)
    localStorage.setItem("token", newToken)
    localStorage.setItem("user", JSON.stringify(newUser))
    
    // Redirect based on user type
    const isAgent = !newUser.email || newUser.role === "agent"
    router.push(isAgent ? "/agent" : "/client")
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    apiClient.setToken(null)
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    router.push("/login")
  }

  const updateUser = (newUser: User) => {
    setUser(newUser)
    localStorage.setItem("user", JSON.stringify(newUser))
  }

  const isAgent = user ? (user.role === "agent" || !!user.email) : false
  const isClient = user ? !isAgent : false

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isLoading,
        isAgent,
        isClient,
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
