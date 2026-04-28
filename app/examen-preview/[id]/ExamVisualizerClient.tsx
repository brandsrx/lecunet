"use client";

// ─── Exam Preview Client ─────────────────────────────────────────────────────
// Reads exam data from sessionStorage (set by /generar) or falls back to sample.
// Wraps the visualizer in a premium full-page layout.

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ExamVisualizer } from "@/components/exam/ExamVisualizer";
import { sampleExam } from "@/lib/exam-sample";
import type { ExamData } from "@/lib/exam-types";

export function ExamPreviewClient() {
  const [exam, setExam] = useState<ExamData>(sampleExam);
  const [source, setSource] = useState<"session" | "sample">("sample");

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("lecunet_exam");
      if (stored) {
        const parsed = JSON.parse(stored) as ExamData;
        setExam(parsed);
        setSource("session");
      }
    } catch {
      // Fallback to sample
    }
  }, []);

  // Count questions
  const totalQuestions = exam.sections.reduce(
    (acc, s) => acc + ("questions" in s && s.questions ? s.questions.length : 0),
    0,
  );

  return (
    <div className="min-h-screen relative">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-indigo-600/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-purple-600/10 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-cyan-600/5 blur-3xl" />
      </div>

      <div className="section-padding relative z-10">
        <div className="container-max max-w-5xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-8"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-300 uppercase tracking-widest mb-4">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
              {source === "session" ? "Examen Generado" : "Ejemplo de Demostración"}
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-theme tracking-tight mb-3">
              Vista Previa del{" "}
              <span className="text-gradient">Examen</span>
            </h1>
            <p className="text-theme-secondary text-base max-w-xl mx-auto">
              Revisa el examen completo y expórtalo a PDF o Word con un clic.
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8"
          >
            {[
              { label: "Secciones", value: exam.sections.length, icon: "📚" },
              { label: "Preguntas", value: totalQuestions, icon: "❓" },
              { label: "Puntaje", value: exam.totalPoints ? `${exam.totalPoints} pts` : "—", icon: "🏆" },
              { label: "Duración", value: exam.duration ?? "—", icon: "⏱" },
            ].map((stat) => (
              <div key={stat.label} className="glass rounded-xl px-4 py-3 text-center">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-xl font-bold text-theme">{stat.value}</div>
                <div className="text-xs text-theme-muted mt-0.5">{stat.label}</div>
              </div>
            ))}
          </motion.div>

          {/* Visualizer */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
          >
            <ExamVisualizer exam={exam} />
          </motion.div>

          <p className="text-center text-xs text-theme-faint mt-8">
            Lecunet Exam Engine · Los datos mostrados{source === "sample" ? " son de demostración" : " fueron generados por el motor"}
          </p>
        </div>
      </div>
    </div>
  );
}
