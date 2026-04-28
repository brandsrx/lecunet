"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles, AlertCircle, Loader2, BookOpen, Users, Building2, GraduationCap, Layers, Hash } from "lucide-react";
import { composeExam, getAvailableSubjects, SECTION_TYPE_LABELS } from "@/lib/engines/exam-composer";
import type { ExamConfig } from "@/lib/engines/exam-composer";

// ─── Types ──────────────────────────────────────────────────────────────────

type SectionType = "multiple_choice" | "true_false" | "short_answer" | "crossword" | "word_search";

const ALL_SECTION_TYPES: SectionType[] = [
  "multiple_choice",
  "true_false",
  "short_answer",
  "crossword",
  "word_search",
];

const SECTION_ICONS: Record<SectionType, string> = {
  multiple_choice: "📝",
  true_false: "✅",
  short_answer: "✏️",
  crossword: "🧩",
  word_search: "🔤",
};

// ─── Component ──────────────────────────────────────────────────────────────

export function GenerarClient() {
  const router = useRouter();
  const subjects = getAvailableSubjects();

  const [subject, setSubject] = useState(subjects[0] ?? "Biología");
  const [topic, setTopic] = useState("Contenido general del curso");
  const [grade, setGrade] = useState("10° Grado");
  const [teacher, setTeacher] = useState("Prof. Ana Martínez");
  const [institution, setInstitution] = useState("Instituto Lecunet");
  const [selectedTypes, setSelectedTypes] = useState<SectionType[]>(["multiple_choice", "true_false"]);
  const [questionsPerSection, setQuestionsPerSection] = useState(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleType = useCallback((type: SectionType) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  }, []);

  const handleGenerate = useCallback(async () => {
    if (selectedTypes.length === 0) {
      setError("Selecciona al menos un tipo de sección.");
      return;
    }
    setError(null);
    setIsGenerating(true);

    try {
      // Small delay to show loading animation
      await new Promise((r) => setTimeout(r, 800));

      const config: ExamConfig = {
        subject,
        topic,
        grade,
        teacher,
        institution,
        sectionTypes: selectedTypes,
        questionsPerSection,
      };

      const exam = composeExam(config);

      // Store in sessionStorage for the preview page
      sessionStorage.setItem("lecunet_exam", JSON.stringify(exam));
      router.push("/examen-preview");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al generar el examen.");
    } finally {
      setIsGenerating(false);
    }
  }, [subject, topic, grade, teacher, institution, selectedTypes, questionsPerSection, router]);

  return (
    <div className="min-h-screen relative">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-40 right-0 w-[500px] h-[500px] rounded-full bg-indigo-600/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-purple-600/10 blur-3xl" />
      </div>

      <div className="section-padding relative z-10">
        <div className="container-max max-w-3xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1.5 text-xs font-semibold text-brand-300 uppercase tracking-widest mb-4">
              <Sparkles className="w-3 h-3" />
              Generador de Exámenes
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-theme tracking-tight mb-3">
              Configura tu <span className="text-gradient">examen</span>
            </h1>
            <p className="text-theme-secondary text-base max-w-md mx-auto">
              Define los parámetros y el sistema generará un examen profesional completo
            </p>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="glass rounded-2xl border border-theme p-6 sm:p-8 space-y-6"
          >
            {/* Row 1: Subject + Grade */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="subject" className="flex items-center gap-2 text-sm font-semibold text-theme mb-2">
                  <BookOpen className="w-4 h-4 text-brand-400" />
                  Materia
                </label>
                <select
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl px-4 py-3 text-sm font-medium bg-[var(--bg-input)] text-theme border border-[var(--border-input)] focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-all"
                >
                  {subjects.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="grade" className="flex items-center gap-2 text-sm font-semibold text-theme mb-2">
                  <GraduationCap className="w-4 h-4 text-brand-400" />
                  Grado
                </label>
                <input
                  id="grade"
                  type="text"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full rounded-xl px-4 py-3 text-sm bg-[var(--bg-input)] text-theme border border-[var(--border-input)] focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-all"
                  placeholder="Ej: 10° Grado"
                />
              </div>
            </div>

            {/* Row 2: Topic */}
            <div>
              <label htmlFor="topic" className="flex items-center gap-2 text-sm font-semibold text-theme mb-2">
                <Layers className="w-4 h-4 text-brand-400" />
                Tema del Examen
              </label>
              <input
                id="topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-xl px-4 py-3 text-sm bg-[var(--bg-input)] text-theme border border-[var(--border-input)] focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-all"
                placeholder="Ej: La célula y sus organelos"
              />
            </div>

            {/* Row 3: Teacher + Institution */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="teacher" className="flex items-center gap-2 text-sm font-semibold text-theme mb-2">
                  <Users className="w-4 h-4 text-brand-400" />
                  Docente
                </label>
                <input
                  id="teacher"
                  type="text"
                  value={teacher}
                  onChange={(e) => setTeacher(e.target.value)}
                  className="w-full rounded-xl px-4 py-3 text-sm bg-[var(--bg-input)] text-theme border border-[var(--border-input)] focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-all"
                  placeholder="Nombre del docente"
                />
              </div>
              <div>
                <label htmlFor="institution" className="flex items-center gap-2 text-sm font-semibold text-theme mb-2">
                  <Building2 className="w-4 h-4 text-brand-400" />
                  Institución
                </label>
                <input
                  id="institution"
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full rounded-xl px-4 py-3 text-sm bg-[var(--bg-input)] text-theme border border-[var(--border-input)] focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-all"
                  placeholder="Nombre de la institución"
                />
              </div>
            </div>

            {/* Section Types */}
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-theme mb-3">
                <Layers className="w-4 h-4 text-brand-400" />
                Tipos de secciones
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ALL_SECTION_TYPES.map((type) => {
                  const selected = selectedTypes.includes(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => toggleType(type)}
                      className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 border
                        ${selected
                          ? "border-brand-500 bg-brand-500/15 text-brand-300 shadow-sm"
                          : "border-[var(--border-input)] bg-[var(--bg-input)] text-theme-secondary hover:border-brand-500/40"
                        }`}
                    >
                      <span className="text-lg">{SECTION_ICONS[type]}</span>
                      <span className="truncate">{SECTION_TYPE_LABELS[type]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Questions per section */}
            <div>
              <label htmlFor="qps" className="flex items-center gap-2 text-sm font-semibold text-theme mb-2">
                <Hash className="w-4 h-4 text-brand-400" />
                Preguntas por sección
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="qps"
                  type="range"
                  min="3"
                  max="8"
                  value={questionsPerSection}
                  onChange={(e) => setQuestionsPerSection(Number(e.target.value))}
                  className="flex-1 h-2 rounded-full appearance-none cursor-pointer bg-brand-500/20
                    [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5
                    [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand-500 [&::-webkit-slider-thumb]:shadow-lg"
                />
                <span className="w-10 text-center text-lg font-bold text-brand-400">
                  {questionsPerSection}
                </span>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 rounded-xl px-4 py-3 border border-red-500/20">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-accent-500
                text-white font-bold text-base transition-all duration-300 shadow-2xl shadow-brand-900/50 hover:shadow-brand-600/30
                disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 hover:scale-[1.02]
                flex items-center justify-center gap-3"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generando examen…
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generar Examen
                </>
              )}
            </button>

            {/* Info */}
            <p className="text-center text-xs text-theme-faint">
              El examen se genera con datos de demostración por materia. En el futuro, la IA será una fuente de datos adicional.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
