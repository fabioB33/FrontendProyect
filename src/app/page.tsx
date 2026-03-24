import Link from "next/link";
import {
  Presentation,
  FileText,
  ClipboardList,
  BookOpen,
  CheckCircle,
  Upload,
  Wand2,
  Download,
  Star,
  ArrowRight,
  Zap,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">ClaseYa</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="#como-funciona"
                className="hidden sm:block text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                Cómo funciona
              </Link>
              <Link
                href="#precios"
                className="hidden sm:block text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                Precios
              </Link>
              <Link
                href="/login"
                className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
              >
                Ingresar
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#1E3A5F] via-[#1E4A7F] to-[#2563EB] text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0di00aC0ydjRoLTR2MmgxMHYtMmgtNHptMC0zMFYwaDJ2NGg0djJIMzZWNGgtNHYtMmg0ek02IDE0djRINHYtNEgwdi0yaDEwdjJINnptMCAxNkgwdi0yaDZ2LTRIOTB2MmgtNHY0eiIvPjwvZz48L2c+PC9zdmc+')] opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm mb-6">
              <Zap className="w-4 h-4 text-yellow-300" />
              <span>Powered by Claude AI · Hecho para docentes argentinos</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              Preparás tus clases en{" "}
              <span className="text-yellow-300">minutos</span>, no en horas
            </h1>
            <p className="text-lg sm:text-xl text-blue-100 mb-8 max-w-2xl">
              Subí tu bibliografía y generá presentaciones PowerPoint, trabajos
              prácticos, evaluaciones y mucho más con inteligencia artificial.
              Todo en español rioplatense, adaptado a tu nivel educativo.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/registro"
                className="inline-flex items-center justify-center gap-2 bg-white text-primary-600 font-bold px-8 py-4 rounded-xl text-lg hover:bg-yellow-50 transition-colors shadow-lg"
              >
                Empezar gratis
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href="#como-funciona"
                className="inline-flex items-center justify-center gap-2 border-2 border-white/50 text-white font-semibold px-8 py-4 rounded-xl text-lg hover:bg-white/10 transition-colors"
              >
                Ver cómo funciona
              </a>
            </div>
            <p className="mt-4 text-blue-200 text-sm">
              Sin tarjeta de crédito · 10 generaciones gratis por mes
            </p>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-primary-600">3</div>
              <div className="text-sm text-gray-600">tipos de material</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary-600">IA</div>
              <div className="text-sm text-gray-600">con Claude</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary-600">100%</div>
              <div className="text-sm text-gray-600">en español</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Todo lo que necesitás para preparar tus clases
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Cargá tu material y la IA genera el contenido adaptado al nivel
              de tus estudiantes
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Presentation,
                title: "Presentaciones PowerPoint",
                desc: "Generá presentaciones profesionales desde tu bibliografía con diapositivas y notas para el docente",
                color: "bg-blue-50 text-blue-600",
              },
              {
                icon: FileText,
                title: "Actividades y TP",
                desc: "Creá trabajos prácticos y ejercicios variados adaptados al nivel y modalidad de trabajo",
                color: "bg-green-50 text-green-600",
              },
              {
                icon: ClipboardList,
                title: "Evaluaciones",
                desc: "Armá exámenes con opciones múltiples, verdadero/falso y preguntas de desarrollo con clave de respuestas",
                color: "bg-purple-50 text-purple-600",
              },
              {
                icon: BookOpen,
                title: "Adaptación de textos",
                desc: "Simplificá textos complejos para el nivel de tus estudiantes manteniendo la información clave",
                color: "bg-orange-50 text-orange-600",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="p-6 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow bg-white"
              >
                <div
                  className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-4`}
                >
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="como-funciona"
        className="py-20 sm:py-24 bg-gray-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Cómo funciona
            </h2>
            <p className="text-lg text-gray-600">
              En tres pasos simples, de la bibliografía al material listo
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                icon: Upload,
                title: "Subí tu bibliografía",
                desc: "Cargá tus PDFs, documentos Word o imágenes de apuntes. Soportamos múltiples formatos.",
                color: "bg-blue-600",
              },
              {
                step: "2",
                icon: Wand2,
                title: "Elegí qué querés generar",
                desc: "Seleccioná el tipo de material: presentación, trabajo práctico o evaluación. Configurá el nivel y la cantidad.",
                color: "bg-purple-600",
              },
              {
                step: "3",
                icon: Download,
                title: "Descargá el material listo",
                desc: "En segundos tenés tu material en PowerPoint o PDF, listo para usar o editar.",
                color: "bg-green-600",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div
                  className={`w-16 h-16 ${item.color} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg`}
                >
                  <item.icon className="w-8 h-8 text-white" />
                </div>
                <div className="text-5xl font-black text-gray-100 -mb-2">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Lo que dicen los docentes
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote:
                  "Antes me llevaba toda la tarde armar una evaluación. Con ClaseYa lo hago en diez minutos y me queda mucho mejor.",
                author: "Marcela R.",
                role: "Profesora de Biología · CABA",
              },
              {
                quote:
                  "Lo que más me gusta es que entiende el español de acá. Los textos salen con 'vos' y 'consignas', no con esas cosas de España.",
                author: "Diego F.",
                role: "Docente de Historia · Córdoba",
              },
              {
                quote:
                  "Trabajo con tres cursos distintos y ahora puedo adaptar el mismo tema a cada nivel sin hacer todo de nuevo.",
                author: "Valeria M.",
                role: "Maestra de 5° grado · Rosario",
              },
            ].map((t) => (
              <div
                key={t.author}
                className="bg-gray-50 rounded-2xl p-6 border border-gray-100"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 text-yellow-400 fill-yellow-400"
                    />
                  ))}
                </div>
                <p className="text-gray-700 mb-4 italic leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div>
                  <div className="font-semibold text-gray-900">{t.author}</div>
                  <div className="text-sm text-gray-500">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section
        id="precios"
        className="py-20 sm:py-24 bg-gradient-to-br from-gray-50 to-blue-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Planes simples y accesibles
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free */}
            <div className="bg-white rounded-2xl border border-gray-200 p-8">
              <div className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Plan Gratuito
              </div>
              <div className="text-4xl font-black text-gray-900 mb-1">
                $0
              </div>
              <div className="text-gray-500 mb-6">Para siempre</div>
              <ul className="space-y-3 mb-8">
                {[
                  "10 generaciones por mes",
                  "Todos los tipos de material",
                  "Subida de archivos (hasta 50 MB c/u)",
                  "Descarga en PDF y PowerPoint",
                  "Historial de generaciones",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-gray-700">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/registro"
                className="w-full text-center block border-2 border-primary-600 text-primary-600 font-semibold py-3 rounded-xl hover:bg-primary-50 transition-colors"
              >
                Empezar gratis
              </Link>
            </div>

            {/* Pro */}
            <div className="bg-primary-600 rounded-2xl p-8 text-white relative overflow-hidden">
              <div className="absolute top-4 right-4 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full">
                Popular
              </div>
              <div className="text-sm font-semibold text-blue-200 uppercase tracking-wide mb-2">
                Plan Pro
              </div>
              <div className="text-4xl font-black mb-1">$5 USD</div>
              <div className="text-blue-200 mb-6">por mes</div>
              <ul className="space-y-3 mb-8">
                {[
                  "Generaciones ilimitadas",
                  "Todos los tipos de material",
                  "Archivos de hasta 50 MB",
                  "Descarga en PDF y PowerPoint",
                  "Historial completo",
                  "Soporte prioritario",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-blue-100">
                    <CheckCircle className="w-5 h-5 text-yellow-300 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/registro"
                className="w-full text-center block bg-white text-primary-600 font-bold py-3 rounded-xl hover:bg-yellow-50 transition-colors"
              >
                Empezar con Pro
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-white font-bold text-xl">ClaseYa</span>
            </div>
            <div className="flex gap-6 text-sm">
              <Link href="/login" className="hover:text-white transition-colors">
                Ingresar
              </Link>
              <Link
                href="/registro"
                className="hover:text-white transition-colors"
              >
                Registrarse
              </Link>
              <a href="#precios" className="hover:text-white transition-colors">
                Precios
              </a>
            </div>
            <div className="text-sm text-center">
              ClaseYa © 2025 — Hecho con ❤️ para docentes argentinos
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
