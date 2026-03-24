import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export const MATERIAS = [
  "Matemática",
  "Lengua y Literatura",
  "Historia",
  "Geografía",
  "Biología",
  "Física",
  "Química",
  "Inglés",
  "Educación Física",
  "Arte",
  "Filosofía",
  "Economía",
  "Ciencias Naturales",
  "Ciencias Sociales",
  "Tecnología",
  "Informática",
  "Otra",
]

export const NIVELES = [
  "1° año secundaria",
  "2° año secundaria",
  "3° año secundaria",
  "4° año secundaria",
  "5° año secundaria",
  "6° año secundaria",
  "Primaria 4° grado",
  "Primaria 5° grado",
  "Primaria 6° grado",
  "Terciario",
  "Universitario",
]

export const PROVINCIAS = [
  "Buenos Aires",
  "Ciudad Autónoma de Buenos Aires",
  "Catamarca",
  "Chaco",
  "Chubut",
  "Córdoba",
  "Corrientes",
  "Entre Ríos",
  "Formosa",
  "Jujuy",
  "La Pampa",
  "La Rioja",
  "Mendoza",
  "Misiones",
  "Neuquén",
  "Río Negro",
  "Salta",
  "San Juan",
  "San Luis",
  "Santa Cruz",
  "Santa Fe",
  "Santiago del Estero",
  "Tierra del Fuego",
  "Tucumán",
]

export const TIPO_LABELS: Record<string, string> = {
  presentacion: "Presentación",
  actividad: "Actividad",
  evaluacion: "Evaluación",
  cuestionario: "Cuestionario",
  examen: "Examen",
  texto_adaptado: "Texto Adaptado",
}

export const ESTADO_LABELS: Record<string, string> = {
  pendiente: "Pendiente",
  procesando: "Procesando",
  completado: "Completado",
  error: "Error",
}
