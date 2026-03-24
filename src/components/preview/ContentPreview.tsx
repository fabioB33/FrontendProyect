"use client"

import { Download, Copy, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { generateApi } from "@/lib/api"
import { toast } from "@/components/ui/use-toast"
import type { ActividadResult, EvaluacionResult, CuestionarioResult } from "@/types"

interface ContentPreviewProps {
  generationId: string
  tipo: "actividad" | "evaluacion" | "cuestionario" | "examen" | "texto_adaptado"
  data: ActividadResult | EvaluacionResult | CuestionarioResult | Record<string, unknown>
  onRegenerate?: () => void
}

export function ContentPreview({ generationId, tipo, data, onRegenerate }: ContentPreviewProps) {
  const handleDownload = async () => {
    try {
      const { url } = await generateApi.getDownloadUrl(generationId)
      window.open(url, "_blank")
    } catch {
      toast({ title: "Error al descargar", description: "No se pudo obtener el archivo", variant: "destructive" })
    }
  }

  const handleCopyWhatsApp = () => {
    let text = ""
    if (tipo === "actividad") {
      const d = data as ActividadResult
      text = `*${d.titulo}*\n\n`
      text += `*Objetivo:* ${d.objetivo}\n\n`
      text += `*Consigna:* ${d.consigna_general}\n\n`
      d.ejercicios.forEach((e) => {
        text += `*Ejercicio ${e.numero}:* ${e.consigna}\n`
      })
      if (d.cierre) text += `\n*Cierre:* ${d.cierre}`
    } else if (tipo === "evaluacion") {
      const d = data as EvaluacionResult
      text = `*${d.titulo}*\n\n`
      text += `${d.instrucciones_generales}\n\n`
      d.preguntas.forEach((p) => {
        text += `*${p.numero}. ${p.enunciado}*\n`
        if (p.opciones) p.opciones.forEach((o, i) => { text += `   ${String.fromCharCode(65 + i)}) ${o}\n` })
        text += "\n"
      })
    } else if (tipo === "cuestionario" || tipo === "examen") {
      const d = data as CuestionarioResult
      text = `*${d.titulo}*\n\n`
      if (d.instrucciones_generales) text += `${d.instrucciones_generales}\n\n`
      let numGlobal = 1
      d.secciones?.forEach((s) => {
        if (s.nombre) text += `*${s.nombre}*\n`
        s.preguntas?.forEach((p) => {
          text += `${numGlobal}. ${p.enunciado}\n`
          if (p.opciones) p.opciones.forEach((o, i) => { text += `   ${String.fromCharCode(65 + i)}) ${o}\n` })
          text += "\n"
          numGlobal++
        })
      })
    } else {
      const d = data as { texto_adaptado?: string }
      text = d.texto_adaptado || JSON.stringify(data, null, 2)
    }
    navigator.clipboard.writeText(text)
    toast({ title: "¡Copiado!", description: "Texto listo para WhatsApp", variant: "success" })
  }

  const renderActividad = (d: ActividadResult) => (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-900">{d.titulo}</h2>
      <div className="p-3 bg-blue-50 rounded-lg">
        <p className="text-sm font-semibold text-blue-800">Objetivo:</p>
        <p className="text-sm text-blue-700 mt-1">{d.objetivo}</p>
      </div>
      <p className="text-gray-700">{d.consigna_general}</p>
      <div className="space-y-3">
        {d.ejercicios.map((e) => (
          <div key={e.numero} className="border rounded-lg p-4">
            <p className="font-semibold text-gray-900">Ejercicio {e.numero}</p>
            <p className="text-gray-700 mt-1">{e.consigna}</p>
            {e.respuesta_modelo && (
              <p className="text-sm text-green-700 mt-2 italic">
                <span className="font-semibold">Respuesta modelo:</span> {e.respuesta_modelo}
              </p>
            )}
          </div>
        ))}
      </div>
      {d.cierre && (
        <div className="p-3 bg-gray-50 rounded-lg border-l-4 border-[#1E3A5F]">
          <p className="text-sm font-semibold text-gray-700">Cierre:</p>
          <p className="text-sm text-gray-600 mt-1">{d.cierre}</p>
        </div>
      )}
    </div>
  )

  const renderEvaluacion = (d: EvaluacionResult) => (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-900">{d.titulo}</h2>
      <p className="text-gray-600 italic">{d.instrucciones_generales}</p>
      <div className="space-y-4">
        {d.preguntas.map((p) => (
          <div key={p.numero} className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <p className="font-semibold text-gray-900">
                {p.numero}. {p.enunciado}
              </p>
              <span className="text-xs text-gray-500 ml-2 flex-shrink-0">{p.puntaje} pts</span>
            </div>
            {p.opciones && (
              <ul className="mt-2 space-y-1">
                {p.opciones.map((o, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full border border-gray-300 flex items-center justify-center text-xs font-medium">
                      {String.fromCharCode(65 + i)}
                    </span>
                    {o}
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-green-700 mt-2 font-medium">
              ✓ Respuesta: {p.respuesta_correcta}
            </p>
          </div>
        ))}
      </div>
    </div>
  )

  const renderCuestionario = (d: CuestionarioResult) => (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-900">{d.titulo}</h2>
      {d.instrucciones_generales && (
        <p className="text-gray-600 italic text-sm">{d.instrucciones_generales}</p>
      )}
      {d.secciones?.map((seccion, si) => (
        <div key={si} className="space-y-3">
          {seccion.nombre && (
            <h3 className="font-semibold text-[#1E3A5F] border-b pb-1">{seccion.nombre}</h3>
          )}
          {seccion.instruccion && (
            <p className="text-sm text-gray-500 italic">{seccion.instruccion}</p>
          )}
          {seccion.preguntas?.map((p, pi) => (
            <div key={pi} className="border rounded-lg p-3">
              <p className="font-medium text-gray-900 text-sm">
                {pi + 1}. {p.enunciado}
              </p>
              {p.opciones && p.opciones.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {p.opciones.map((o, oi) => (
                    <li key={oi} className="text-xs text-gray-700 flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center text-xs font-medium flex-shrink-0">
                        {String.fromCharCode(65 + oi)}
                      </span>
                      {o}
                    </li>
                  ))}
                </ul>
              )}
              {p.respuesta_correcta && (
                <p className="text-xs text-green-700 mt-2">✓ {p.respuesta_correcta}</p>
              )}
            </div>
          ))}
        </div>
      ))}
      {d.puntaje_total != null && (
        <p className="text-sm font-semibold text-gray-700">Puntaje total: {d.puntaje_total} pts</p>
      )}
    </div>
  )

  const renderTextoAdaptado = (d: Record<string, unknown>) => (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-900">Texto adaptado</h2>
      {d.texto_adaptado && (
        <div className="p-4 bg-gray-50 rounded-lg border text-gray-800 leading-relaxed whitespace-pre-wrap text-sm">
          {d.texto_adaptado as string}
        </div>
      )}
      {Array.isArray(d.cambios_realizados) && d.cambios_realizados.length > 0 && (
        <div>
          <p className="font-semibold text-gray-700 mb-2">Cambios realizados:</p>
          <ul className="space-y-1">
            {(d.cambios_realizados as string[]).map((c, i) => (
              <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span> {c}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-white shadow-sm p-6">
        {tipo === "actividad" && renderActividad(data as ActividadResult)}
        {tipo === "evaluacion" && renderEvaluacion(data as EvaluacionResult)}
        {(tipo === "cuestionario" || tipo === "examen") && renderCuestionario(data as CuestionarioResult)}
        {tipo === "texto_adaptado" && renderTextoAdaptado(data as Record<string, unknown>)}
      </div>

      <div className="flex flex-wrap gap-2 pt-2 border-t">
        <Button onClick={handleDownload} className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          {tipo === "cuestionario" || tipo === "examen" ? "Descargar Word" : "Descargar PDF"}
        </Button>
        <Button variant="outline" onClick={handleCopyWhatsApp} className="flex items-center gap-2">
          <Copy className="h-4 w-4" />
          Copiar para WhatsApp
        </Button>
        {onRegenerate && (
          <Button variant="ghost" onClick={onRegenerate} className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Regenerar
          </Button>
        )}
      </div>
    </div>
  )
}
