"use client"

import { useState } from "react"
import { Lock } from "lucide-react"
import { UpgradeModal } from "./UpgradeModal"
import { usePlan } from "@/hooks/usePlan"

interface FeatureLockProps {
  children: React.ReactNode
  motivo?: string
}

/**
 * Envuelve una feature Pro. Si el usuario es free, muestra un overlay con candado.
 * Si es Pro, renderiza los children normalmente.
 */
export function FeatureLock({ children, motivo = "Esta función está disponible en el Plan Pro." }: FeatureLockProps) {
  const { isPro } = usePlan()
  const [showModal, setShowModal] = useState(false)

  if (isPro) return <>{children}</>

  return (
    <>
      <div className="relative">
        <div className="pointer-events-none select-none opacity-40 blur-[1px]">
          {children}
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="absolute inset-0 flex flex-col items-center justify-center bg-white/70 rounded-xl hover:bg-white/80 transition-colors group"
        >
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 bg-[#1E3A5F] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
              <Lock className="w-5 h-5 text-white" />
            </div>
            <p className="text-sm font-semibold text-[#1E3A5F]">Solo Plan Pro</p>
            <p className="text-xs text-gray-500 text-center max-w-[200px]">{motivo}</p>
          </div>
        </button>
      </div>

      <UpgradeModal open={showModal} onClose={() => setShowModal(false)} motivo={motivo} />
    </>
  )
}
