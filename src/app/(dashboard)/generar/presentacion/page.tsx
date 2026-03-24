"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { generateApi, filesApi } from "@/lib/api";
import { useFiles } from "@/hooks/useFiles";
import { MATERIAS, NIVELES } from "@/lib/utils";
import { SlidePreview } from "@/components/preview/SlidePreview";
import { useToast } from "@/components/ui/use-toast";
import {
  Upload,
  Loader2,
  FileText,
  CheckCircle,
  X,
  AlertCircle,
} from "lucide-react";

export default function PresentacionPage() {
  const { toast } = useToast();
  const { files } = useFiles();

  const [materia, setMateria] = useState("");
  const [otraMateria, setOtraMateria] = useState("");
  const [tema, setTema] = useState("");
  const [nivel, setNivel] = useState("");
  const [cantidadSlides, setCantidadSlides] = useState(10);
  const [tono, setTono] = useState("didáctico");
  const [incluirActividad, setIncluirActividad] = useState(true);
  const [instruccionesExtra, setInstruccionesExtra] = useState("");
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);

  const [uploadingFiles, setUploadingFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generationId, setGenerationId] = useState<string | null>(null);
  const [generationState, setGenerationState] = useState<string>("");
  const [resultado, setResultado] = useState<Record<string, unknown> | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const onDrop = useCallback((accepted: File[]) => {
    setUploadingFiles((prev) => [...prev, ...accepted]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
      "text/plain": [".txt"],
    },
    maxSize: 50 * 1024 * 1024,
  });

  const uploadPendingFiles = async (): Promise<string[]> => {
    if (uploadingFiles.length === 0) return [];
    setUploading(true);
    const ids: string[] = [];
    for (const f of uploadingFiles) {
      try {
        const resp = await filesApi.upload(f);
        ids.push(resp.data.id);
      } catch {
        toast({
          title: `Error subiendo ${f.name}`,
          variant: "destructive",
        });
      }
    }
    setUploading(false);
    return ids;
  };

  const pollStatus = (id: string) => {
    const interval = setInterval(async () => {
      try {
        const resp = await generateApi.status(id);
        const { estado, error_mensaje } = resp.data;
        setGenerationState(estado);
        if (estado === "completado") {
          clearInterval(interval);
          setGenerating(false);
          // Fetch full generation to get resultado_json
          const { historyApi } = await import("@/lib/api");
          const genResp = await historyApi.get(id);
          setResultado(genResp.data.resultado_json);
          toast({ title: "Presentación generada con éxito" });
        } else if (estado === "error") {
          clearInterval(interval);
          setGenerating(false);
          setErrorMsg(error_mensaje ?? "Ocurrió un error generando la presentación");
          toast({
            title: "Error en la generación",
            description: error_mensaje ?? undefined,
            variant: "destructive",
          });
        }
      } catch {
        clearInterval(interval);
        setGenerating(false);
      }
    }, 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const materiaFinal = materia === "Otra" ? otraMateria : materia;
    if (!materiaFinal || !tema || !nivel) {
      toast({
        title: "Completá los campos obligatorios",
        description: "Materia, tema y nivel son requeridos",
        variant: "destructive",
      });
      return;
    }

    setGenerating(true);
    setErrorMsg("");
    setResultado(null);

    const newFileIds = await uploadPendingFiles();
    const allFileIds = [...selectedFileIds, ...newFileIds];

    try {
      const resp = await generateApi.presentacion({
        materia: materiaFinal,
        tema,
        nivel,
        cantidad_slides: cantidadSlides,
        incluir_actividad_final: incluirActividad,
        tono,
        archivos_fuente: allFileIds,
        instrucciones_extra: instruccionesExtra,
      });
      const id = resp.data.generation_id;
      setGenerationId(id);
      setGenerationState("procesando");
      pollStatus(id);
    } catch (err: unknown) {
      setGenerating(false);
      toast({
        title: "Error al iniciar la generación",
        description: err instanceof Error ? err.message : "Intentá de nuevo",
        variant: "destructive",
      });
    }
  };

  if (resultado) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Presentación lista</h1>
          <button
            onClick={() => { setResultado(null); setGenerationId(null); }}
            className="text-sm text-gray-500 hover:text-gray-700 underline"
          >
            Generar otra
          </button>
        </div>
        <SlidePreview
          slides={resultado as Parameters<typeof SlidePreview>[0]["slides"]}
          generationId={generationId!}
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Nueva Presentación</h1>
      <p className="text-gray-500 mb-8">Generá una presentación PowerPoint desde tu bibliografía</p>

      {generating ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Generando tu presentación...
          </h2>
          <p className="text-gray-500 mb-6">
            La IA está creando las diapositivas. Esto puede tomar 20-40 segundos.
          </p>
          <div className="w-full bg-gray-100 rounded-full h-2 max-w-xs mx-auto overflow-hidden">
            <div className="bg-blue-500 h-2 rounded-full animate-pulse" style={{ width: "60%" }} />
          </div>
          <p className="text-sm text-gray-400 mt-4">Estado: {generationState}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Materia */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Materia <span className="text-red-500">*</span>
            </label>
            <select
              value={materia}
              onChange={(e) => setMateria(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
              required
            >
              <option value="">Seleccioná una materia</option>
              {MATERIAS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            {materia === "Otra" && (
              <input
                type="text"
                value={otraMateria}
                onChange={(e) => setOtraMateria(e.target.value)}
                placeholder="Especificá la materia"
                className="mt-2 w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
              />
            )}
          </div>

          {/* Tema */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tema <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={tema}
              onChange={(e) => setTema(e.target.value)}
              placeholder="Ej: La fotosíntesis en plantas autóctonas"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
              required
            />
          </div>

          {/* Nivel */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nivel educativo <span className="text-red-500">*</span>
            </label>
            <select
              value={nivel}
              onChange={(e) => setNivel(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
              required
            >
              <option value="">Seleccioná el nivel</option>
              {NIVELES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>

          {/* Cantidad de slides */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cantidad de diapositivas: <span className="font-bold text-[#1E3A5F]">{cantidadSlides}</span>
            </label>
            <input
              type="range"
              min={5}
              max={20}
              value={cantidadSlides}
              onChange={(e) => setCantidadSlides(parseInt(e.target.value))}
              className="w-full accent-[#1E3A5F]"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>5</span>
              <span>20</span>
            </div>
          </div>

          {/* Tono */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tono</label>
            <select
              value={tono}
              onChange={(e) => setTono(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
            >
              <option value="didáctico">Didáctico</option>
              <option value="formal">Formal</option>
              <option value="dinámico e interactivo">Dinámico e interactivo</option>
              <option value="simple y accesible">Simple y accesible</option>
            </select>
          </div>

          {/* Incluir actividad */}
          <div className="flex items-center gap-3">
            <input
              id="incluir-actividad"
              type="checkbox"
              checked={incluirActividad}
              onChange={(e) => setIncluirActividad(e.target.checked)}
              className="w-5 h-5 rounded accent-[#1E3A5F]"
            />
            <label htmlFor="incluir-actividad" className="text-sm font-medium text-gray-700">
              Incluir actividad final para estudiantes
            </label>
          </div>

          {/* Instrucciones extra */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Instrucciones adicionales <span className="text-gray-400">(opcional)</span>
            </label>
            <textarea
              value={instruccionesExtra}
              onChange={(e) => setInstruccionesExtra(e.target.value)}
              rows={3}
              placeholder="Ej: Incluir ejemplos de la vida cotidiana, enfocarse en el impacto ambiental..."
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] resize-none"
            />
          </div>

          {/* Bibliografía */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Bibliografía <span className="text-gray-400">(opcional pero recomendado)</span>
            </label>

            {/* Upload dropzone */}
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? "border-[#1E3A5F] bg-blue-50"
                  : "border-gray-300 hover:border-gray-400"
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">
                {isDragActive
                  ? "Soltá los archivos acá"
                  : "Arrastrá archivos o hacé click para subir"}
              </p>
              <p className="text-xs text-gray-400 mt-1">PDF, Word, imágenes o texto (máx. 50 MB)</p>
            </div>

            {/* Pending uploads */}
            {uploadingFiles.length > 0 && (
              <div className="mt-3 space-y-2">
                {uploadingFiles.map((f, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                    <FileText className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <span className="text-sm text-blue-800 flex-1 truncate">{f.name}</span>
                    <button
                      type="button"
                      onClick={() => setUploadingFiles((prev) => prev.filter((_, j) => j !== i))}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Library files */}
            {files && files.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  O seleccioná archivos de tu biblioteca:
                </p>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {files.map((f) => (
                    <label key={f.id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50">
                      <input
                        type="checkbox"
                        checked={selectedFileIds.includes(f.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedFileIds((prev) => [...prev, f.id]);
                          } else {
                            setSelectedFileIds((prev) => prev.filter((id) => id !== f.id));
                          }
                        }}
                        className="accent-[#1E3A5F]"
                      />
                      <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span className="text-sm text-gray-700 flex-1 truncate">{f.nombre_original}</span>
                      {f.estado_extraccion === "completado" && (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      )}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{errorMsg}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={uploading}
            className="w-full bg-[#1E3A5F] text-white font-bold py-4 rounded-xl text-lg hover:bg-[#162B47] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
            Generar presentación
          </button>
        </form>
      )}
    </div>
  );
}
