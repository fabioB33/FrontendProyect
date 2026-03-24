"use client"

import useSWR from "swr"
import { historyApi } from "@/lib/api"
import type { Generation } from "@/types"

export function useGenerations(params?: { tipo?: string; materia?: string; skip?: number; limit?: number }) {
  const hasPending = (data: { items: Generation[] } | undefined) =>
    data?.items.some((g) => g.estado === "pendiente" || g.estado === "procesando")

  const { data, error, isLoading, mutate } = useSWR(
    ["generations", params],
    () => historyApi.list(params),
    {
      refreshInterval: (data) => (hasPending(data) ? 2000 : 0),
      revalidateOnFocus: false,
    }
  )

  async function deleteGeneration(id: string): Promise<void> {
    await historyApi.delete(id)
    await mutate()
  }

  async function regenerar(id: string): Promise<{ generation_id: string; estado: string }> {
    const result = await historyApi.regenerar(id)
    await mutate()
    return result
  }

  return {
    generations: data?.items ?? [],
    total: data?.total ?? 0,
    isLoading,
    error,
    deleteGeneration,
    regenerar,
    refresh: mutate,
  }
}
