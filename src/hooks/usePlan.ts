"use client"

import useSWR from "swr"
import { plansApi } from "@/lib/api"

export function usePlan() {
  const { data, error, isLoading, mutate } = useSWR(
    "plan-usage",
    () => plansApi.usage(),
    { revalidateOnFocus: false }
  )

  const isPro = data?.plan === "pro"
  const isFree = data?.plan === "free"
  const limite = data?.generaciones_limite ?? 2
  const usadas = data?.generaciones_usadas ?? 0
  const ilimitado = limite === -1
  const porcentaje = ilimitado ? 0 : Math.min((usadas / limite) * 100, 100)
  const llegóAlLimite = !ilimitado && usadas >= limite

  return {
    plan: data?.plan ?? "free",
    isPro,
    isFree,
    usadas,
    limite,
    ilimitado,
    porcentaje,
    llegóAlLimite,
    isLoading,
    error,
    refresh: mutate,
  }
}
