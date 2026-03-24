"use client"

import { useState } from "react"
import { Check, Zap, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { usePlan } from "@/hooks/usePlan"
import { plansApi } from "@/lib/api"
import api from "@/lib/api"
import { toast } from "@/components/ui/use-toast"

const FREE_FEATURES = [
  "2 generaciones por mes",
  "Presentaciones hasta 8 diapositivas",
  "Cuestionarios hasta 10 preguntas",
  "Dificultad: bajo y medio",
  "Exportación en Word",
  "2 plantillas básicas",
  "Historial de las últimas 5 generaciones",
]

const PRO_FEATURES = [
  "Generaciones ilimitadas",
  "Todos los tipos (examen, texto adaptado)",
  "Hasta 25 diapositivas y 30 preguntas",
  "Dificultad difícil",
  "Exportación en Word + PDF + PowerPoint",
  "6 plantillas (incluyendo TP grupal e integrador)",
  "Historial ilimitado con reutilización",
  "Clave de corrección automática",
  "Regenerar y editar contenido generado",
  "Encabezado institucional en exámenes",
]

const CARACTERISTICAS = [
  { icon: "⚡", titulo: "Muy rápido", descripcion: "Genera en menos de 30 segundos" },
  { icon: "🎯", titulo: "Alta precisión", descripcion: "IA entrenada con miles de ejemplos educativos" },
  { icon: "🔒", titulo: "Privado y seguro", descripcion: "Tus archivos se procesan de forma privada" },
  { icon: "📱", titulo: "Multidispositivo", descripcion: "Funciona en PC, tablet y móvil" },
]

const FEEDBACK_TIPOS = [
  "Solicitud de función",
  "Reportar un problema",
  "Contenido mejorable",
  "Sugerencia general",
  "Otro",
]

export default function PlanesPage() {
  const { plan, isPro, usadas, limite, ilimitado, isLoading } = usePlan()
  const [subscribing, setSubscribing] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [feedbackTipo, setFeedbackTipo] = useState("")
  const [feedbackTexto, setFeedbackTexto] = useState("")
  const [feedbackEmail, setFeedbackEmail] = useState("")
  const [sendingFeedback, setSendingFeedback] = useState(false)
  const [feedbackEnviado, setFeedbackEnviado] = useState(false)

  const handleSubscribe = async () => {
    setSubscribing(true)
    try {
      const backUrl = window.location.origin + "/dashboard"
      const { init_point } = await plansApi.subscribe(backUrl)
      window.location.href = init_point
    } catch (err) {
      toast({ title: "No se pudo iniciar el pago", description: String(err), variant: "destructive" })
      setSubscribing(false)
    }
  }

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!feedbackTexto.trim()) {
      toast({ title: "Escribí tu feedback antes de enviar", variant: "destructive" })
      return
    }
    setSendingFeedback(true)
    try {
      await api.post("/api/feedback", {
        tipo: feedbackTipo || "General",
        mensaje: feedbackTexto,
        email: feedbackEmail || undefined,
      })
      setFeedbackEnviado(true)
      setFeedbackTexto("")
      setFeedbackTipo("")
      setFeedbackEmail("")
      toast({ title: "¡Gracias por tu feedback!", description: "Lo revisaremos pronto." })
    } catch {
      toast({ title: "Error al enviar", description: "Intentá de nuevo más tarde.", variant: "destructive" })
    } finally {
      setSendingFeedback(false)
    }
  }

  const handleCancel = async () => {
    if (!confirm("¿Seguro que querés cancelar tu suscripción Pro? Seguirás teniendo acceso hasta el fin del período.")) return
    setCancelling(true)
    try {
      await plansApi.cancel()
      toast({ title: "Suscripción cancelada", description: "Volverás al plan gratuito al vencer el período.", variant: "success" })
      window.location.reload()
    } catch (err) {
      toast({ title: "Error al cancelar", description: String(err), variant: "destructive" })
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Planes</h1>
        <p className="text-gray-500 mt-1">
          {isPro
            ? "Estás en el Plan Pro. Gracias por usar ClaseYa."
            : "Elegí el plan que mejor se adapte a tus necesidades."}
        </p>
      </div>

      {/* Usage bar (free only) */}
      {!isPro && !isLoading && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex justify-between items-center mb-2">
            <p className="text-sm font-medium text-blue-800">Uso este mes</p>
            <span className="text-sm text-blue-700 font-semibold">{usadas} / {ilimitado ? "∞" : limite}</span>
          </div>
          <div className="bg-blue-200 rounded-full h-2">
            <div
              className="bg-blue-600 rounded-full h-2 transition-all"
              style={{ width: `${Math.min((usadas / (limite || 1)) * 100, 100)}%` }}
            />
          </div>
          {usadas >= limite && (
            <div className="flex items-center gap-2 mt-2">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
              <p className="text-red-700 text-xs">Llegaste al límite mensual. Actualizá para seguir generando.</p>
            </div>
          )}
        </div>
      )}

      {/* Plans grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Free */}
        <div className={`rounded-2xl border-2 p-6 space-y-5 ${plan === "free" ? "border-[#1E3A5F] bg-blue-50/30" : "border-gray-200 bg-white"}`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Gratuito</h2>
              <p className="text-2xl font-bold text-gray-900 mt-1">$0 <span className="text-sm font-normal text-gray-500">/ mes</span></p>
            </div>
            {plan === "free" && <Badge variant="default">Tu plan actual</Badge>}
          </div>

          <ul className="space-y-2">
            {FREE_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                <Check className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                {f}
              </li>
            ))}
          </ul>

          {plan === "free" && (
            <div className="text-sm text-center text-gray-500 py-2 bg-gray-100 rounded-lg">Plan actual</div>
          )}
        </div>

        {/* Pro */}
        <div className={`rounded-2xl border-2 p-6 space-y-5 relative overflow-hidden ${plan === "pro" ? "border-[#1E3A5F] bg-blue-50/30" : "border-[#1E3A5F] bg-white shadow-lg"}`}>
          {plan !== "pro" && (
            <div className="absolute top-4 right-4">
              <div className="flex items-center gap-1 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full">
                <Zap className="w-3 h-3" />
                RECOMENDADO
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Pro</h2>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                $20.000 <span className="text-sm font-normal text-gray-500">ARS / mes</span>
              </p>
            </div>
            {plan === "pro" && <Badge variant="default">Tu plan actual</Badge>}
          </div>

          <ul className="space-y-2">
            {PRO_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                {f}
              </li>
            ))}
          </ul>

          {plan === "free" ? (
            <Button
              onClick={handleSubscribe}
              disabled={subscribing}
              className="w-full bg-[#1E3A5F] hover:bg-[#162d4a] text-white h-11"
            >
              {subscribing ? "Redirigiendo a MercadoPago..." : "Suscribirme ahora"}
            </Button>
          ) : (
            <div className="space-y-2">
              <div className="text-sm text-center text-green-700 py-2 bg-green-50 rounded-lg font-medium">
                Suscripción activa
              </div>
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="w-full text-sm text-gray-400 hover:text-red-500 underline py-1 transition-colors"
              >
                {cancelling ? "Cancelando..." : "Cancelar suscripción"}
              </button>
            </div>
          )}

          <p className="text-center text-xs text-gray-400">Pago seguro con MercadoPago. Cancelá cuando quieras.</p>
        </div>
      </div>

      {/* ¿Por qué elegirnos? */}
      <div className="bg-[#1E3A5F] rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-white/60 tracking-widest uppercase">✦ Características</span>
        </div>
        <h2 className="text-2xl font-bold text-white">¿Por qué elegirnos?</h2>
        <div className="space-y-4">
          {CARACTERISTICAS.map(({ icon, titulo, descripcion }) => (
            <div key={titulo} className="flex items-start gap-4">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                {icon}
              </div>
              <div>
                <p className="font-semibold text-white">{titulo}</p>
                <p className="text-sm text-white/70">{descripcion}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="bg-white border rounded-xl p-6 space-y-4">
        <h3 className="font-bold text-gray-900">Preguntas frecuentes</h3>
        <div className="space-y-4 text-sm">
          {[
            {
              q: "¿Cuándo se renueva el límite de generaciones?",
              a: "El contador se reinicia el 1° de cada mes. Las generaciones del plan gratuito no se acumulan.",
            },
            {
              q: "¿Puedo cancelar en cualquier momento?",
              a: "Sí. Al cancelar, mantenés acceso al plan Pro hasta el fin del período pago. Luego pasás automáticamente al plan gratuito.",
            },
            {
              q: "¿Los archivos que subí se borran si cancelo?",
              a: "No. Tu biblioteca de archivos se mantiene independientemente del plan.",
            },
            {
              q: "¿Cómo funciona el pago?",
              a: "Usamos MercadoPago para cobros recurrentes en pesos argentinos. El débito automático se realiza mensualmente.",
            },
          ].map(({ q, a }) => (
            <div key={q}>
              <p className="font-medium text-gray-800">{q}</p>
              <p className="text-gray-500 mt-0.5">{a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Feedback */}
      <div className="bg-white border rounded-xl p-6 space-y-4">
        <div>
          <h3 className="font-bold text-gray-900 text-lg">Feedback</h3>
          <p className="text-sm text-gray-500 mt-1">Contanos qué deberíamos mejorar a continuación.</p>
        </div>

        {feedbackEnviado ? (
          <div className="text-center py-6">
            <p className="text-2xl mb-2">🎉</p>
            <p className="font-semibold text-gray-800">¡Gracias por tu feedback!</p>
            <p className="text-sm text-gray-500 mt-1">Lo revisaremos pronto.</p>
            <button onClick={() => setFeedbackEnviado(false)} className="mt-3 text-sm text-[#1E3A5F] underline">
              Enviar otro
            </button>
          </div>
        ) : (
          <form onSubmit={handleFeedback} className="space-y-3">
            <Select value={feedbackTipo} onValueChange={setFeedbackTipo}>
              <SelectTrigger>
                <SelectValue placeholder="Solicitud de función" />
              </SelectTrigger>
              <SelectContent>
                {FEEDBACK_TIPOS.map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Textarea
              placeholder="¿Qué deberíamos mejorar para docentes?"
              value={feedbackTexto}
              onChange={(e) => setFeedbackTexto(e.target.value)}
              rows={4}
            />

            <input
              type="email"
              placeholder="tu@email.com (opcional)"
              value={feedbackEmail}
              onChange={(e) => setFeedbackEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] focus:border-transparent"
            />

            <Button
              type="submit"
              disabled={sendingFeedback}
              className="w-full bg-[#1E3A5F] hover:bg-[#162d4a] text-white h-11"
            >
              {sendingFeedback ? "Enviando..." : "Enviar feedback"}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
