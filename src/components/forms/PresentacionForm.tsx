"use client"

import { useState } from "react"
import { useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, X, FileText, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { generateApi, filesApi } from "@/lib/api"
import { useFiles } from "@/hooks/useFiles"
import { MATERIAS, NIVELES, formatBytes } from "@/lib/utils"
import { usePlan } from "@/hooks/usePlan"
import { toast } from "@/components/ui/use-toast"
import type { UploadedFile, PresentacionResult } from "@/types"

interface PresentacionFormProps {
  onGenerated: (generationId: string, result: PresentacionResult) => void
  onGenerating: (id: string) => void
}

export function PresentacionForm({ onGenerated, onGenerating }: PresentacionFormProps) {
  const { files, uploadFile } = useFiles()
  const { isPro } = usePlan()
  const [materia, setMateria] = useState("")
  const [materiaCustom, setMateriaCustom] = useState("")
  const [tema, setTema] = useState("")
  const [nivel, setNivel] = useState("")
  const [dificultad, setDificultad] = useState("medio")
  const [cantidadSlides, setCantidadSlides] = useState(10)
  const [tono, setTono] = useState("didáctico")
  const [incluirActividad, setIncluirActividad] = useState(false)
  const [instrucciones, setInstrucciones] = useState("")
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([])
  const [newFiles, setNewFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [generating, setGenerating] = useState(false)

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
    maxSize: 50 * 1024 * 1024,
  })

  const toggleFileSelection = (id: string) => {
    setSelectedFileIds((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const finalMateria = materia === "Otra" ? materiaCustom : materia
    if (!finalMateria || !tema || !nivel) {
      toast({ title: "Completá todos los campos requeridos", variant: "destructive" })
      return
    }

    setUploading(true)
    let uploadedIds = [...selectedFileIds]
    try {
      for (const file of newFiles) {
        const uploaded = await uploadFile(file)
        uploadedIds.push(uploaded.id)
      }
    } catch {
      toast({ title: "Error al subir archivos", description: "Intentá de nuevo", variant: "destructive" })
      setUploading(false)
      return
    }
    setUploading(false)
    setGenerating(true)

    try {
      const { generation_id } = await generateApi.presentacion({
        materia: finalMateria,
        tema,
        nivel,
        dificultad,
        cantidad_slides: cantidadSlides,
        incluir_actividad_final: incluirActividad,
        tono,
        archivos_fuente: uploadedIds,
        instrucciones_extra: instrucciones,
      })
      onGenerating(generation_id)
    } catch (err) {
      toast({ title: "Error al iniciar la generación", description: String(err), variant: "destructive" })
    } finally {
      setGenerating(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Materia */}
        <div className="space-y-2">
          <Label htmlFor="materia">Materia *</Label>
          <Select value={materia} onValueChange={setMateria}>
            <SelectTrigger>
              <SelectValue placeholder="Seleccioná una materia" />
            </SelectTrigger>
            <SelectContent>
              {MATERIAS.map((m) => (
                <SelectItem key={m} value={m}>{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {materia === "Otra" && (
            <Input
              placeholder="Escribí la materia"
              value={materiaCustom}
              onChange={(e) => setMateriaCustom(e.target.value)}
            />
          )}
        </div>

        {/* Nivel */}
        <div className="space-y-2">
          <Label htmlFor="nivel">Nivel educativo *</Label>
          <Select value={nivel} onValueChange={setNivel}>
            <SelectTrigger>
              <SelectValue placeholder="Seleccioná el nivel" />
            </SelectTrigger>
            <SelectContent>
              {NIVELES.map((n) => (
                <SelectItem key={n} value={n}>{n}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Tema */}
      <div className="space-y-2">
        <Label htmlFor="tema">Tema de la presentación *</Label>
        <Input
          id="tema"
          placeholder="Ej: La fotosíntesis en plantas autóctonas del NEA"
          value={tema}
          onChange={(e) => setTema(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Cantidad de slides */}
        <div className="space-y-2">
          <Label>Cantidad de diapositivas: <strong>{cantidadSlides}</strong></Label>
          <input
            type="range"
            min={5}
            max={20}
            value={cantidadSlides}
            onChange={(e) => setCantidadSlides(Number(e.target.value))}
            className="w-full accent-[#1E3A5F]"
          />
          <div className="flex justify-between text-xs text-gray-400">
            <span>5</span><span>20</span>
          </div>
        </div>

        {/* Tono */}
        <div className="space-y-2">
          <Label>Tono</Label>
          <Select value={tono} onValueChange={setTono}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="didáctico">Didáctico</SelectItem>
              <SelectItem value="formal">Formal</SelectItem>
              <SelectItem value="dinámico e interactivo">Dinámico e interactivo</SelectItem>
              <SelectItem value="simple y accesible">Simple y accesible</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Dificultad */}
      <div className="space-y-2">
        <Label>Dificultad del contenido</Label>
        <div className="flex gap-2">
          {(["bajo", "medio", "dificil"] as const).map((d) => {
            const locked = d === "dificil" && !isPro
            return (
              <button
                key={d}
                type="button"
                disabled={locked}
                onClick={() => !locked && setDificultad(d)}
                className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${
                  dificultad === d
                    ? "border-[#1E3A5F] bg-[#1E3A5F] text-white"
                    : locked
                    ? "border-gray-200 text-gray-300 cursor-not-allowed"
                    : "border-gray-200 text-gray-700 hover:border-gray-400"
                }`}
              >
                {d === "bajo" ? "Bajo" : d === "medio" ? "Medio" : locked ? "Difícil 🔒" : "Difícil"}
              </button>
            )
          })}
        </div>
        {!isPro && <p className="text-xs text-gray-400">Dificultad difícil disponible en Plan Pro</p>}
      </div>

      {/* Actividad final */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="actividad"
          checked={incluirActividad}
          onChange={(e) => setIncluirActividad(e.target.checked)}
          className="w-4 h-4 accent-[#1E3A5F]"
        />
        <Label htmlFor="actividad" className="cursor-pointer">
          Incluir actividad final para los estudiantes
        </Label>
      </div>

      {/* Instrucciones extra */}
      <div className="space-y-2">
        <Label htmlFor="instrucciones">Instrucciones adicionales (opcional)</Label>
        <Textarea
          id="instrucciones"
          placeholder="Ej: Incluir ejemplos con casos locales, usar lenguaje simple, enfocarse en la práctica..."
          value={instrucciones}
          onChange={(e) => setInstrucciones(e.target.value)}
          rows={3}
        />
      </div>

      {/* Bibliografía */}
      <div className="space-y-3">
        <Label>Bibliografía de referencia</Label>

        {/* Archivos ya subidos */}
        {files.length > 0 && (
          <div>
            <p className="text-sm text-gray-500 mb-2">Seleccioná archivos de tu biblioteca:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto">
              {files.map((file) => (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => toggleFileSelection(file.id)}
                  className={`flex items-center gap-2 p-2 rounded-lg border text-left text-sm transition-colors ${
                    selectedFileIds.includes(file.id)
                      ? "border-[#1E3A5F] bg-[#1E3A5F]/5"
                      : "border-gray-200 hover:border-gray-400"
                  }`}
                >
                  {selectedFileIds.includes(file.id) ? (
                    <Check className="w-4 h-4 text-[#1E3A5F] flex-shrink-0" />
                  ) : (
                    <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  )}
                  <span className="truncate">{file.nombre_original}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Dropzone nuevos archivos */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
            isDragActive ? "border-[#1E3A5F] bg-[#1E3A5F]/5" : "border-gray-200 hover:border-gray-400"
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600">
            {isDragActive ? "Soltá los archivos acá" : "Arrastrá archivos o hacé click para subir"}
          </p>
          <p className="text-xs text-gray-400 mt-1">PDF, Word, imágenes — máx. 50 MB</p>
        </div>

        {/* Lista de nuevos archivos */}
        {newFiles.length > 0 && (
          <ul className="space-y-1">
            {newFiles.map((f, i) => (
              <li key={i} className="flex items-center justify-between text-sm text-gray-700 bg-gray-50 rounded px-3 py-1">
                <span className="truncate">{f.name}</span>
                <button
                  type="button"
                  onClick={() => setNewFiles((prev) => prev.filter((_, j) => j !== i))}
                  className="ml-2 text-gray-400 hover:text-red-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Button
        type="submit"
        disabled={uploading || generating}
        className="w-full bg-[#1E3A5F] hover:bg-[#162d4a] text-white h-12 text-base"
      >
        {uploading ? "Subiendo archivos..." : generating ? "Iniciando generación..." : "Generar presentación"}
      </Button>
    </form>
  )
}
