"use client"

import { useState, useEffect } from "react"
import { Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ContentPreview } from "@/components/preview/ContentPreview"
import { generateApi, historyApi } from "@/lib/api"
import { Progress } from "@/components/ui/progress"
import { toast } from "@/components/ui/use-toast"
import { NIVELES } from "@/lib/utils"
import { FeatureLock } from "@/components/plans/FeatureLock"

type Stage = "form" | "loading" | "done" | "error"

export default function AdaptarTextoPage() {
  const [stage, setStage] = useState<Stage>("form")
  const [generationId, setGenerationId] = useState<string | null>(null)
  const [result, setResult] = useState<Record<string, unknown> | null>(null)
  const [errorMsg, setErrorMsg] = useState("")
  const [progress, setProgress] = useState(0)

  const [textoOriginal, setTextoOriginal] = useState("")
  const [nivelDestino, setNivelDestino] = useState("")
  const [instrucciones, setInstrucciones] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!textoOriginal.trim() || !nivelDestino) {
      toast({ title: "Completá el texto y el nivel de destino", variant: "destructive" })
      return
    }
    setSubmitting(true)
    try {
      const { generation_id } = await generateApi.adaptarTexto({
        texto_original: textoOriginal,
        nivel_destino: nivelDestino,
        instrucciones_extra: instrucciones,
      })
      setGenerationId(generation_id)
      setStage("loading")
    } catch (err) {
      toast({ title: "Error al generar", description: String(err), variant: "destructive" })
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    if (stage !== "loading" || !generationId) return

    let elapsed = 0
    const progressInterval = setInterval(() => {
      elapsed += 2
      setProgress(Math.min(90, elapsed * 3))
    }, 2000)

    const poll = setInterval(async () => {
      try {
        const status = await generateApi.status(generationId)
        if (status.estado === "completado") {
          clearInterval(poll)
          clearInterval(progressInterval)
          setProgress(100)
          const detail = await historyApi.get(generationId)
          setResult(detail.resultado_json as Record<string, unknown>)
          setStage("done")
        } else if (status.estado === "error") {
          clearInterval(poll)
          clearInterval(progressInterval)
          setErrorMsg(status.error_mensaje || "Error al adaptar el texto")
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

  const handleReset = () => {
    setStage("form")
    setResult(null)
    setGenerationId(null)
    setProgress(0)
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Adaptar Texto</h1>
        <p className="text-gray-500 mt-1">Reescribí un texto para otro nivel educativo manteniendo el contenido central</p>
        <div className="mt-2 inline-flex items-center gap-1.5 bg-orange-50 text-orange-700 text-xs font-medium px-2.5 py-1 rounded-full border border-orange-200">
          Solo Plan Pro
        </div>
      </div>

      {stage === "form" && (
        <FeatureLock motivo="Adaptar textos requiere el Plan Pro.">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label>Nivel educativo de destino *</Label>
            <Select value={nivelDestino} onValueChange={setNivelDestino}>
              <SelectTrigger><SelectValue placeholder="¿Para qué nivel es el texto adaptado?" /></SelectTrigger>
              <SelectContent>
                {NIVELES.map((n) => <SelectItem key={n} value={n}>{n}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Texto original *</Label>
            <Textarea
              placeholder="Pegá acá el texto que querés adaptar..."
              value={textoOriginal}
              onChange={(e) => setTextoOriginal(e.target.value)}
              rows={10}
              className="font-mono text-sm"
            />
            <p className="text-xs text-gray-400">{textoOriginal.length} caracteres</p>
          </div>

          <div className="space-y-2">
            <Label>Instrucciones adicionales (opcional)</Label>
            <Textarea
              placeholder="Ej: Simplificar vocabulario técnico, agregar ejemplos cotidianos, mantener la terminología científica básica..."
              value={instrucciones}
              onChange={(e) => setInstrucciones(e.target.value)}
              rows={3}
            />
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#1E3A5F] hover:bg-[#162d4a] text-white h-12 text-base"
          >
            {submitting ? "Adaptando..." : "Adaptar texto"}
          </Button>
        </form>
        </FeatureLock>
      )}

      {stage === "loading" && (
        <div className="rounded-xl border bg-white p-10 text-center space-y-6">
          <Loader2 className="w-12 h-12 text-[#1E3A5F] animate-spin mx-auto" />
          <div>
            <p className="text-lg font-semibold text-gray-800">Adaptando el texto...</p>
            <p className="text-sm text-gray-500 mt-1">La IA está reescribiendo el contenido para el nivel seleccionado</p>
          </div>
          <Progress value={progress} className="max-w-sm mx-auto" />
        </div>
      )}

      {stage === "done" && result && generationId && (
        <ContentPreview
          generationId={generationId}
          tipo="texto_adaptado"
          data={result}
          onRegenerate={handleReset}
        />
      )}

      {stage === "error" && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-10 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
          <p className="text-lg font-semibold text-red-800">No se pudo adaptar el texto</p>
          <p className="text-sm text-red-600">{errorMsg}</p>
          <button onClick={handleReset} className="text-sm text-[#1E3A5F] underline">Intentar de nuevo</button>
        </div>
      )}
    </div>
  )
}
