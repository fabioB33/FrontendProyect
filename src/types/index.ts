// ============ User Types ============
export interface User {
  id: string
  email: string
  nombre: string
  institucion?: string
  provincia?: string
  nivel_educativo?: "primaria" | "secundaria" | "terciario" | "universitario"
  plan: "free" | "pro"
  supabase_id: string
  created_at: string
}

export interface UserUpdatePayload {
  nombre?: string
  institucion?: string
  provincia?: string
  nivel_educativo?: string
}

// ============ File Types ============
export type FileType = "pdf" | "docx" | "doc" | "png" | "jpg" | "jpeg" | "webp" | "txt"
export type ExtractionStatus = "pendiente" | "procesando" | "completado" | "error"

export interface UploadedFile {
  id: string
  user_id: string
  nombre_original: string
  storage_path: string
  tipo: FileType
  texto_extraido?: string
  tamanio_bytes: number
  estado_extraccion: ExtractionStatus
  created_at: string
}

export interface FileListResponse {
  items: UploadedFile[]
  total: number
  skip: number
  limit: number
}

// ============ Generation Types ============
export type GenerationType = "presentacion" | "actividad" | "evaluacion" | "cuestionario" | "examen" | "texto_adaptado"
export type GenerationStatus = "pendiente" | "procesando" | "completado" | "error"

export interface Generation {
  id: string
  user_id: string
  tipo: GenerationType
  materia: string
  tema: string
  nivel: string
  config_json: Record<string, unknown>
  archivos_fuente: string[]
  resultado_json?: Record<string, unknown>
  archivo_output_path?: string
  estado: GenerationStatus
  celery_task_id?: string
  error_mensaje?: string
  created_at: string
  updated_at: string
}

export interface GenerationStatusResponse {
  id: string
  estado: GenerationStatus
  error_mensaje?: string
}

// ============ Request Payloads ============
export interface PresentacionRequest {
  materia: string
  tema: string
  nivel: string
  dificultad?: string
  cantidad_slides: number
  incluir_actividad_final: boolean
  tono: string
  archivos_fuente: string[]
  instrucciones_extra?: string
}

export interface ActividadRequest {
  materia: string
  tema: string
  nivel: string
  dificultad?: string
  tipo_actividad: string
  cantidad_ejercicios: number
  modalidad: "individual" | "grupal"
  archivos_fuente: string[]
  instrucciones_extra?: string
}

export interface EvaluacionRequest {
  materia: string
  tema: string
  nivel: string
  cantidad_preguntas: number
  tipos_preguntas: string[]
  archivos_fuente: string[]
  instrucciones_extra?: string
}

export interface AdaptarTextoRequest {
  nivel_destino: string
  texto_original: string
  instrucciones_extra?: string
}

export interface CuestionarioRequest {
  materia: string
  tema: string
  nivel: string
  dificultad: "bajo" | "medio" | "dificil"
  cantidad_preguntas: number
  tipos_pregunta: string[]
  archivos_fuente: string[]
  instrucciones_extra?: string
  incluir_clave?: boolean
  plantilla_id?: string
  tiempo_estimado?: string
  encabezado?: {
    institucion?: string
    curso?: string
    docente?: string
  }
}

export interface ExamenRequest extends CuestionarioRequest {
  incluir_clave: boolean
}

// ============ Slide / Content Types ============
export interface Slide {
  numero: number
  titulo: string
  contenido: string[]
  notas_docente?: string
}

export interface PresentacionResult {
  titulo: string
  slides: Slide[]
  actividad_final?: {
    consigna: string
    tipo: string
    duracion_estimada: string
  }
}

export interface Ejercicio {
  numero: number
  consigna: string
  tipo: string
  respuesta_modelo?: string
}

export interface ActividadResult {
  titulo: string
  objetivo: string
  consigna_general: string
  ejercicios: Ejercicio[]
  cierre?: string
}

export interface Pregunta {
  numero: number
  tipo: string
  enunciado: string
  opciones?: string[]
  respuesta_correcta: string
  puntaje: number
}

export interface EvaluacionResult {
  titulo: string
  instrucciones_generales: string
  preguntas: Pregunta[]
}

export interface PreguntaCuestionario {
  tipo: string
  enunciado: string
  opciones?: string[]
  respuesta_correcta?: string
  justificacion?: string
  puntaje?: number
  columna_a?: string[]
  columna_b?: string[]
}

export interface SeccionCuestionario {
  nombre: string
  instruccion?: string
  puntaje_seccion?: number
  preguntas: PreguntaCuestionario[]
}

export interface CuestionarioResult {
  titulo: string
  instrucciones_generales: string
  encabezado?: Record<string, string>
  secciones: SeccionCuestionario[]
  puntaje_total?: number
  nota_aprobacion?: string
}
