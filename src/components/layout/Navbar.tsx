"use client"

import { useState } from "react"
import { Menu, LogOut, User, ChevronDown } from "lucide-react"
import { useRouter } from "next/navigation"
import { signOut } from "@/lib/auth"
import type { User as UserType } from "@/types"

interface NavbarProps {
  user?: UserType | null
  onMenuClick?: () => void
  title?: string
}

export function Navbar({ user, onMenuClick, title }: NavbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const router = useRouter()

  const handleSignOut = async () => {
    await signOut()
    router.push("/login")
  }

  const initials = user?.nombre
    ? user.nombre
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?"

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-white px-4 sm:px-6">
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-md hover:bg-gray-100"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="flex-1">
        {title && <h1 className="text-lg font-semibold text-gray-900">{title}</h1>}
      </div>

      <div className="relative">
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-gray-100 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-[#1E3A5F] flex items-center justify-center text-white text-xs font-semibold">
            {initials}
          </div>
          <span className="hidden sm:block text-sm font-medium text-gray-700">
            {user?.nombre || "Cargando..."}
          </span>
          <ChevronDown className="h-4 w-4 text-gray-500" />
        </button>

        {dropdownOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setDropdownOpen(false)}
            />
            <div className="absolute right-0 top-full mt-2 w-48 rounded-md border bg-white shadow-lg z-20">
              <button
                onClick={() => { setDropdownOpen(false); router.push("/perfil") }}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                <User className="h-4 w-4" />
                Ver perfil
              </button>
              <hr />
              <button
                onClick={handleSignOut}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Cerrar sesión
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  )
}
