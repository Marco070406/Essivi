"use client"

import { Menu, Bell, User } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/hooks/use-toast"

interface TopBarProps {
  onMenuClick: () => void
}

export function TopBar({ onMenuClick }: TopBarProps) {
  const { user, logout } = useAuth()
  const { toast } = useToast()

  const getProfileLink = () => {
    if (user?.role === "agent") return "/agent/profile"
    if (user?.role === "client") return "/client/account"
    if (user?.role === "admin") return "/admin/profile"
    return "/settings"
  }

  return (
    <div className="bg-card border-b border-border h-16 flex items-center justify-between px-8">
      <Button variant="ghost" size="icon" onClick={onMenuClick}>
        <Menu className="w-6 h-6" />
      </Button>

      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            toast({
              title: "Notifications",
              description: "Vous n'avez aucune nouvelle notification.",
            })
          }}
        >
          <Bell className="w-5 h-5" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <User className="w-5 h-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={getProfileLink()}>Profil</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings">Paramètres</Link>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive cursor-pointer" onClick={logout}>
              Déconnexion
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
