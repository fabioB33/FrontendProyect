"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/auth";
import { Zap, Mail, Chrome, Loader2, CheckCircle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

export default function RegistroPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [loadingMagic, setLoadingMagic] = useState(false);
  const [registered, setRegistered] = useState(false);

  const handleGoogleRegister = async () => {
    setLoadingGoogle(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (err: unknown) {
      toast({
        title: "Error al registrarse con Google",
        description: err instanceof Error ? err.message : "Intentá de nuevo",
        variant: "destructive",
      });
      setLoadingGoogle(false);
    }
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast({ title: "Ingresá tu email", variant: "destructive" });
      return;
    }
    setLoadingMagic(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) throw error;
      setRegistered(true);
      toast({
        title: "¡Cuenta creada!",
        description: `Revisá tu email en ${email} para acceder`,
      });
    } catch (err: unknown) {
      toast({
        title: "Error al registrarse",
        description: err instanceof Error ? err.message : "Intentá de nuevo",
        variant: "destructive",
      });
    } finally {
      setLoadingMagic(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1E3A5F] to-[#2563EB] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 bg-[#1E3A5F] rounded-xl flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold text-gray-900">ClaseYa</span>
        </div>

        {registered ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              ¡Ya casi estás!
            </h2>
            <p className="text-gray-600 mb-2">
              Te enviamos un link de acceso a{" "}
              <span className="font-semibold">{email}</span>
            </p>
            <p className="text-gray-500 text-sm">
              Hacé click en el link del email para ingresar a tu cuenta gratuita.
            </p>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-gray-900 text-center mb-2">
              Creá tu cuenta gratis
            </h1>
            <p className="text-gray-500 text-center text-sm mb-6">
              10 generaciones por mes · Sin tarjeta de crédito
            </p>

            {/* Benefits */}
            <div className="bg-blue-50 rounded-xl p-4 mb-6 space-y-2">
              {[
                "Presentaciones PowerPoint desde tu bibliografía",
                "Actividades y evaluaciones en segundos",
                "100% en español rioplatense",
              ].map((benefit) => (
                <div key={benefit} className="flex items-center gap-2 text-sm text-blue-800">
                  <CheckCircle className="w-4 h-4 text-blue-600 flex-shrink-0" />
                  {benefit}
                </div>
              ))}
            </div>

            <button
              onClick={handleGoogleRegister}
              disabled={loadingGoogle}
              className="w-full flex items-center justify-center gap-3 border-2 border-gray-200 rounded-xl py-3 px-4 font-semibold text-gray-700 hover:bg-gray-50 transition-all disabled:opacity-50 mb-6"
            >
              {loadingGoogle ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Chrome className="w-5 h-5" />
              )}
              Registrarte con Google
            </button>
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-sm text-gray-400">o</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>
            <form onSubmit={handleMagicLink} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                disabled={loadingMagic}
                className="w-full bg-[#1E3A5F] text-white font-semibold py-3 rounded-xl hover:bg-[#162B47] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loadingMagic && <Loader2 className="w-5 h-5 animate-spin" />}
                Registrarme con email
              </button>
            </form>
          </>
        )}

        <p className="text-center text-sm text-gray-500 mt-6">
          ¿Ya tenés cuenta?{" "}
          <Link href="/login" className="text-[#1E3A5F] font-semibold hover:underline">
            Ingresá acá
          </Link>
        </p>
      </div>
    </div>
  );
}
