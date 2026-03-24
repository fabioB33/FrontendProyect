import axios from "axios"
import { supabase } from "./auth"
import type {
  User,
  UserUpdatePayload,
  UploadedFile,
  FileListResponse,
  Generation,
  GenerationStatusResponse,
  PresentacionRequest,
  ActividadRequest,
  EvaluacionRequest,
  AdaptarTextoRequest,
  CuestionarioRequest,
  ExamenRequest,
} from "@/types"

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  timeout: 30000,
})

// Adjuntar token en cada request
api.interceptors.request.use(async (config) => {
  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`
  }
  return config
})

// Manejo global de errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      "Ocurrió un error inesperado"
    return Promise.reject(new Error(message))
  }
)

// ============ Archivos ============
export const filesApi = {
  upload: async (file: File): Promise<UploadedFile> => {
    const formData = new FormData()
    formData.append("file", file)
    const { data } = await api.post<UploadedFile>("/api/files/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    return data
  },

  list: async (skip = 0, limit = 50): Promise<FileListResponse> => {
    const { data } = await api.get<FileListResponse>("/api/files", {
      params: { skip, limit },
    })
    return data
  },

  get: async (id: string): Promise<UploadedFile> => {
    const { data } = await api.get<UploadedFile>(`/api/files/${id}`)
    return data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/files/${id}`)
  },
}

// ============ Generaciones ============
export const generateApi = {
  presentacion: async (payload: PresentacionRequest): Promise<{ generation_id: string; estado: string }> => {
    const { data } = await api.post("/api/generate/presentacion", payload)
    return data
  },

  actividad: async (payload: ActividadRequest): Promise<{ generation_id: string; estado: string }> => {
    const { data } = await api.post("/api/generate/actividad", payload)
    return data
  },

  evaluacion: async (payload: EvaluacionRequest): Promise<{ generation_id: string; estado: string }> => {
    const { data } = await api.post("/api/generate/evaluacion", payload)
    return data
  },

  adaptarTexto: async (payload: AdaptarTextoRequest): Promise<{ generation_id: string; estado: string }> => {
    const { data } = await api.post("/api/generate/adaptar-texto", payload)
    return data
  },

  cuestionario: async (payload: CuestionarioRequest): Promise<{ generation_id: string; estado: string }> => {
    const { data } = await api.post("/api/generate/cuestionario", payload)
    return data
  },

  examen: async (payload: ExamenRequest): Promise<{ generation_id: string; estado: string }> => {
    const { data } = await api.post("/api/generate/examen", payload)
    return data
  },

  status: async (id: string): Promise<GenerationStatusResponse> => {
    const { data } = await api.get<GenerationStatusResponse>(`/api/generate/${id}/status`)
    return data
  },

  getDownloadUrl: async (id: string): Promise<{ url: string }> => {
    const { data } = await api.get(`/api/generate/${id}/download`)
    return data
  },
}

// ============ Historial ============
export const historyApi = {
  list: async (params?: {
    tipo?: string
    materia?: string
    skip?: number
    limit?: number
  }): Promise<{ items: Generation[]; total: number }> => {
    const { data } = await api.get("/api/history", { params })
    return data
  },

  get: async (id: string): Promise<Generation> => {
    const { data } = await api.get<Generation>(`/api/history/${id}`)
    return data
  },

  regenerar: async (id: string): Promise<{ generation_id: string; estado: string }> => {
    const { data } = await api.post(`/api/history/${id}/regenerar`)
    return data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/history/${id}`)
  },
}

// ============ Usuarios ============
export const usersApi = {
  me: async (): Promise<User> => {
    const { data } = await api.get<User>("/api/users/me")
    return data
  },

  update: async (payload: UserUpdatePayload): Promise<User> => {
    const { data } = await api.put<User>("/api/users/me", payload)
    return data
  },
}

// ============ Planes ============
export const plansApi = {
  list: async () => {
    const { data } = await api.get("/api/plans")
    return data
  },

  usage: async (): Promise<{
    periodo: string
    generaciones_usadas: number
    generaciones_limite: number
    plan: "free" | "pro"
    plan_expires_at: string | null
  }> => {
    const { data } = await api.get("/api/plans/usage")
    return data
  },

  subscribe: async (back_url: string): Promise<{ init_point: string; id: string }> => {
    const { data } = await api.post("/api/plans/subscribe", { back_url })
    return data
  },

  cancel: async (): Promise<{ message: string }> => {
    const { data } = await api.post("/api/plans/cancel")
    return data
  },
}

export default api
