"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, FileText, Code2, Download, ArrowRight, Layers, Cpu, Grid3X3, BookOpen } from "lucide-react";

// ─── Animation variants ─────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" as const },
  }),
};

// ─── Data ────────────────────────────────────────────────────────────────────

const features = [
  {
    icon: Code2,
    title: "Entrada Estructurada",
    description: "Define exámenes mediante JSON: título, instrucciones, secciones y tipos de ejercicio. Sin ambigüedad.",
    color: "from-violet-500 to-indigo-500",
    iconColor: "text-violet-400",
  },
  {
    icon: Cpu,
    title: "Motor Algorítmico",
    description: "Genera crucigramas con intersecciones reales, sopas de letras con distribución espacial — lógica que la IA no puede resolver sola.",
    color: "from-cyan-500 to-blue-500",
    iconColor: "text-cyan-400",
  },
  {
    icon: Layers,
    title: "Visualizador Profesional",
    description: "Renderiza el examen como documento académico: numeración automática, separación por secciones, listo para imprimir.",
    color: "from-emerald-500 to-teal-500",
    iconColor: "text-emerald-400",
  },
  {
    icon: Download,
    title: "Exportación Real",
    description: "PDF de 2 páginas (examen + hoja de respuestas) y Word editable (.docx). Formatos que los docentes realmente usan.",
    color: "from-amber-500 to-orange-500",
    iconColor: "text-amber-400",
  },
];

const sectionTypes = [
  { icon: "📝", label: "Selección Múltiple" },
  { icon: "✅", label: "Verdadero o Falso" },
  { icon: "✏️", label: "Respuesta Corta" },
  { icon: "🧩", label: "Crucigrama" },
  { icon: "🔤", label: "Sopa de Letras" },
];

const jsonExample = `{
  "title": "Examen de Biología",
  "subject": "Biología",
  "sections": [
    {
      "type": "multiple_choice",
      "questions": [
        {
          "question": "¿Qué es la célula?",
          "options": ["Unidad básica", ...],
          "answer": "Unidad básica"
        }
      ]
    },
    { "type": "crossword", ... },
    { "type": "word_search", ... }
  ]
}`;

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      {/* ── Background effects ── */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-indigo-600/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-purple-600/10 blur-3xl" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-cyan-600/5 blur-3xl" />
      </div>

      {/* ════════════════════════════════════════════════════════════════════
         S1 — HERO
         ════════════════════════════════════════════════════════════════════ */}
      <section className="section-padding relative z-10">
        <div className="container-max text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1.5 text-xs font-semibold text-brand-300 uppercase tracking-widest mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-400 animate-pulse" />
              Plataforma de Evaluaciones Educativas
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-theme mb-6 leading-[1.1]"
          >
            Convierte contenido en{" "}
            <span className="text-gradient">exámenes profesionales</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-theme-secondary text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Lecunet transforma datos estructurados en evaluaciones completas, coherentes y listas
            para imprimir. Con lógica algorítmica que produce ejercicios que la IA por sí sola no puede.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/generar"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-accent-500 text-white font-bold text-base transition-all duration-300 shadow-2xl shadow-brand-900/50 hover:shadow-brand-600/30 hover:scale-105"
            >
              <Sparkles className="w-5 h-5" />
              Generar Examen
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/examen-preview"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl glass border border-theme text-theme font-semibold text-base hover:bg-white/10 transition-all duration-300"
            >
              <FileText className="w-5 h-5" />
              Ver Ejemplo
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
         S2 — SECTION TYPES CHIPS
         ════════════════════════════════════════════════════════════════════ */}
      <section className="py-8 relative z-10">
        <div className="container-max">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            <span className="text-xs text-theme-muted uppercase tracking-widest font-semibold mr-2">
              Tipos de ejercicio:
            </span>
            {sectionTypes.map((s) => (
              <span
                key={s.label}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass border border-theme text-sm font-medium text-theme-secondary"
              >
                <span>{s.icon}</span>
                {s.label}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
         S3 — FEATURES
         ════════════════════════════════════════════════════════════════════ */}
      <section className="section-padding relative z-10">
        <div className="container-max">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-extrabold text-theme tracking-tight mb-4">
              ¿Cómo funciona?
            </h2>
            <p className="text-theme-secondary text-base max-w-lg mx-auto">
              Un flujo claro: entrada estructurada → motor algorítmico → examen profesional
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="group relative glass rounded-2xl p-6 border border-theme hover:border-brand-500/30 transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-lg`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-theme mb-2">{f.title}</h3>
                <p className="text-sm text-theme-muted leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
         S4 — JSON → EXAM FLOW
         ════════════════════════════════════════════════════════════════════ */}
      <section className="section-padding relative z-10">
        <div className="container-max">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-extrabold text-theme tracking-tight mb-4">
              De JSON a examen impreso
            </h2>
            <p className="text-theme-secondary text-base max-w-lg mx-auto">
              El sistema interpreta la estructura y produce un documento profesional
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* JSON input */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="glass rounded-2xl border border-theme overflow-hidden"
            >
              <div className="flex items-center gap-2 px-4 py-3 border-b border-theme bg-black/5 dark:bg-white/5">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                <span className="ml-2 text-xs text-theme-muted font-mono">exam-input.json</span>
              </div>
              <pre className="p-5 text-xs sm:text-sm font-mono text-theme-secondary leading-relaxed overflow-x-auto">
                <code>{jsonExample}</code>
              </pre>
            </motion.div>

            {/* Output */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="glass rounded-2xl border border-theme p-6 flex flex-col justify-center"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                  <ArrowRight className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-bold text-theme">Motor Lecunet</p>
                  <p className="text-xs text-theme-muted">Procesa, valida, compone</p>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { icon: "📄", label: "PDF — Examen profesional", desc: "2 páginas: examen + respuestas" },
                  { icon: "📝", label: "Word — Documento editable", desc: ".docx con estructura completa" },
                  { icon: "🖥️", label: "Vista previa web", desc: "Renderizado interactivo en pantalla" },
                ].map((out) => (
                  <div key={out.label} className="flex items-start gap-3 p-3 rounded-xl bg-black/5 dark:bg-white/5">
                    <span className="text-2xl">{out.icon}</span>
                    <div>
                      <p className="text-sm font-semibold text-theme">{out.label}</p>
                      <p className="text-xs text-theme-muted">{out.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
         S5 — DIFFERENTIATOR
         ════════════════════════════════════════════════════════════════════ */}
      <section className="section-padding relative z-10">
        <div className="container-max">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="glass rounded-2xl border border-brand-500/20 p-8 sm:p-12 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center mx-auto mb-6">
              <Grid3X3 className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-theme mb-4">
              No es una interfaz sobre un chatbot
            </h2>
            <p className="text-theme-secondary max-w-2xl mx-auto mb-8 leading-relaxed">
              Las herramientas convencionales producen texto plano inconsistente. Lecunet utiliza
              <strong className="text-theme"> estructuras formales</strong> y
              <strong className="text-theme"> algoritmos propios</strong> para garantizar
              consistencia: crucigramas con intersecciones reales, sopas de letras con distribución
              espacial válida, y ejercicios que un modelo de lenguaje por sí solo no puede producir de forma fiable.
            </p>

            <Link
              href="/generar"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-brand-600 to-accent-500 text-white font-bold text-base transition-all duration-300 shadow-2xl hover:scale-105"
            >
              <BookOpen className="w-5 h-5" />
              Pruébalo Ahora
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
