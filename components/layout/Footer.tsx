"use client";

import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-theme bg-theme relative overflow-hidden">
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-brand-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container-max px-4 sm:px-6 lg:px-8 py-10 relative">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Branding */}
          <div className="text-center sm:text-left">
            <p className="text-sm font-semibold text-theme">
              Lecu<span className="text-gradient">net</span>
            </p>
            <p className="text-xs text-theme-muted mt-1">
              Generador de evaluaciones educativas profesionales
            </p>
          </div>

          {/* Links */}
          <div className="flex items-center gap-5">
            <Link href="/" className="text-xs text-theme-faint hover:text-theme-secondary transition-colors">
              Inicio
            </Link>
            <Link href="/generar" className="text-xs text-theme-faint hover:text-theme-secondary transition-colors">
              Generar
            </Link>
            <Link href="/examen-preview" className="text-xs text-theme-faint hover:text-theme-secondary transition-colors">
              Vista Previa
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-theme-subtle text-center">
          <p className="text-xs text-theme-faint">
            © {new Date().getFullYear()} Lecunet. Plataforma de composición de evaluaciones educativas.
          </p>
        </div>
      </div>
    </footer>
  );
}
