"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/hooks/useAuth"
import { usersApi } from "@/lib/api"
import { toast } from "@/components/ui/use-toast"
import { PROVINCIAS } from "@/lib/utils"
import { Loader2, User } from "lucide-react"

export default function PerfilPage() {
  const { user, loading } = useAuth()
  const [nombre, setNombre] = useState("")
  const [institucion, setInstitucion] = useState("")
  const [provincia, setProvincia] = useState("")
  const [nivelEducativo, setNivelEducativo] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (user) {
      setNombre(user.nombre || "")
      setInstitucion(user.institucion || "")
      setProvincia(user.provincia || "")
      setNivelEducativo(user.nivel_educativo || "")
    }
  }, [user])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nombre.trim()) {
      toast({ title: "El nombre es requerido", variant: "destructive" })
      return
    }
    setSaving(true)
    try {
      await usersApi.update({ nombre, institucion, provincia, nivel_educativo: nivelEducativo })
      toast({ title: "Perfil actualizado", variant: "success" })
    } catch {
      toast({ title: "Error al guardar", description: "Intentá de nuevo en unos minutos", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#1E3A5F]" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mi Perfil</h1>
        <p className="text-gray-500 mt-1">Actualizá tus datos personales e institucionales</p>
      </div>

      {/* Avatar + plan */}
      <div className="flex items-center gap-4 bg-white rounded-xl border p-6">
        <div className="w-16 h-16 rounded-full bg-[#1E3A5F] flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
          {nombre ? nombre.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase() : <User className="w-8 h-8" />}
        </div>
        <div>
          <p className="font-semibold text-gray-900 text-lg">{nombre || "Sin nombre"}</p>
          <p className="text-sm text-gray-500">{user?.email}</p>
          <div className="mt-1">
            <Badge variant={user?.plan === "pro" ? "default" : "secondary"}>
              Plan {user?.plan === "pro" ? "Pro" : "Gratuito"}
            </Badge>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSave} className="bg-white rounded-xl border p-6 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="nombre">Nombre completo *</Label>
          <Input
            id="nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Tu nombre y apellido"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="institucion">Institución educativa</Label>
          <Input
            id="institucion"
            value={institucion}
            onChange={(e) => setInstitucion(e.target.value)}
            placeholder="Ej: Escuela N° 42 Juan B. Justo"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Provincia</Label>
            <Select value={provincia} onValueChange={setProvincia}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccioná tu provincia" />
              </SelectTrigger>
              <SelectContent>
                {PROVINCIAS.map((p) => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Nivel en que enseñás</Label>
            <Select value={nivelEducativo} onValueChange={setNivelEducativo}>
              <SelectTrigger>
                <SelectValue placeholder="Nivel educativo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="primaria">Primaria</SelectItem>
                <SelectItem value="secundaria">Secundaria</SelectItem>
                <SelectItem value="terciario">Terciario</SelectItem>
                <SelectItem value="universitario">Universitario</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            disabled={saving}
            className="bg-[#1E3A5F] hover:bg-[#162d4a] text-white"
          >
            {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Guardando...</> : "Guardar cambios"}
          </Button>
        </div>
      </form>

      {/* Danger zone */}
      <div className="bg-white rounded-xl border border-red-100 p-6">
        <h3 className="font-semibold text-red-700 mb-2">Zona de riesgo</h3>
        <p className="text-sm text-gray-500 mb-3">
          Eliminar tu cuenta borrará todos tus archivos y generaciones de forma permanente.
        </p>
        <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" disabled>
          Eliminar mi cuenta (próximamente)
        </Button>
      </div>
    </div>
  )
}
