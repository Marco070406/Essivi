"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Users, Truck, ShoppingCart, BarChart3, Settings, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAuth } from "@/components/auth-provider"

interface SidebarProps {
  open: boolean
}

export function Sidebar({ open }: SidebarProps) {
  const pathname = usePathname()
  const { logout } = useAuth()

  const menuItems = [
    { icon: LayoutDashboard, label: "Tableau de bord", href: "/" },
    { icon: Users, label: "Agents commerciaux", href: "/agents" },
    { icon: Users, label: "Clients", href: "/clients" },
    { icon: Truck, label: "Livraisons", href: "/deliveries" },
    { icon: ShoppingCart, label: "Commandes", href: "/orders" },
    { icon: BarChart3, label: "Rapports", href: "/reports" },
    { icon: Settings, label: "Paramètres", href: "/settings" },
  ]

  return (
    <div
      className={cn("bg-sidebar border-r border-sidebar-border transition-all duration-300", open ? "w-64" : "w-20")}
    >
      <div className="flex items-center justify-between p-6 border-b border-sidebar-border">
        {open && (
          <div className="flex items-center gap-2">
            <Image src="/logo-essivi.png" alt="ESSIVI" width={40} height={40} className="object-contain" />
            <span className="font-bold text-lg text-sidebar-foreground">ESSIVI</span>
          </div>
        )}
        {!open && <Image src="/logo-essivi.png" alt="ESSIVI" width={32} height={32} className="object-contain" />}
      </div>

      <nav className="p-4 space-y-2">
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

      <div className="absolute bottom-6 left-0 right-0 px-4">
        <Button
          variant="outline"
          className={cn("w-full justify-start", !open && "justify-center p-0 h-10 w-10")}
          onClick={logout}
        >
          <LogOut className="w-5 h-5" />
          {open && <span className="ml-3">Déconnexion</span>}
        </Button>
      </div>
    </div>
  )
}
