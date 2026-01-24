"use client"

import { useState, useEffect } from "react"
import { Bell, Check, Trash2, Loader2, Info, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useNotifications } from "@/hooks/use-api"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { useAuth } from "@/components/auth-provider"

export function NotificationCenter() {
    const { user } = useAuth()
    const { notifications, getUnread, markAsRead, markAllRead, loading } = useNotifications()
    const [open, setOpen] = useState(false)

    useEffect(() => {
        if (open && user) {
            getUnread()
        }
    }, [open, getUnread, user])

    // Refresh count periodically
    useEffect(() => {
        if (user) {
            getUnread()
        }
        const interval = setInterval(() => {
            if (user) getUnread()
        }, 60000) // 1 min
        return () => clearInterval(interval)
    }, [getUnread, user])

    const unreadNotifications = notifications.filter(n => !n.read)
    const unreadCount = unreadNotifications.length

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="w-5 h-5 text-current" />
                    {unreadCount > 0 && (
                        <span className="absolute top-2 right-2 w-4 h-4 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center animate-in zoom-in duration-300">
                            {unreadCount}
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0 bg-white dark:bg-gray-900" align="end">
                <div className="flex items-center justify-between p-4 border-b">
                    <h4 className="font-bold flex items-center gap-2">
                        Notifications
                        {unreadCount > 0 && <Badge variant="secondary" className="h-5 px-1.5">{unreadCount}</Badge>}
                    </h4>
                    {unreadCount > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 text-xs text-muted-foreground"
                            onClick={() => markAllRead()}
                        >
                            Tout marquer lu
                        </Button>
                    )}
                </div>

                <ScrollArea className="h-[350px]">
                    {loading && unreadNotifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-primary opacity-20" />
                            <p className="text-xs text-muted-foreground mt-2">Chargement...</p>
                        </div>
                    ) : unreadNotifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center px-6">
                            <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-3">
                                <Bell className="w-6 h-6 text-muted-foreground opacity-20" />
                            </div>
                            <p className="text-sm font-medium">Aucune nouvelle notification</p>
                            <p className="text-xs text-muted-foreground mt-1">
                                Vous serez informé ici des mises à jour de vos commandes et livraisons.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y">
                            {unreadNotifications.map((notif) => (
                                <div
                                    key={notif.id}
                                    className="p-4 hover:bg-muted transition-colors group relative border-l-2 border-primary"
                                >
                                    <div className="flex gap-3">
                                        <div className="mt-0.5">
                                            {notif.title.toLowerCase().includes('erreur') || notif.title.toLowerCase().includes('urgent') ? (
                                                <AlertTriangle className="w-4 h-4 text-warning" />
                                            ) : (
                                                <Info className="w-4 h-4 text-primary" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-bold leading-tight mb-1">{notif.title}</p>
                                            <p className="text-xs text-muted-foreground line-clamp-3 mb-2">{notif.message}</p>
                                            <p className="text-[10px] text-muted-foreground flex items-center justify-between">
                                                {format(new Date(notif.created_at), "eeee d MMMM, HH:mm", { locale: fr })}

                                                <button
                                                    onClick={() => markAsRead(notif.id)}
                                                    className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-primary hover:underline font-bold"
                                                >
                                                    <Check className="w-3 h-3" />
                                                    Lu
                                                </button>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </ScrollArea>

                <div className="p-2 border-t">
                    <Button variant="ghost" className="w-full h-10 text-xs font-semibold" asChild>
                        <a href="/notifications">Voir tout l'historique</a>
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    )
}
