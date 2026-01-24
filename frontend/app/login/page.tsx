"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/components/auth-provider"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Loader2, Droplets, UserCircle, Phone, Eye, EyeOff, Lock, ArrowLeft, RefreshCw, ShieldCheck } from "lucide-react"
import { apiClient } from "@/lib/api-client"

export default function LoginPage() {
    const [loginStep, setLoginStep] = useState<1 | 2 | 'unauthorized'>(1)
    const [identifier, setIdentifier] = useState("")
    const [secret, setSecret] = useState("")

    // 2FA States
    const [twoFactorUser, setTwoFactorUser] = useState<{ id: number, type: string } | null>(null)
    const [otpCode, setOtpCode] = useState("")
    const [countdown, setCountdown] = useState(0)
    const [rememberMe, setRememberMe] = useState(false)

    // UI States
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Dependencies
    const { login, user, isLoading: authLoading } = useAuth()
    const router = useRouter()

    useEffect(() => {
        if (!authLoading && user) {
            const role = user.role?.toLowerCase()
            if (role === "admin" || role === "super admin") {
                router.push("/dashboard")
            } else if (role === "gestionnaire" || role === "manager") {
                router.push("/manager")
            } else if (role === "superviseur" || role === "supervisor") {
                router.push("/supervisor")
            } else if (role === "agent") {
                router.push("/agent")
            }
        }
    }, [user, authLoading, router])

    // Timer effect for 2FA
    useEffect(() => {
        let interval: NodeJS.Timeout
        if (countdown > 0) {
            interval = setInterval(() => {
                setCountdown(prev => prev - 1)
            }, 1000)
        }
        return () => clearInterval(interval)
    }, [countdown])


    // Real-time Validation
    const handleIdentifierChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setIdentifier(e.target.value)
    }

    // Step 1: Credentials Submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        setIsSubmitting(true)

        try {
            const data = await apiClient.unifiedLogin({ identifier, secret })

            if (data.two_factor_required && data.user_id && data.user_type) {
                setTwoFactorUser({ id: data.user_id, type: data.user_type })
                setLoginStep(2)
                setCountdown(300) // 5 minutes (300s)
            } else if (data.access_token && data.agent) {
                login(data.access_token, data.agent)
            }
        } catch (err: any) {
            if (err.message.includes("inactif")) {
                setLoginStep('unauthorized')
            } else {
                const getFriendlyError = (err: string) => {
                    if (err.includes("Identifiants") || err.includes("invalides"))
                        return "L'identifiant ou le code secret est incorrect."
                    if (err.includes("bloqué") || err.includes("tentatives"))
                        return "Accès suspendu suite à trop de tentatives. Réessayez dans 15 minutes."
                    return "Une erreur est survenue. Veuillez réessayer."
                }
                setError(getFriendlyError(err.message))
            }
        } finally {
            setIsSubmitting(false)
        }
    }

    // Step 2: 2FA Verification
    const handleVerify2FA = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        if (otpCode.length !== 6) {
            setError("Veuillez entrer les 6 chiffres du code reçu.")
            return
        }
        setIsSubmitting(true)

        try {
            const data = await apiClient.verify2FA({
                user_id: twoFactorUser!.id,
                user_type: twoFactorUser!.type,
                code: otpCode,
                remember_me: rememberMe
            })

            if (data.access_token && data.agent) {
                login(data.access_token, data.agent, rememberMe)
            } else {
                throw new Error("Échec de la validation de session")
            }
        } catch (err: any) {
            setError(err.message.includes("expiré") ? "Ce code a expiré. Demandez-en un nouveau." : "Le code saisi est incorrect.")
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleResendCode = async () => {
        if (countdown > 240) return // Prevent spamming within first 60s
        setError("")
        try {
            await apiClient.resend2FA({
                user_id: twoFactorUser!.id,
                user_type: twoFactorUser!.type
            })
            setCountdown(300)
        } catch (err: any) {
            setError("Impossible d'envoyer un nouveau code pour le moment. Réessayez dans quelques instants.")
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 relative overflow-hidden font-sans">
            {/* Design Elements */}
            <div className="absolute inset-0 z-0 opacity-15">
                <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-400 rounded-full blur-[120px]"></div>
                <div className="absolute top-[60%] -right-[10%] w-[50%] h-[50%] bg-cyan-300 rounded-full blur-[150px]"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="w-full max-w-md md:max-w-lg z-10 px-2"
            >
                <div className="bg-white rounded-[2rem] md:rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.15)] overflow-hidden border border-slate-200">
                    {/* Brand Header */}
                    <div className="bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 p-8 md:p-12 text-white text-center relative overflow-hidden">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.1 }}
                            className="absolute inset-0 pointer-events-none"
                            style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}
                        />

                        <div className="flex justify-center mb-6">
                            <motion.div
                                whileHover={{ scale: 1.05, rotate: 5 }}
                                className="p-4 md:p-5 bg-white/30 rounded-[1.5rem] md:rounded-[2rem] shadow-[inset_0_2px_4px_rgba(255,255,255,0.2)] border border-white/20"
                            >
                                <Droplets className="h-10 w-10 md:h-12 md:w-12 text-white" />
                            </motion.div>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">ESSIVI</h1>
                        <p className="text-blue-50/80 font-medium tracking-wide text-xs md:text-sm flex items-center justify-center gap-2 uppercase">
                            {loginStep === 1 ? (
                                <><ShieldCheck className="w-4 h-4" /> ACCÈS PROFESSIONNEL</>
                            ) : (
                                <><Lock className="w-4 h-4" /> VÉRIFICATION 2FA</>
                            )}
                        </p>
                    </div>

                    <div className="p-6 md:p-10">
                        <AnimatePresence mode="wait">
                            {loginStep === 1 ? (
                                <motion.div
                                    key="step1"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        <div className="space-y-4">
                                            <div className="relative group">
                                                <label htmlFor="identifier" className="sr-only">Identifiant professionnel (Email ou N°)</label>
                                                <input
                                                    id="identifier"
                                                    type="text"
                                                    placeholder="Email ou N° de téléphone"
                                                    value={identifier}
                                                    onChange={handleIdentifierChange}
                                                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 outline-none transition-all duration-300 placeholder:text-slate-400 font-medium"
                                                    required
                                                />
                                                <UserCircle className="absolute right-5 top-[18px] w-5 h-5 text-slate-300" aria-hidden="true" />
                                            </div>

                                            <div className="relative group">
                                                <label htmlFor="secret" className="sr-only">Mot de passe secret</label>
                                                <input
                                                    id="secret"
                                                    type={showPassword ? "text" : "password"}
                                                    placeholder="Mot de passe"
                                                    value={secret}
                                                    onChange={(e) => setSecret(e.target.value)}
                                                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 outline-none transition-all duration-300 placeholder:text-slate-400 font-medium"
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    aria-label={showPassword ? "Masquer" : "Afficher"}
                                                    className="absolute right-5 top-[18px] text-slate-300 hover:text-blue-500 transition-colors focus:outline-none focus:text-blue-600 px-2"
                                                >
                                                    {showPassword ? <EyeOff className="w-5 h-5" aria-hidden="true" /> : <Eye className="w-5 h-5" aria-hidden="true" />}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between px-1 py-1">
                                            <label className="flex items-center gap-3 cursor-pointer group select-none">
                                                <div className="relative flex items-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={rememberMe}
                                                        onChange={(e) => setRememberMe(e.target.checked)}
                                                        className="peer h-5 w-5 rounded-md border-slate-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-2 transition-all cursor-pointer accent-blue-600"
                                                    />
                                                </div>
                                                <span className="text-xs md:text-sm font-bold text-slate-500 group-hover:text-blue-600 transition-colors uppercase tracking-tight">Rester connecté</span>
                                            </label>
                                            <Link href="#" className="text-xs md:text-sm font-bold text-blue-600 hover:text-blue-800 transition-colors uppercase tracking-widest p-2 -mr-2 focus:outline-none focus:ring-2 focus:ring-blue-500/20 rounded-lg">
                                                Identifiant oublié ?
                                            </Link>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="w-full py-4.5 bg-slate-900 hover:bg-black text-white rounded-2xl flex justify-center items-center gap-3 transition-all duration-300 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.2)] disabled:opacity-70 font-bold group mt-6"
                                        >
                                            {isSubmitting ? (
                                                <Loader2 className="animate-spin w-6 h-6" />
                                            ) : (
                                                <>
                                                    <span>SE CONNECTER</span>
                                                    <Lock className="w-4 h-4 opacity-70 group-hover:scale-110 transition-transform" />
                                                </>
                                            )}
                                        </button>
                                    </form>
                                </motion.div>
                            ) : loginStep === 2 ? (
                                <motion.div
                                    key="step2"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="space-y-8"
                                >
                                    <div className="text-center">
                                        <div className="inline-flex p-4 bg-blue-50 rounded-3xl mb-4 border border-blue-100/50 shadow-sm relative">
                                            <ShieldCheck className="w-8 h-8 text-blue-600" />
                                            <motion.div
                                                animate={{ scale: [1, 1.2, 1], opacity: [0, 1, 0] }}
                                                transition={{ repeat: Infinity, duration: 2 }}
                                                className="absolute inset-0 bg-blue-400 rounded-3xl blur-md -z-10"
                                            />
                                        </div>
                                        <h2 className="text-2xl font-black text-slate-900">Vérification 2FA</h2>
                                        <p className="text-slate-500 text-sm mt-3 px-2 leading-relaxed font-medium">
                                            Un email contenant un code à 6 chiffres a été envoyé pour sécuriser votre accès.
                                        </p>
                                    </div>

                                    <form onSubmit={handleVerify2FA} className="space-y-8">
                                        <div className="relative">
                                            <label htmlFor="otp" className="sr-only">Code de vérification OTP</label>
                                            <input
                                                id="otp"
                                                type="text"
                                                maxLength={6}
                                                value={otpCode}
                                                onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                                                className="w-full text-center text-3xl md:text-5xl font-black tracking-[0.5rem] md:tracking-[1rem] py-4 md:py-6 border-2 border-slate-100 rounded-[1.5rem] md:rounded-[2rem] bg-slate-50 focus:bg-white focus:border-blue-500/50 focus:ring-[12px] focus:ring-blue-500/5 outline-none transition-all duration-300"
                                                placeholder="••••••"
                                                autoFocus
                                                required
                                                aria-label="Code de vérification à 6 chiffres"
                                            />
                                        </div>

                                        <div className="space-y-6">
                                            <button
                                                type="submit"
                                                disabled={isSubmitting || otpCode.length < 6}
                                                className="w-full py-4.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl shadow-xl shadow-blue-500/20 disabled:opacity-50 disabled:shadow-none font-black transition-all duration-300 flex justify-center tracking-wide"
                                            >
                                                {isSubmitting ? <Loader2 className="animate-spin w-6 h-6" /> : "VÉRIFIER L'IDENTITÉ"}
                                            </button>

                                            <div className="flex flex-col items-center gap-4">
                                                <div className="h-[2px] w-12 bg-slate-100 rounded-full" />

                                                {countdown > 0 ? (
                                                    <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-full border border-slate-100">
                                                        <RefreshCw className="w-3 h-3 text-blue-500 animate-spin-slow" />
                                                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-tighter">
                                                            Code valide encore <span className="text-blue-600">{Math.floor(countdown / 60)}:{(countdown % 60).toString().padStart(2, '0')}</span>
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={handleResendCode}
                                                        className="text-xs font-black text-blue-600 hover:text-blue-800 transition-colors uppercase tracking-widest flex items-center gap-2"
                                                    >
                                                        <RefreshCw className="w-3 h-3" />
                                                        Renvoyer un nouveau code
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() => setLoginStep(1)}
                                                    className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors group"
                                                >
                                                    <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
                                                    RETOUR À L'IDENTIFICATION
                                                </button>
                                            </div>
                                        </div>
                                    </form>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="unauthorized"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    className="space-y-8 py-4"
                                >
                                    <div className="text-center">
                                        <div className="inline-flex p-5 bg-red-100 rounded-3xl mb-6 shadow-sm border border-red-200">
                                            <ShieldCheck className="w-10 h-10 text-red-600" />
                                        </div>
                                        <h2 className="text-2xl font-black text-slate-900 mb-4 uppercase tracking-tight">Accès Non Autorisé</h2>
                                        <div className="space-y-4 px-4">
                                            <p className="text-slate-600 text-sm font-medium leading-relaxed">
                                                Désolé, votre compte est actuellement <span className="text-red-600 font-bold uppercase underline decoration-2 underline-offset-4">inactif</span> ou n'a pas encore été activé par l'administration.
                                            </p>
                                            <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-amber-800 text-[11px] font-bold leading-normal text-left flex gap-3">
                                                <div className="w-1 h-auto bg-amber-400 rounded-full shrink-0" />
                                                Veuillez contacter votre responsable ou le service informatique pour procéder à l'activation de vos accès.
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setLoginStep(1)}
                                        className="w-full py-4.5 bg-slate-900 hover:bg-black text-white rounded-2xl shadow-xl transition-all duration-300 font-bold uppercase tracking-widest flex items-center justify-center gap-3 group"
                                    >
                                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                                        RETOUR À LA CONNEXION
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-8 p-4 bg-red-50/50 border border-red-100/50 text-red-700 text-xs rounded-2xl flex items-center gap-3 font-bold uppercase tracking-tight shadow-sm"
                            >
                                <div className="w-2 h-2 rounded-full bg-red-500 shrink-0 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                                {error}
                            </motion.div>
                        )}
                    </div>

                    {/* Footer Guard */}
                    <div className="bg-slate-50 p-8 border-t border-slate-200">
                        <div className="flex flex-col items-center gap-2">
                            <div className="flex items-center gap-2 text-[9px] text-slate-400 uppercase tracking-widest font-black opacity-60">
                                <ShieldCheck className="w-3 h-3" />
                                <span>Plateforme ESSIVI - Connexion Chiffrée</span>
                            </div>
                            <span className="text-[8px] text-slate-300 font-bold uppercase tracking-tighter text-center">
                                Votre sécurité est notre priorité. Une déconnexion automatique intervient après 30 min d'inactivité.
                            </span>
                        </div>
                    </div>
                </div>
            </motion.div>

            <style jsx global>{`
                @keyframes spin-slow {
                    from { rotate: 0deg; }
                    to { rotate: -360deg; }
                }
                .animate-spin-slow {
                    animation: spin-slow 4s linear infinite;
                }
            `}</style>
        </div>
    )
}
