"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Presentation,
  FileText,
  ClipboardList,
  GraduationCap,
  BookOpen,
  Scissors,
  History,
  User,
  Zap,
  CreditCard,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { usePlan } from "@/hooks/usePlan"

const navItems = [
  { href: "/dashboard", label: "Inicio", icon: LayoutDashboard },
  { href: "/generar/presentacion", label: "Nueva Presentación", icon: Presentation },
  { href: "/generar/actividad", label: "Nueva Actividad", icon: FileText },
  { href: "/generar/cuestionario", label: "Nuevo Cuestionario", icon: ClipboardList },
  { href: "/generar/examen", label: "Nuevo Examen", icon: GraduationCap },
  { href: "/generar/evaluacion", label: "Evaluación (simple)", icon: ClipboardList },
  { href: "/generar/adaptar-texto", label: "Adaptar Texto", icon: Scissors },
  { href: "/biblioteca", label: "Biblioteca", icon: BookOpen },
  { href: "/historial", label: "Historial", icon: History },
  { href: "/planes", label: "Planes", icon: CreditCard },
  { href: "/perfil", label: "Mi Perfil", icon: User },
]

interface SidebarProps {
  onClose?: () => void
}

export function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname()
  const { isFree, usadas, limite } = usePlan()

  return (
    <aside className="flex h-full flex-col bg-[#1E3A5F] text-white w-64">
      {/* Logo */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold">ClaseYa</span>
        </Link>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-1 rounded hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/")
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-white/20 text-white"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-white/10 space-y-3">
        {isFree && (
          <Link
            href="/planes"
            onClick={onClose}
            className="flex items-center gap-2 bg-yellow-400/15 hover:bg-yellow-400/25 border border-yellow-400/30 rounded-lg px-3 py-2 transition-colors"
          >
            <Zap className="w-4 h-4 text-yellow-400 flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white">Actualizá a Pro</p>
              <p className="text-xs text-white/50">{usadas}/{limite} generaciones usadas</p>
            </div>
          </Link>
        )}
        <p className="text-xs text-white/30 text-center">ClaseYa © 2025</p>
      </div>
    </aside>
  )
}
