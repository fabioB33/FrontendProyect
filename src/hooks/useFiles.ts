"use client"

import useSWR from "swr"
import { filesApi } from "@/lib/api"
import type { UploadedFile, FileListResponse } from "@/types"

export function useFiles(skip = 0, limit = 50) {
  const hasPending = (data: FileListResponse | undefined) =>
    data?.items.some((f) => f.estado_extraccion === "pendiente" || f.estado_extraccion === "procesando")

  const { data, error, isLoading, mutate } = useSWR<FileListResponse>(
    ["files", skip, limit],
    () => filesApi.list(skip, limit),
    {
      refreshInterval: (data) => (hasPending(data) ? 3000 : 0),
      revalidateOnFocus: false,
    }
  )

  async function uploadFile(file: File): Promise<UploadedFile> {
    const uploaded = await filesApi.upload(file)
    await mutate()
    return uploaded
  }

  async function deleteFile(id: string): Promise<void> {
    await filesApi.delete(id)
    await mutate()
  }

  return {
    files: data?.items ?? [],
    total: data?.total ?? 0,
    isLoading,
    error,
    uploadFile,
    deleteFile,
    refresh: mutate,
  }
}
