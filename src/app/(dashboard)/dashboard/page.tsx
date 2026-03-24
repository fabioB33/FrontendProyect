"use client"

import Link from "next/link"
import { Presentation, FileText, ClipboardList, GraduationCap, BookOpen, ArrowRight, Clock, Download } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { useGenerations } from "@/hooks/useGenerations"
import { useFiles } from "@/hooks/useFiles"
import { usePlan } from "@/hooks/usePlan"
import { generateApi } from "@/lib/api"
import { formatDate, TIPO_LABELS } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/components/ui/use-toast"

const ESTADO_BADGE: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  completado: { label: "Completado", variant: "default" },
  procesando: { label: "Procesando...", variant: "secondary" },
  pendiente: { label: "Pendiente", variant: "outline" },
  error: { label: "Error", variant: "destructive" },
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { generations } = useGenerations({ limit: 5 })
  const { files } = useFiles()
  const { isFree, usadas, limite, porcentaje, llegóAlLimite } = usePlan()

  const lastGeneration = generations?.[0]

  const handleDownload = async (id: string) => {
    try {
      const { url } = await generateApi.getDownloadUrl(id)
      window.open(url, "_blank")
    } catch {
      toast({ title: "No se pudo descargar", variant: "destructive" })
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Hola, {user?.nombre?.split(" ")[0] ?? "docente"}!
        </h1>
        <p className="text-gray-500 mt-1">¿Qué material vas a preparar hoy?</p>
      </div>

      {/* Plan notice */}
      {isFree && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between gap-4">
          <div className="flex-1">
            <p className="text-blue-800 font-medium text-sm">
              Plan gratuito — {usadas} de {limite} generaciones usadas este mes
            </p>
            <div className="mt-2 bg-blue-200 rounded-full h-2 max-w-xs">
              <div
                className="bg-blue-600 rounded-full h-2 transition-all"
                style={{ width: `${porcentaje}%` }}
              />
            </div>
            {llegóAlLimite && (
              <p className="text-red-600 text-xs mt-1 font-medium">Llegaste al límite mensual. Actualizá a Pro para seguir generando.</p>
            )}
          </div>
          <Link
            href="/planes"
            className="text-blue-600 font-semibold text-sm hover:underline whitespace-nowrap"
          >
            Ver Plan Pro →
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
          <div className="text-sm text-gray-500 mb-1">Generaciones este mes</div>
          <div className="text-3xl font-bold text-gray-900">{usadas}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
          <div className="text-sm text-gray-500 mb-1">Archivos en biblioteca</div>
          <div className="text-3xl font-bold text-gray-900">{files?.length ?? 0}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
          <div className="text-sm text-gray-500 mb-1">Última generación</div>
          <div className="text-xl font-bold text-gray-900">
            {lastGeneration ? formatDate(lastGeneration.created_at) : "—"}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">Generar material</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { href: "/generar/presentacion", icon: Presentation, label: "Presentación", desc: "PowerPoint con slides", color: "bg-blue-50 text-blue-600 group-hover:bg-blue-100" },
            { href: "/generar/actividad", icon: FileText, label: "Actividad", desc: "Trabajo práctico", color: "bg-green-50 text-green-600 group-hover:bg-green-100" },
            { href: "/generar/cuestionario", icon: ClipboardList, label: "Cuestionario", desc: "Para clase o repaso", color: "bg-purple-50 text-purple-600 group-hover:bg-purple-100" },
            { href: "/generar/examen", icon: GraduationCap, label: "Examen", desc: "Con clave de corrección", color: "bg-orange-50 text-orange-600 group-hover:bg-orange-100" },
            { href: "/generar/adaptar-texto", icon: BookOpen, label: "Adaptar Texto", desc: "Otro nivel educativo", color: "bg-red-50 text-red-600 group-hover:bg-red-100" },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-all hover:border-gray-200"
            >
              <div className={`w-9 h-9 rounded-lg ${action.color} flex items-center justify-center mb-3 transition-colors`}>
                <action.icon className="w-4 h-4" />
              </div>
              <div className="font-semibold text-gray-900 text-sm">{action.label}</div>
              <div className="text-gray-500 text-xs mt-0.5">{action.desc}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent generations */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Generaciones recientes</h2>
          <Link href="/historial" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
            Ver todo <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {generations.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
            <Clock className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Todavía no generaste ningún material.</p>
            <p className="text-gray-400 text-sm mt-1">Empezá generando una presentación o actividad</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left p-4 font-medium text-gray-500">Tipo</th>
                    <th className="text-left p-4 font-medium text-gray-500">Materia</th>
                    <th className="text-left p-4 font-medium text-gray-500">Tema</th>
                    <th className="text-left p-4 font-medium text-gray-500">Estado</th>
                    <th className="text-left p-4 font-medium text-gray-500">Fecha</th>
                    <th className="text-left p-4 font-medium text-gray-500">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {generations.map((gen) => {
                    const estadoInfo = ESTADO_BADGE[gen.estado] ?? { label: gen.estado, variant: "outline" as const }
                    return (
                      <tr key={gen.id} className="hover:bg-gray-50 transition-colors">
                        <td className="p-4 text-gray-700">{TIPO_LABELS[gen.tipo] ?? gen.tipo}</td>
                        <td className="p-4 text-gray-700">{gen.materia}</td>
                        <td className="p-4 text-gray-500 max-w-xs truncate">{gen.tema}</td>
                        <td className="p-4">
                          <Badge variant={estadoInfo.variant}>{estadoInfo.label}</Badge>
                        </td>
                        <td className="p-4 text-gray-500">{formatDate(gen.created_at)}</td>
                        <td className="p-4">
                          {gen.estado === "completado" && (
                            <button
                              onClick={() => handleDownload(gen.id)}
                              className="inline-flex items-center gap-1 text-blue-600 hover:underline text-xs font-medium"
                            >
                              <Download className="w-3 h-3" />
                              Descargar
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
