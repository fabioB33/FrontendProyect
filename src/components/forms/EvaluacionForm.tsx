"use client"

import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, X, FileText, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { generateApi } from "@/lib/api"
import { useFiles } from "@/hooks/useFiles"
import { MATERIAS, NIVELES } from "@/lib/utils"
import { toast } from "@/components/ui/use-toast"

const TIPOS_PREGUNTAS = [
  { value: "opcion_multiple", label: "Opción múltiple" },
  { value: "verdadero_falso", label: "Verdadero / Falso" },
  { value: "desarrollo", label: "Desarrollo" },
]

interface EvaluacionFormProps {
  onGenerating: (id: string) => void
}

export function EvaluacionForm({ onGenerating }: EvaluacionFormProps) {
  const { files, uploadFile } = useFiles()
  const [materia, setMateria] = useState("")
  const [materiaCustom, setMateriaCustom] = useState("")
  const [tema, setTema] = useState("")
  const [nivel, setNivel] = useState("")
  const [cantidadPreguntas, setCantidadPreguntas] = useState(10)
  const [tiposSeleccionados, setTiposSeleccionados] = useState<string[]>(["opcion_multiple"])
  const [instrucciones, setInstrucciones] = useState("")
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([])
  const [newFiles, setNewFiles] = useState<File[]>([])
  const [submitting, setSubmitting] = useState(false)

  const onDrop = useCallback((accepted: File[]) => setNewFiles((p) => [...p, ...accepted]), [])
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { "application/pdf": [".pdf"], "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"], "image/*": [".png", ".jpg", ".jpeg"] } })

  const toggleTipo = (tipo: string) => {
    setTiposSeleccionados((prev) =>
      prev.includes(tipo) ? prev.filter((t) => t !== tipo) : [...prev, tipo]
    )
  }

  const toggleFile = (id: string) => {
    setSelectedFileIds((prev) => prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const finalMateria = materia === "Otra" ? materiaCustom : materia
    if (!finalMateria || !tema || !nivel || tiposSeleccionados.length === 0) {
      toast({ title: "Completá todos los campos y seleccioná al menos un tipo de pregunta", variant: "destructive" })
      return
    }
    setSubmitting(true)
    let uploadedIds = [...selectedFileIds]
    try {
      for (const file of newFiles) {
        const uploaded = await uploadFile(file)
        uploadedIds.push(uploaded.id)
      }
      const { generation_id } = await generateApi.evaluacion({
        materia: finalMateria, tema, nivel,
        cantidad_preguntas: cantidadPreguntas,
        tipos_preguntas: tiposSeleccionados,
        archivos_fuente: uploadedIds,
        instrucciones_extra: instrucciones,
      })
      onGenerating(generation_id)
    } catch (err) {
      toast({ title: "Error al generar", description: String(err), variant: "destructive" })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Materia *</Label>
          <Select value={materia} onValueChange={setMateria}>
            <SelectTrigger><SelectValue placeholder="Seleccioná una materia" /></SelectTrigger>
            <SelectContent>{MATERIAS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
          </Select>
          {materia === "Otra" && <Input placeholder="Escribí la materia" value={materiaCustom} onChange={(e) => setMateriaCustom(e.target.value)} />}
        </div>
        <div className="space-y-2">
          <Label>Nivel educativo *</Label>
          <Select value={nivel} onValueChange={setNivel}>
            <SelectTrigger><SelectValue placeholder="Seleccioná el nivel" /></SelectTrigger>
            <SelectContent>{NIVELES.map((n) => <SelectItem key={n} value={n}>{n}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Tema *</Label>
        <Input placeholder="Ej: La Revolución Francesa" value={tema} onChange={(e) => setTema(e.target.value)} />
      </div>

      <div className="space-y-2">
        <Label>Cantidad de preguntas: <strong>{cantidadPreguntas}</strong></Label>
        <input type="range" min={5} max={20} value={cantidadPreguntas} onChange={(e) => setCantidadPreguntas(Number(e.target.value))} className="w-full accent-[#1E3A5F]" />
        <div className="flex justify-between text-xs text-gray-400"><span>5</span><span>20</span></div>
      </div>

      <div className="space-y-2">
        <Label>Tipos de preguntas * (seleccioná uno o más)</Label>
        <div className="flex flex-wrap gap-2">
          {TIPOS_PREGUNTAS.map(({ value, label }) => (
            <button key={value} type="button" onClick={() => toggleTipo(value)}
              className={`px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${tiposSeleccionados.includes(value) ? "bg-[#1E3A5F] text-white border-[#1E3A5F]" : "border-gray-300 text-gray-700 hover:border-gray-400"}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Instrucciones adicionales (opcional)</Label>
        <Textarea placeholder="Ej: Incluir preguntas sobre causas y consecuencias, evitar preguntas de memorización..." value={instrucciones} onChange={(e) => setInstrucciones(e.target.value)} rows={3} />
      </div>

      <div className="space-y-3">
        <Label>Bibliografía de referencia</Label>
        {files.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto">
            {files.map((file) => (
              <button key={file.id} type="button" onClick={() => toggleFile(file.id)}
                className={`flex items-center gap-2 p-2 rounded-lg border text-left text-sm ${selectedFileIds.includes(file.id) ? "border-[#1E3A5F] bg-[#1E3A5F]/5" : "border-gray-200 hover:border-gray-400"}`}>
                {selectedFileIds.includes(file.id) ? <Check className="w-4 h-4 text-[#1E3A5F] flex-shrink-0" /> : <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />}
                <span className="truncate">{file.nombre_original}</span>
              </button>
            ))}
          </div>
        )}
        <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer ${isDragActive ? "border-[#1E3A5F] bg-[#1E3A5F]/5" : "border-gray-200 hover:border-gray-400"}`}>
          <input {...getInputProps()} />
          <Upload className="w-6 h-6 text-gray-400 mx-auto mb-1" />
          <p className="text-sm text-gray-500">Arrastrá archivos o hacé click para subir</p>
        </div>
        {newFiles.map((f, i) => (
          <div key={i} className="flex items-center justify-between text-sm bg-gray-50 rounded px-3 py-1">
            <span className="truncate">{f.name}</span>
            <button type="button" onClick={() => setNewFiles((p) => p.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 ml-2"><X className="w-4 h-4" /></button>
          </div>
        ))}
      </div>

      <Button type="submit" disabled={submitting} className="w-full bg-[#1E3A5F] hover:bg-[#162d4a] text-white h-12 text-base">
        {submitting ? "Generando..." : "Generar evaluación"}
      </Button>
    </form>
  )
}
