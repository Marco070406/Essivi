"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Users, Truck, ShoppingCart, BarChart3, Settings, Map, LogOut, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAuth } from "@/components/auth-provider"

interface SidebarProps {
  open: boolean
}

export function Sidebar({ open }: SidebarProps) {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  const getProfileLink = () => {
    if (user?.role === "agent") return "/agent/profile"
    if (user?.role === "client") return "/client/account"
    if (user?.role === "admin") return "/admin/profile"
    return "/settings"
  }

  const menuItems = [
    { icon: LayoutDashboard, label: "Tableau de bord", href: "/dashboard" },
    { icon: Users, label: "Agents commerciaux", href: "/agents" },
    { icon: Users, label: "Clients", href: "/clients" },
    { icon: Truck, label: "Livraisons", href: "/deliveries" },
    { icon: ShoppingCart, label: "Commandes", href: "/orders" },
    { icon: Map, label: "Carte", href: "/map" },
    { icon: BarChart3, label: "Rapports", href: "/reports" },
    { icon: Settings, label: "Paramètres", href: "/settings" },
  ]

  return (
    <div
      className={cn("bg-sidebar border-r border-sidebar-border transition-all duration-300 h-screen flex flex-col relative", open ? "w-64" : "w-20")}
    >
      <div className="flex items-center justify-between p-6 border-b border-sidebar-border flex-none">
        {open && (
          <div className="flex items-center gap-2">
            <Image src="/logo-essivi.png" alt="ESSIVI" width={40} height={40} className="object-contain" />
            <span className="font-bold text-lg text-sidebar-foreground">ESSIVI</span>
          </div>
        )}
        {!open && <Image src="/logo-essivi.png" alt="ESSIVI" width={32} height={32} className="object-contain" />}
      </div>

      <nav className="p-4 space-y-2 flex-1 overflow-y-auto scrollbar-hide">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive ? "default" : "ghost"}
                className={cn("w-full justify-start", !open && "justify-center p-0 h-10 w-10")}
              >
                <Icon className="w-5 h-5" />
                {open && <span className="ml-3">{item.label}</span>}
              </Button>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border bg-sidebar flex-none">
        {open ? (
          <div className="space-y-3">
            <Link href={getProfileLink()} className="flex items-center gap-3 px-2 py-2 rounded-md hover:bg-accent/50 transition-colors">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-sidebar-foreground truncate">
                  {user?.name || "Utilisateur"}
                </p>
                <p className="text-xs text-muted-foreground capitalize">
                  {user?.role || "Agent"}
                </p>
              </div>
            </Link>
            <Button
              variant="outline"
              className="w-full justify-start text-destructive hover:text-destructive"
              onClick={logout}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Link href={getProfileLink()} title="Profil">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            </Link>
            <Button
              variant="outline"
              className="w-10 h-10 p-0 text-destructive hover:text-destructive"
              onClick={logout}
              title="Déconnexion"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
