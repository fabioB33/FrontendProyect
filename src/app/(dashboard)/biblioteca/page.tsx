"use client"

import { useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, Trash2, FileText, Image, File as FileIcon, Loader2, CheckCircle, AlertCircle, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useFiles } from "@/hooks/useFiles"
import { toast } from "@/components/ui/use-toast"
import { formatBytes, formatDate } from "@/lib/utils"
import type { UploadedFile } from "@/types"

const FILE_ICONS: Record<string, React.ElementType> = {
  pdf: FileText,
  docx: FileText,
  doc: FileText,
  png: Image,
  jpg: Image,
  jpeg: Image,
  webp: Image,
  txt: File,
}

const ESTADO_CONFIG = {
  pendiente: { label: "Pendiente", variant: "warning" as const, icon: Clock },
  procesando: { label: "Procesando", variant: "info" as const, icon: Loader2 },
  completado: { label: "Texto extraído", variant: "success" as const, icon: CheckCircle },
  error: { label: "Error", variant: "destructive" as const, icon: AlertCircle },
}

export default function BibliotecaPage() {
  const { files, total, isLoading, uploadFile, deleteFile } = useFiles()

  const onDrop = useCallback(async (accepted: File[]) => {
    for (const file of accepted) {
      try {
        await uploadFile(file)
        toast({ title: `"${file.name}" subido correctamente`, variant: "success" })
      } catch {
        toast({ title: `Error al subir "${file.name}"`, variant: "destructive" })
      }
    }
  }, [uploadFile])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "image/*": [".png", ".jpg", ".jpeg", ".webp"],
      "text/plain": [".txt"],
    },
    maxSize: 50 * 1024 * 1024,
  })

  const handleDelete = async (file: UploadedFile) => {
    if (!confirm(`¿Eliminás "${file.nombre_original}"? Esta acción no se puede deshacer.`)) return
    try {
      await deleteFile(file.id)
      toast({ title: "Archivo eliminado", variant: "success" })
    } catch {
      toast({ title: "Error al eliminar el archivo", variant: "destructive" })
    }
  }

  const totalSize = files.reduce((acc, f) => acc + f.tamanio_bytes, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Biblioteca</h1>
          <p className="text-gray-500 mt-1">
            {total} {total === 1 ? "archivo" : "archivos"} · {formatBytes(totalSize)} total
          </p>
        </div>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
          isDragActive
            ? "border-[#1E3A5F] bg-[#1E3A5F]/5 scale-[1.01]"
            : "border-gray-200 hover:border-gray-400 hover:bg-gray-50"
        }`}
      >
        <input {...getInputProps()} />
        <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
        <p className="text-gray-700 font-medium">
          {isDragActive ? "Soltá los archivos acá" : "Subí tu bibliografía"}
        </p>
        <p className="text-sm text-gray-400 mt-1">
          PDF, Word (.docx), imágenes o texto — máx. 50 MB por archivo
        </p>
      </div>

      {/* File list */}
      {isLoading ? (
        <div className="text-center py-8 text-gray-500">
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
          Cargando archivos...
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="font-medium">Tu biblioteca está vacía</p>
          <p className="text-sm mt-1">Subí PDFs, documentos Word o imágenes para usarlos en tus generaciones</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {files.map((file) => {
            const IconComp = FILE_ICONS[file.tipo] ?? FileIcon
            const estadoConfig = ESTADO_CONFIG[file.estado_extraccion]
            const EstadoIcon = estadoConfig.icon

            return (
              <div
                key={file.id}
                className="flex items-center gap-4 bg-white rounded-xl border p-4 hover:shadow-sm transition-shadow"
              >
                <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <IconComp className="w-5 h-5 text-gray-500" />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{file.nombre_original}</p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-gray-400">{formatBytes(file.tamanio_bytes)}</span>
                    <span className="text-xs text-gray-400">·</span>
                    <span className="text-xs text-gray-400">{formatDate(file.created_at)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  <Badge variant={estadoConfig.variant} className="text-xs hidden sm:flex items-center gap-1">
                    <EstadoIcon className={`w-3 h-3 ${file.estado_extraccion === "procesando" ? "animate-spin" : ""}`} />
                    {estadoConfig.label}
                  </Badge>
                  <button
                    onClick={() => handleDelete(file)}
                    className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                    title="Eliminar archivo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
