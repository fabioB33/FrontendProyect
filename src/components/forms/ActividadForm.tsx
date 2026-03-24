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
import { usePlan } from "@/hooks/usePlan"

interface ActividadFormProps {
  onGenerating: (id: string) => void
}

export function ActividadForm({ onGenerating }: ActividadFormProps) {
  const { files, uploadFile } = useFiles()
  const { isPro } = usePlan()
  const [materia, setMateria] = useState("")
  const [materiaCustom, setMateriaCustom] = useState("")
  const [tema, setTema] = useState("")
  const [nivel, setNivel] = useState("")
  const [dificultad, setDificultad] = useState("medio")
  const [tipoActividad, setTipoActividad] = useState("")
  const [cantidadEjercicios, setCantidadEjercicios] = useState(5)
  const [modalidad, setModalidad] = useState<"individual" | "grupal">("individual")
  const [instrucciones, setInstrucciones] = useState("")
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([])
  const [newFiles, setNewFiles] = useState<File[]>([])
  const [submitting, setSubmitting] = useState(false)

  const onDrop = useCallback((accepted: File[]) => {
    setNewFiles((prev) => [...prev, ...accepted])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "image/*": [".png", ".jpg", ".jpeg"],
    },
  })

  const toggleFile = (id: string) => {
    setSelectedFileIds((prev) => prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const finalMateria = materia === "Otra" ? materiaCustom : materia
    if (!finalMateria || !tema || !nivel || !tipoActividad) {
      toast({ title: "Completá todos los campos requeridos", variant: "destructive" })
      return
    }
    setSubmitting(true)
    let uploadedIds = [...selectedFileIds]
    try {
      for (const file of newFiles) {
        const uploaded = await uploadFile(file)
        uploadedIds.push(uploaded.id)
      }
      const { generation_id } = await generateApi.actividad({
        materia: finalMateria, tema, nivel,
        dificultad,
        tipo_actividad: tipoActividad,
        cantidad_ejercicios: cantidadEjercicios,
        modalidad,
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
          {materia === "Otra" && (
            <Input placeholder="Escribí la materia" value={materiaCustom} onChange={(e) => setMateriaCustom(e.target.value)} />
          )}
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
        <Input placeholder="Ej: El sistema digestivo" value={tema} onChange={(e) => setTema(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Tipo de actividad *</Label>
          <Select value={tipoActividad} onValueChange={setTipoActividad}>
            <SelectTrigger><SelectValue placeholder="Tipo de actividad" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Comprensión lectora">Comprensión lectora</SelectItem>
              <SelectItem value="Resolución de problemas">Resolución de problemas</SelectItem>
              <SelectItem value="Trabajo práctico integrador">Trabajo práctico integrador</SelectItem>
              <SelectItem value="Mapa conceptual">Mapa conceptual</SelectItem>
              <SelectItem value="Análisis de caso">Análisis de caso</SelectItem>
              <SelectItem value="Otra">Otra</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Modalidad</Label>
          <Select value={modalidad} onValueChange={(v) => setModalidad(v as "individual" | "grupal")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="individual">Individual</SelectItem>
              <SelectItem value="grupal">Grupal</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Dificultad</Label>
        <div className="flex gap-2">
          {(["bajo", "medio", "dificil"] as const).map((d) => {
            const locked = d === "dificil" && !isPro
            return (
              <button key={d} type="button" disabled={locked}
                onClick={() => !locked && setDificultad(d)}
                className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${
                  dificultad === d ? "border-[#1E3A5F] bg-[#1E3A5F] text-white"
                  : locked ? "border-gray-200 text-gray-300 cursor-not-allowed"
                  : "border-gray-200 text-gray-700 hover:border-gray-400"
                }`}>
                {d === "bajo" ? "Bajo" : d === "medio" ? "Medio" : locked ? "Difícil 🔒" : "Difícil"}
              </button>
            )
          })}
        </div>
        {!isPro && <p className="text-xs text-gray-400">Dificultad difícil disponible en Plan Pro</p>}
      </div>

      <div className="space-y-2">
        <Label>Cantidad de ejercicios: <strong>{cantidadEjercicios}</strong></Label>
        <input type="range" min={3} max={10} value={cantidadEjercicios}
          onChange={(e) => setCantidadEjercicios(Number(e.target.value))}
          className="w-full accent-[#1E3A5F]" />
        <div className="flex justify-between text-xs text-gray-400"><span>3</span><span>10</span></div>
      </div>

      <div className="space-y-2">
        <Label>Instrucciones adicionales (opcional)</Label>
        <Textarea placeholder="Ej: Enfocarse en la comprensión conceptual, incluir preguntas abiertas..." value={instrucciones} onChange={(e) => setInstrucciones(e.target.value)} rows={3} />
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
          <div key={i} className="flex items-center justify-between text-sm text-gray-700 bg-gray-50 rounded px-3 py-1">
            <span className="truncate">{f.name}</span>
            <button type="button" onClick={() => setNewFiles((p) => p.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 ml-2"><X className="w-4 h-4" /></button>
          </div>
        ))}
      </div>

      <Button type="submit" disabled={submitting} className="w-full bg-[#1E3A5F] hover:bg-[#162d4a] text-white h-12 text-base">
        {submitting ? "Generando..." : "Generar actividad"}
      </Button>
    </form>
  )
}
