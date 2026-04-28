"use client";

import React, { useState } from "react";
import { 
  Sparkles, 
  LayoutTemplate, 
  Settings2, 
  FileText, 
  ArrowRight,
  Loader2,
  AlertCircle
} from "lucide-react";
import { useExamenStore } from "../store/useExamenStore";
import { useRouter } from "next/navigation";

export default function GenerarClient() {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [config, setConfig] = useState({
    dificultad: "intermedio",
    preguntas: "10",
    tipo: "mixto"
  });

  const setExamen = useExamenStore((state) => state.setExamen);
  const router = useRouter();

  const handleGenerate = async () => {
    if (!prompt) return;
    
    setIsGenerating(true);
    setError(null);

    try {
      // Enviamos el prompt junto con la configuración elegida en los selectores
      const response = await fetch("/api/generator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt,
          ...config 
        })
      });

      if (!response.ok) {
        throw new Error("No pudimos conectar con el motor de IA. Intenta de nuevo.");
      }

      const result = await response.json();
      
      // Manejamos si 'data' viene como string o ya como objeto JSON
      const examenData = typeof result.data === 'string' 
        ? JSON.parse(result.data) 
        : result.data;

      // Guardamos en Zustand (memoria persistente)
      setExamen(examenData);

      // Redirección dinámica basada en el ID generado por tu backend
      // Si no hay ID, podrías generar un nanoid o usar un timestamp como fallback
      const examenId = examenData.id || Date.now().toString();
      router.push(`/examen-preview/${examenId}`);

    } catch (err: any) {
      console.error("Error en GenerarClient:", err);
      setError(err.message || "Ocurrió un error inesperado.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#0a0a0a] text-slate-900 dark:text-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 text-blue-600 dark:text-blue-400 text-xs font-medium">
            <Sparkles className="w-3 h-3" />
            <span>AI Powered by Isoff Core</span>
          </div>
          <h1 className="text-4xl font-semibold tracking-tight">Generar Examen</h1>
          <p className="text-slate-500 dark:text-slate-400 text-lg">
            Describe el tema y la IA se encargará de estructurar las preguntas.
          </p>
        </header>

        {/* Input Principal */}
        <main className={`
          bg-white dark:bg-[#111] border rounded-2xl shadow-sm overflow-hidden transition-all duration-300
          ${error ? 'border-red-200 dark:border-red-900/50' : 'border-slate-200 dark:border-slate-800'}
          focus-within:ring-4 focus-within:ring-blue-500/10
        `}>
          <div className="p-2">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ej: Un examen de cálculo II sobre integrales triples..."
              disabled={isGenerating}
              className="w-full min-h-[180px] p-4 bg-transparent border-none focus:ring-0 resize-none text-lg placeholder:text-slate-400 disabled:opacity-50"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="px-6 py-2 flex items-center space-x-2 text-red-500 text-sm bg-red-50/50 dark:bg-red-950/20 border-t border-red-100 dark:border-red-900/30">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          {/* Herramientas */}
          <div className="flex flex-wrap items-center justify-between p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#161616]">
            <div className="flex flex-wrap gap-3">
              <select 
                value={config.dificultad}
                onChange={(e) => setConfig({...config, dificultad: e.target.value})}
                disabled={isGenerating}
                className="bg-white dark:bg-[#1d1d1d] border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm outline-none hover:bg-slate-100 dark:hover:bg-[#252525] transition-colors disabled:opacity-50"
              >
                <option value="basico">Nivel Básico</option>
                <option value="intermedio">Nivel Intermedio</option>
                <option value="avanzado">Nivel Avanzado</option>
              </select>

              <select 
                value={config.preguntas}
                onChange={(e) => setConfig({...config, preguntas: e.target.value})}
                disabled={isGenerating}
                className="bg-white dark:bg-[#1d1d1d] border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm outline-none hover:bg-slate-100 dark:hover:bg-[#252525] transition-colors disabled:opacity-50"
              >
                <option value="5">5 Preguntas</option>
                <option value="10">10 Preguntas</option>
                <option value="20">20 Preguntas</option>
              </select>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt}
              className={`
                mt-4 sm:mt-0 flex items-center space-x-2 px-6 py-2.5 rounded-xl font-medium transition-all
                ${isGenerating 
                  ? "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed" 
                  : "bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20 active:scale-95"}
              `}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generando...</span>
                </>
              ) : (
                <>
                  <span>Generar Examen</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </main>

        {/* Sugerencias */}
        {!isGenerating && (
          <footer className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <QuickAction 
              icon={<FileText className="w-4 h-4 text-orange-500" />} 
              title="Examen Teórico" 
              desc="Opción múltiple y V/F"
              onClick={() => setPrompt("Examen teórico sobre la Revolución Industrial.")}
            />
            <QuickAction 
              icon={<LayoutTemplate className="w-4 h-4 text-purple-500" />} 
              title="Práctica de Lógica" 
              desc="Ejercicios y problemas"
              onClick={() => setPrompt("Problemas lógicos de algoritmos en Python.")}
            />
            <QuickAction 
              icon={<Settings2 className="w-4 h-4 text-emerald-500" />} 
              title="Personalizado" 
              desc="Crucigramas y más"
              onClick={() => setPrompt("Examen de vocabulario en Inglés B2 con crucigrama.")}
            />
          </footer>
        )}
      </div>
    </div>
  );
}

function QuickAction({ icon, title, desc, onClick }: { icon: React.ReactNode, title: string, desc: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="flex items-start space-x-3 p-4 bg-white dark:bg-[#111] border border-slate-200 dark:border-slate-800 rounded-xl hover:border-blue-500/50 hover:shadow-md transition-all text-left group"
    >
      <div className="mt-1 p-2 bg-slate-50 dark:bg-[#1d1d1d] rounded-lg group-hover:bg-blue-500/10 transition-colors">
        {icon}
      </div>
      <div>
        <div className="font-medium text-sm">{title}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">{desc}</div>
      </div>
    </button>
  );
}