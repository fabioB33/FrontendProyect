"use client"

import { useState } from "react"
import { Download, RefreshCw, Trash2, ChevronDown, ChevronUp, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useGenerations } from "@/hooks/useGenerations"
import { generateApi } from "@/lib/api"
import { toast } from "@/components/ui/use-toast"
import { formatDateTime, TIPO_LABELS, ESTADO_LABELS } from "@/lib/utils"
import type { Generation } from "@/types"

const ESTADO_VARIANT: Record<string, "default" | "success" | "warning" | "destructive" | "info"> = {
  pendiente: "warning",
  procesando: "info",
  completado: "success",
  error: "destructive",
}

const TIPO_VARIANT: Record<string, "default" | "secondary" | "outline"> = {
  presentacion: "default",
  actividad: "secondary",
  evaluacion: "outline",
  texto_adaptado: "outline",
}

export default function HistorialPage() {
  const [tipoFiltro, setTipoFiltro] = useState<string>("")
  const [materiaFiltro, setMateriaFiltro] = useState("")
  const [skip, setSkip] = useState(0)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const limit = 10

  const { generations, total, isLoading, deleteGeneration, regenerar } = useGenerations({
    tipo: tipoFiltro || undefined,
    materia: materiaFiltro || undefined,
    skip,
    limit,
  })

  const handleDownload = async (id: string) => {
    try {
      const { url } = await generateApi.getDownloadUrl(id)
      window.open(url, "_blank")
    } catch {
      toast({ title: "No se pudo descargar", variant: "destructive" })
    }
  }

  const handleRegenerate = async (id: string) => {
    try {
      await regenerar(id)
      toast({ title: "Regenerando...", description: "El contenido se está generando nuevamente", variant: "success" })
    } catch {
      toast({ title: "Error al regenerar", variant: "destructive" })
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de que querés eliminar esta generación?")) return
    try {
      await deleteGeneration(id)
      toast({ title: "Eliminado", variant: "success" })
    } catch {
      toast({ title: "Error al eliminar", variant: "destructive" })
    }
  }

  const totalPages = Math.ceil(total / limit)
  const currentPage = Math.floor(skip / limit) + 1

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Historial</h1>
        <p className="text-gray-500 mt-1">Todas tus generaciones anteriores</p>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 p-4 bg-white rounded-xl border">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Filter className="w-4 h-4" />
          <span>Filtros:</span>
        </div>
        <Select value={tipoFiltro} onValueChange={(v) => { setTipoFiltro(v === "todos" ? "" : v); setSkip(0) }}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Todos los tipos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los tipos</SelectItem>
            <SelectItem value="presentacion">Presentaciones</SelectItem>
            <SelectItem value="actividad">Actividades</SelectItem>
            <SelectItem value="cuestionario">Cuestionarios</SelectItem>
            <SelectItem value="examen">Exámenes</SelectItem>
            <SelectItem value="evaluacion">Evaluaciones</SelectItem>
            <SelectItem value="texto_adaptado">Textos adaptados</SelectItem>
          </SelectContent>
        </Select>
        <Input
          placeholder="Buscar por materia..."
          value={materiaFiltro}
          onChange={(e) => { setMateriaFiltro(e.target.value); setSkip(0) }}
          className="w-44"
        />
        {(tipoFiltro || materiaFiltro) && (
          <button onClick={() => { setTipoFiltro(""); setMateriaFiltro(""); setSkip(0) }}
            className="text-sm text-gray-500 hover:text-gray-700 underline">
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Cargando historial...</div>
        ) : generations.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-500">No hay generaciones{tipoFiltro || materiaFiltro ? " con estos filtros" : ""}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Tipo</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Materia</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600 hidden md:table-cell">Tema</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600 hidden lg:table-cell">Nivel</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Estado</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600 hidden sm:table-cell">Fecha</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {generations.map((gen) => (
                  <>
                    <tr key={gen.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <Badge variant={TIPO_VARIANT[gen.tipo] ?? "default"} className="text-xs">
                          {TIPO_LABELS[gen.tipo] || gen.tipo}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">{gen.materia}</td>
                      <td className="px-4 py-3 text-gray-600 hidden md:table-cell max-w-[180px] truncate">{gen.tema}</td>
                      <td className="px-4 py-3 text-gray-500 hidden lg:table-cell text-xs">{gen.nivel}</td>
                      <td className="px-4 py-3">
                        <Badge variant={ESTADO_VARIANT[gen.estado] ?? "default"} className="text-xs">
                          {ESTADO_LABELS[gen.estado] || gen.estado}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-500 hidden sm:table-cell text-xs">
                        {formatDateTime(gen.created_at)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {gen.estado === "completado" && (
                            <button onClick={() => handleDownload(gen.id)} title="Descargar"
                              className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-[#1E3A5F]">
                              <Download className="w-4 h-4" />
                            </button>
                          )}
                          <button onClick={() => handleRegenerate(gen.id)} title="Regenerar"
                            className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-[#1E3A5F]">
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setExpandedId(expandedId === gen.id ? null : gen.id)}
                            title="Ver detalle"
                            className="p-1.5 rounded hover:bg-gray-100 text-gray-500">
                            {expandedId === gen.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                          <button onClick={() => handleDelete(gen.id)} title="Eliminar"
                            className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {expandedId === gen.id && (
                      <tr key={`${gen.id}-detail`} className="bg-blue-50">
                        <td colSpan={7} className="px-4 py-3">
                          <div className="text-xs text-gray-700 space-y-1">
                            <p><strong>ID:</strong> {gen.id}</p>
                            <p><strong>Tema:</strong> {gen.tema}</p>
                            <p><strong>Nivel:</strong> {gen.nivel}</p>
                            {gen.error_mensaje && (
                              <p className="text-red-600"><strong>Error:</strong> {gen.error_mensaje}</p>
                            )}
                            {gen.resultado_json && (
                              <details>
                                <summary className="cursor-pointer font-medium">Ver contenido generado</summary>
                                <pre className="mt-2 text-xs bg-white rounded p-2 overflow-auto max-h-40">
                                  {JSON.stringify(gen.resultado_json, null, 2)}
                                </pre>
                              </details>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {total > limit && (
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Mostrando {skip + 1}–{Math.min(skip + limit, total)} de {total}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setSkip((s) => Math.max(0, s - limit))} disabled={skip === 0}>
              Anterior
            </Button>
            <Button variant="outline" size="sm" onClick={() => setSkip((s) => s + limit)} disabled={currentPage >= totalPages}>
              Siguiente
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
