"use client"

import { useState } from "react"
import { Zap, X, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { plansApi } from "@/lib/api"
import { toast } from "@/components/ui/use-toast"

const PRO_FEATURES = [
  "Generaciones ilimitadas",
  "Exámenes formales con encabezado institucional",
  "Adaptar textos a otro nivel educativo",
  "Hasta 25 diapositivas y 30 preguntas",
  "Dificultad avanzada",
  "6 plantillas (incluyendo TP grupal e integrador final)",
  "Exportar a PDF, Word y PowerPoint",
  "Clave de corrección automática",
  "Regenerar y editar contenido",
]

interface UpgradeModalProps {
  open: boolean
  onClose: () => void
  motivo?: string
}

export function UpgradeModal({ open, onClose, motivo }: UpgradeModalProps) {
  const [loading, setLoading] = useState(false)

  const handleSubscribe = async () => {
    setLoading(true)
    try {
      const backUrl = window.location.origin + "/dashboard"
      const { init_point } = await plansApi.subscribe(backUrl)
      window.location.href = init_point
    } catch (err) {
      toast({ title: "No se pudo iniciar el pago", description: String(err), variant: "destructive" })
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden">
        {/* Header */}
        <div className="bg-[#1E3A5F] text-white px-6 py-5 relative">
          <button onClick={onClose} className="absolute top-4 right-4 text-white/60 hover:text-white">
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-yellow-400" />
            <span className="text-sm font-medium text-white/80">ClaseYa Pro</span>
          </div>
          <h2 className="text-xl font-bold">Desbloqueá todo el potencial</h2>
          {motivo && (
            <p className="text-white/70 text-sm mt-1">{motivo}</p>
          )}
          <div className="mt-3">
            <span className="text-3xl font-bold">$20.000</span>
            <span className="text-white/70 text-sm"> ARS / mes</span>
          </div>
        </div>

        {/* Features */}
        <div className="px-6 py-5 space-y-3">
          <ul className="space-y-2">
            {PRO_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                {f}
              </li>
            ))}
          </ul>

          <Button
            onClick={handleSubscribe}
            disabled={loading}
            className="w-full bg-[#1E3A5F] hover:bg-[#162d4a] text-white h-11 mt-4"
          >
            {loading ? "Redirigiendo a MercadoPago..." : "Suscribirme ahora — $20.000 ARS/mes"}
          </Button>

          <p className="text-center text-xs text-gray-400">
            Podés cancelar en cualquier momento. Pago seguro con MercadoPago.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
