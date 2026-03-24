"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/auth"
import { usersApi } from "@/lib/api"
import type { User } from "@/types"

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    async function loadUser() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession()

        if (!session) {
          if (mounted) {
            setUser(null)
            setLoading(false)
          }
          return
        }

        const userData = await usersApi.me()
        if (mounted) {
          setUser(userData)
        }
      } catch {
        if (mounted) {
          setError("No se pudo cargar el perfil")
          setUser(null)
        }
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === "SIGNED_IN") {
        setLoading(true)
        try {
          const userData = await usersApi.me()
          if (mounted) setUser(userData)
        } catch {
          if (mounted) setUser(null)
        } finally {
          if (mounted) setLoading(false)
        }
      } else if (event === "SIGNED_OUT") {
        if (mounted) {
          setUser(null)
          setLoading(false)
        }
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  return { user, loading, error }
}
