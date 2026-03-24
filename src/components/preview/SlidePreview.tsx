"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, Download, Copy, RefreshCw, FileText, StickyNote } from "lucide-react"
import { Button } from "@/components/ui/button"
import { generateApi } from "@/lib/api"
import { toast } from "@/components/ui/use-toast"
import type { PresentacionResult, Slide } from "@/types"

interface SlidePreviewProps {
  generationId: string
  data: PresentacionResult
  onRegenerate?: () => void
}

export function SlidePreview({ generationId, data, onRegenerate }: SlidePreviewProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showNotes, setShowNotes] = useState(false)
  const [editedSlides, setEditedSlides] = useState<Slide[]>(data.slides)
  const [editingField, setEditingField] = useState<{ slideIdx: number; field: "titulo" | "punto"; puntoIdx?: number } | null>(null)

  const currentSlide = editedSlides[currentIndex]
  const total = editedSlides.length

  const handleDownloadPptx = async () => {
    try {
      const { url } = await generateApi.getDownloadUrl(generationId)
      window.open(url, "_blank")
    } catch {
      toast({ title: "Error al descargar", description: "No se pudo obtener el archivo", variant: "destructive" })
    }
  }

  const handleCopyWhatsApp = () => {
    let text = `*${data.titulo}*\n\n`
    editedSlides.forEach((slide) => {
      text += `*${slide.titulo}*\n`
      slide.contenido.forEach((punto) => { text += `  • ${punto}\n` })
      text += "\n"
    })
    if (data.actividad_final) {
      text += `*Actividad final:*\n${data.actividad_final.consigna}\n`
      text += `Modalidad: ${data.actividad_final.tipo} | Duración: ${data.actividad_final.duracion_estimada}`
    }
    navigator.clipboard.writeText(text)
    toast({ title: "¡Copiado!", description: "Texto listo para pegar en WhatsApp", variant: "success" })
  }

  const updateTitulo = (idx: number, value: string) => {
    setEditedSlides((prev) => prev.map((s, i) => i === idx ? { ...s, titulo: value } : s))
  }

  const updatePunto = (slideIdx: number, puntoIdx: number, value: string) => {
    setEditedSlides((prev) =>
      prev.map((s, i) =>
        i === slideIdx
          ? { ...s, contenido: s.contenido.map((p, j) => (j === puntoIdx ? value : p)) }
          : s
      )
    )
  }

  return (
    <div className="space-y-4">
      {/* Slide viewer */}
      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
        {/* Slide header */}
        <div className="bg-[#1E3A5F] px-6 py-4">
          {editingField?.slideIdx === currentIndex && editingField.field === "titulo" ? (
            <input
              autoFocus
              className="w-full bg-transparent text-white text-xl font-bold border-b border-white/50 focus:outline-none"
              value={currentSlide.titulo}
              onChange={(e) => updateTitulo(currentIndex, e.target.value)}
              onBlur={() => setEditingField(null)}
            />
          ) : (
            <h2
              className="text-xl font-bold text-white cursor-text hover:underline decoration-dotted"
              onClick={() => setEditingField({ slideIdx: currentIndex, field: "titulo" })}
              title="Click para editar"
            >
              {currentSlide.titulo}
            </h2>
          )}
          <p className="text-white/60 text-sm mt-1">
            Diapositiva {currentIndex + 1} de {total}
          </p>
        </div>

        {/* Slide content */}
        <div className="px-6 py-6 min-h-[200px]">
          <ul className="space-y-3">
            {currentSlide.contenido.map((punto, pIdx) => (
              <li key={pIdx} className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#1E3A5F] mt-2 flex-shrink-0" />
                {editingField?.slideIdx === currentIndex &&
                editingField.field === "punto" &&
                editingField.puntoIdx === pIdx ? (
                  <input
                    autoFocus
                    className="flex-1 text-gray-800 border-b border-gray-300 focus:outline-none focus:border-[#1E3A5F]"
                    value={punto}
                    onChange={(e) => updatePunto(currentIndex, pIdx, e.target.value)}
                    onBlur={() => setEditingField(null)}
                  />
                ) : (
                  <span
                    className="text-gray-800 cursor-text hover:text-[#1E3A5F]"
                    onClick={() => setEditingField({ slideIdx: currentIndex, field: "punto", puntoIdx: pIdx })}
                    title="Click para editar"
                  >
                    {punto}
                  </span>
                )}
              </li>
            ))}
          </ul>

          {showNotes && currentSlide.notas_docente && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-xs font-semibold text-yellow-700 mb-1">Notas del docente:</p>
              <p className="text-sm text-yellow-800">{currentSlide.notas_docente}</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
        >
          <ChevronLeft className="h-4 w-4 mr-1" /> Anterior
        </Button>

        <button
          onClick={() => setShowNotes(!showNotes)}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
        >
          <StickyNote className="h-4 w-4" />
          {showNotes ? "Ocultar notas" : "Ver notas"}
        </button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
          disabled={currentIndex === total - 1}
        >
          Siguiente <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2 pt-2 border-t">
        <Button onClick={handleDownloadPptx} className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          Descargar PowerPoint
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

      {/* Slide thumbnails */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {editedSlides.map((slide, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`flex-shrink-0 w-24 h-16 rounded border text-left px-2 py-1 text-xs transition-colors ${
              idx === currentIndex
                ? "border-[#1E3A5F] bg-[#1E3A5F]/5"
                : "border-gray-200 hover:border-gray-400"
            }`}
          >
            <p className="font-medium text-[10px] text-gray-600 truncate">{idx + 1}.</p>
            <p className="text-[10px] text-gray-800 line-clamp-2">{slide.titulo}</p>
          </button>
        ))}
      </div>
    </div>
  )
}
