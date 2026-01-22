"use client"

import { Home, MapPin, BarChart3, User } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export function AgentBottomNav() {
  const pathname = usePathname()

  const items = [
    { icon: Home, label: "Accueil", href: "/agent" },
    { icon: MapPin, label: "Carte", href: "/agent/map" },
    { icon: BarChart3, label: "Stats", href: "/agent/stats" },
    { icon: User, label: "Profil", href: "/agent/profile" },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border flex items-center justify-around h-20 md:hidden shadow-lg md:shadow-none">
      {items.map((item) => {
        const Icon = item.icon
        const isActive = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center w-full h-full gap-1.5 text-xs font-medium transition-colors duration-200 relative",
              isActive ? "text-primary bg-primary/5" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {/* Active indicator */}
            {isActive && <div className="absolute top-0 left-0 right-0 h-1 bg-primary rounded-b" />}
            <Icon className="w-5 h-5" />
            <span>{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
