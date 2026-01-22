"use client"

import { useState } from "react"
import { useAuth } from "@/components/auth-provider"
import Link from "next/link"
import { motion } from "framer-motion"
import { Loader2, Droplets, UserCircle, Phone } from "lucide-react"

export default function LoginPage() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [phone, setPhone] = useState("")
    const [pin, setPin] = useState("")
    const [userType, setUserType] = useState<"agent" | "client">("agent")
    const [error, setError] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    const { login } = useAuth()
    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        setIsSubmitting(true)

        try {
            const endpoint =
                userType === "agent"
                    ? "/api/v1/auth/login"
                    : "/api/v1/auth/client-login"

            const body =
                userType === "agent"
                    ? { email, password }
                    : { phone, pin }

            const res = await fetch(`${API_URL}${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || "Échec de la connexion")
            }

            login(
                data.access_token,
                userType === "agent" ? data.agent : data.client
            )
        } catch (err: any) {
            setError(err.message)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 z-0">
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-200 rounded-full blur-xl opacity-30"></div>
                <div className="absolute top-0 -right-4 w-72 h-72 bg-cyan-200 rounded-full blur-xl opacity-30"></div>
                <div className="absolute -bottom-8 left-20 w-80 h-80 bg-blue-300 rounded-full blur-xl opacity-30"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md z-10"
            >
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-cyan-600 p-8 text-white text-center">
                        <div className="flex justify-center mb-4">
                            <div className="p-3 bg-white/20 rounded-full">
                                <Droplets className="h-10 w-10" />
                            </div>
                        </div>
                        <h1 className="text-2xl font-bold">ESSIVI</h1>
                        <p className="text-blue-100 mt-2">
                            Gestion de Distribution d'Eau
                        </p>
                    </div>

                    {/* Content */}
                    <div className="p-8">
                        {/* Switch */}
                        <div className="flex mb-6 bg-gray-100 p-1 rounded-lg">
                            <button
                                type="button"
                                onClick={() => setUserType("agent")}
                                className={`flex-1 flex items-center justify-center py-2 text-sm font-medium rounded-md ${userType === "agent"
                                        ? "bg-white text-blue-600 shadow"
                                        : "text-gray-500"
                                    }`}
                            >
                                <UserCircle className="w-4 h-4 mr-2" />
                                Administration
                            </button>

                            <button
                                type="button"
                                onClick={() => setUserType("client")}
                                className={`flex-1 flex items-center justify-center py-2 text-sm font-medium rounded-md ${userType === "client"
                                        ? "bg-white text-blue-600 shadow"
                                        : "text-gray-500"
                                    }`}
                            >
                                <Phone className="w-4 h-4 mr-2" />
                                Client
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {userType === "agent" ? (
                                <>
                                    <input
                                        type="email"
                                        placeholder="admin@essivi.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                    <input
                                        type="password"
                                        placeholder="Mot de passe"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </>
                            ) : (
                                <>
                                    <input
                                        type="tel"
                                        placeholder="Téléphone"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                    <input
                                        type="password"
                                        placeholder="Code PIN"
                                        value={pin}
                                        onChange={(e) => setPin(e.target.value)}
                                        maxLength={4}
                                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </>
                            )}

                            {error && (
                                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg flex justify-center"
                            >
                                {isSubmitting ? (
                                    <Loader2 className="animate-spin" />
                                ) : (
                                    "Se connecter"
                                )}
                            </button>

                            {/* ✅ Lien inscription CLIENT */}
                            {userType === "client" && (
                                <div className="text-center text-sm text-gray-600 mt-4">
                                    Pas encore de compte ?{" "}
                                    <Link
                                        href="/register"
                                        className="text-blue-600 hover:text-blue-800 font-medium"
                                    >
                                        S'inscrire
                                    </Link>
                                </div>
                            )}
                        </form>
                    </div>

                    <div className="bg-gray-50 text-center text-sm text-gray-500 py-4 border-t">
                        © 2024 ESSIVI. Tous droits réservés.
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
