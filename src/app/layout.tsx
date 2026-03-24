import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "ClaseYa — Preparación de clases con IA",
  description:
    "Generá presentaciones, actividades y evaluaciones para tus clases en minutos usando inteligencia artificial. Diseñado para docentes argentinos.",
  keywords: [
    "docentes",
    "educación",
    "inteligencia artificial",
    "Argentina",
    "presentaciones",
    "evaluaciones",
    "actividades",
  ],
  openGraph: {
    title: "ClaseYa — Preparación de clases con IA",
    description: "Generá material educativo de calidad en minutos con IA",
    locale: "es_AR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
