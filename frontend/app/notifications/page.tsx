"use client"

import { useEffect } from "react"
import { useNotifications } from "@/hooks/use-api"
import { useAuth } from "@/components/auth-provider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Bell, Check, Trash2, Info, AlertTriangle, ArrowLeft, Loader2 } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function NotificationsPage() {
    const { user } = useAuth()
    const { notifications, getAll, markAsRead, markAllRead, loading } = useNotifications()
    const router = useRouter()

    useEffect(() => {
        if (user) {
            getAll()
        }
    }, [user, getAll])

    const getIcon = (title: string) => {
        const t = title.toLowerCase()
        if (t.includes('erreur') || t.includes('attention') || t.includes('annulée')) {
            return <AlertTriangle className="w-5 h-5 text-warning" />
        }
        return <Info className="w-5 h-5 text-primary" />
    }

    if (!user) return null

    return (
        <div className="min-h-screen bg-background pb-20">
            {/* Header spécifique selon le rôle ou générique */}
            <div className="bg-card border-b p-4 sticky top-0 z-10">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => router.back()}
                            className="h-8 w-8"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                        <h1 className="text-xl font-bold">Historique des Notifications</h1>
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => markAllRead()}
                        disabled={notifications.length === 0}
                    >
                        Tout marquer lu
                    </Button>
                </div>
            </div>

            <div className="max-w-4xl mx-auto p-4 space-y-4">
                {loading && notifications.length === 0 ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
                    </div>
                ) : notifications.length === 0 ? (
                    <Card className="border-dashed">
                        <CardContent className="flex flex-col items-center justify-center py-20 text-center">
                            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                                <Bell className="w-8 h-8 text-muted-foreground opacity-20" />
                            </div>
                            <h2 className="text-lg font-bold">Aucune notification</h2>
                            <p className="text-muted-foreground mt-1 max-w-xs">
                                Vous n'avez pas encore reçu de notifications.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-3">
                        {notifications.map((notif) => (
                            <Card key={notif.id} className={`overflow-hidden transition-all ${notif.read ? 'opacity-80' : 'border-l-4 border-l-primary shadow-sm'}`}>
                                <CardContent className="p-4 flex gap-4">
                                    <div className="mt-1">
                                        {getIcon(notif.title)}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-1">
                                            <h3 className="font-bold text-sm md:text-base">{notif.title}</h3>
                                            {!notif.read && (
                                                <Badge className="bg-primary text-[10px] h-4">Nouveau</Badge>
                                            )}
                                        </div>
                                        <p className="text-sm text-muted-foreground mb-3">{notif.message}</p>
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] md:text-xs text-muted-foreground uppercase font-medium">
                                                {format(new Date(notif.created_at), "eeee d MMMM yyyy 'à' HH:mm", { locale: fr })}
                                            </span>

                                            {!notif.read && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-7 text-xs font-bold text-primary"
                                                    onClick={() => markAsRead(notif.id)}
                                                >
                                                    <Check className="w-3 h-3 mr-1" />
                                                    Marquer lu
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
