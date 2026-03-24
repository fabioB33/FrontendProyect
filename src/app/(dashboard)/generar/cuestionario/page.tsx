"use client"

import { useState, useEffect } from "react"
import { Loader2, AlertCircle } from "lucide-react"
import { CuestionarioExamenForm } from "@/components/forms/CuestionarioExamenForm"
import { ContentPreview } from "@/components/preview/ContentPreview"
import { generateApi, historyApi } from "@/lib/api"
import { Progress } from "@/components/ui/progress"
import type { CuestionarioResult } from "@/types"

type Stage = "form" | "loading" | "done" | "error"

export default function CuestionarioPage() {
  const [stage, setStage] = useState<Stage>("form")
  const [generationId, setGenerationId] = useState<string | null>(null)
  const [result, setResult] = useState<CuestionarioResult | null>(null)
  const [errorMsg, setErrorMsg] = useState("")
  const [progress, setProgress] = useState(0)

  const handleGenerating = (id: string) => {
    setGenerationId(id)
    setStage("loading")
  }

  useEffect(() => {
    if (stage !== "loading" || !generationId) return

    let elapsed = 0
    const progressInterval = setInterval(() => {
      elapsed += 2
      setProgress(Math.min(90, elapsed * 2.5))
    }, 2000)

    const poll = setInterval(async () => {
      try {
        const status = await generateApi.status(generationId)
        if (status.estado === "completado") {
          clearInterval(poll)
          clearInterval(progressInterval)
          setProgress(100)
          const detail = await historyApi.get(generationId)
          setResult(detail.resultado_json as unknown as CuestionarioResult)
          setStage("done")
        } else if (status.estado === "error") {
          clearInterval(poll)
          clearInterval(progressInterval)
          setErrorMsg(status.error_mensaje || "Error al generar el cuestionario")
          setStage("error")
        }
      } catch {
        clearInterval(poll)
        clearInterval(progressInterval)
        setErrorMsg("Error de conexión")
        setStage("error")
      }
    }, 2000)

    return () => { clearInterval(poll); clearInterval(progressInterval) }
  }, [stage, generationId])

  const handleRegenerate = () => {
    setStage("form")
    setResult(null)
    setGenerationId(null)
    setProgress(0)
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Nuevo Cuestionario</h1>
        <p className="text-gray-500 mt-1">Generá cuestionarios con múltiples tipos de preguntas para uso en clase o como repaso</p>
      </div>

      {stage === "form" && <CuestionarioExamenForm tipo="cuestionario" onGenerating={handleGenerating} />}

      {stage === "loading" && (
        <div className="rounded-xl border bg-white p-10 text-center space-y-6">
          <Loader2 className="w-12 h-12 text-[#1E3A5F] animate-spin mx-auto" />
          <div>
            <p className="text-lg font-semibold text-gray-800">Generando tu cuestionario...</p>
            <p className="text-sm text-gray-500 mt-1">La IA está armando las preguntas según tu bibliografía</p>
          </div>
          <Progress value={progress} className="max-w-sm mx-auto" />
        </div>
      )}

      {stage === "done" && result && generationId && (
        <ContentPreview
          generationId={generationId}
          tipo="cuestionario"
          data={result}
          onRegenerate={handleRegenerate}
        />
      )}

      {stage === "error" && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-10 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
          <p className="text-lg font-semibold text-red-800">No se pudo generar el cuestionario</p>
          <p className="text-sm text-red-600">{errorMsg}</p>
          <button onClick={handleRegenerate} className="text-sm text-[#1E3A5F] underline">Intentar de nuevo</button>
        </div>
      )}
    </div>
  )
}
