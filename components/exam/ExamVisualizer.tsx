"use client";

// ─── Exam Visualizer Client Component ────────────────────────────────────────
// Renders an exam from a JSON object and provides PDF + Word export buttons.
// Supports: multiple_choice, true_false, short_answer, crossword, word_search.
// No dangerouslySetInnerHTML. No randomness. Fully deterministic.

import React, { useState, useCallback } from "react";
import type {
  ExamData,
  MultipleChoiceSection,
  TrueFalseSection,
  ShortAnswerSection,
  CrosswordSection,
  WordSearchSection,
} from "@/lib/exam-types";
import { WordSearchGrid } from "@/components/exam/WordSearchGrid";
import { CrosswordGrid } from "@/components/exam/CrosswordGrid";

// ─── Types ────────────────────────────────────────────────────────────────────

type ActiveTab = "exam" | "answers";
type ExportState = "idle" | "loading" | "done" | "error";

// ─── Helper: Section label ────────────────────────────────────────────────────

function sectionLabel(type: string, title?: string): string {
  if (title) return title;
  const labels: Record<string, string> = {
    multiple_choice: "Selección Múltiple",
    true_false: "Verdadero o Falso",
    short_answer: "Respuesta Corta",
    crossword: "Crucigrama",
    word_search: "Sopa de Letras",
  };
  return labels[type] ?? type;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Badge({ children, variant = "default" }: { children: React.ReactNode; variant?: "default" | "green" | "blue" | "red" }) {
  const colors = {
    default: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
    green: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    blue: "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
    red: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors[variant]}`}>
      {children}
    </span>
  );
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-500 dark:text-indigo-400">
        {label}
      </span>
      <span className="text-sm text-gray-800 dark:text-gray-200">{value}</span>
    </div>
  );
}

// ─── Exam Preview (Page 1) ────────────────────────────────────────────────────

function ExamPreview({ exam }: { exam: ExamData }) {
  let questionNumber = 1;
  const LETTERS = ["A", "B", "C", "D", "E"];

  const metaFields = [
    { label: "Materia", value: exam.subject },
    { label: "Grado", value: exam.grade },
    { label: "Docente", value: exam.teacher },
    { label: "Fecha", value: exam.date },
    { label: "Duración", value: exam.duration },
    { label: "Puntaje", value: exam.totalPoints ? `${exam.totalPoints} pts` : undefined },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  return (
    <div className="exam-page font-[Georgia,serif] text-gray-900 bg-white">
      {/* Institution */}
      {exam.institution && (
        <p className="text-center text-[11px] tracking-widest uppercase text-gray-500 mb-1">
          {exam.institution}
        </p>
      )}

      {/* Title */}
      <h1 className="text-center text-2xl font-bold text-indigo-900 mb-5 leading-tight">
        {exam.title}
      </h1>

      {/* Metadata grid */}
      {metaFields.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 border-y border-indigo-200 py-3 mb-5">
          {metaFields.map((f) => (
            <MetaItem key={f.label} label={f.label} value={f.value} />
          ))}
        </div>
      )}

      {/* Instructions */}
      <div className="bg-indigo-50 border-l-4 border-indigo-500 rounded-r-md px-4 py-3 mb-6">
        <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-1">
          Instrucciones Generales
        </p>
        <p className="text-sm text-gray-700 leading-relaxed">{exam.instructions}</p>
      </div>

      <hr className="border-indigo-100 mb-6" />

      {/* Sections */}
      {exam.sections.map((section, si) => (
        <section key={si} className="mb-8">
          <div className="flex items-center gap-3 mb-2 pb-2 border-b border-indigo-100">
            <h2 className="text-base font-bold text-indigo-700 font-sans">
              {sectionLabel(section.type, section.title)}
            </h2>
          </div>

          {"instructions" in section && section.instructions && (
            <p className="text-xs text-gray-500 italic mb-4">{section.instructions}</p>
          )}

          {/* Multiple Choice */}
          {section.type === "multiple_choice" &&
            (section as MultipleChoiceSection).questions.map((q) => {
              const num = questionNumber++;
              return (
                <div key={num} className="mb-5">
                  <p className="text-sm font-semibold text-gray-900 mb-2 font-sans">
                    <span className="text-indigo-600 mr-1">{num}.</span> {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pl-5">
                    {q.options.map((opt, oi) => (
                      <div key={oi} className="flex items-start gap-2">
                        <span className="text-xs font-bold text-indigo-500 w-5 pt-px">{LETTERS[oi]}.</span>
                        <span className="text-sm text-gray-700">{opt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

          {/* True / False */}
          {section.type === "true_false" &&
            (section as TrueFalseSection).questions.map((q) => {
              const num = questionNumber++;
              return (
                <div key={num} className="mb-3 flex items-start gap-3">
                  <span className="text-xs font-bold text-indigo-600 pt-0.5 w-5">{num}.</span>
                  <span className="text-sm text-gray-800 flex-1">{q.question}</span>
                  <div className="flex gap-2 shrink-0">
                    <span className="inline-flex items-center justify-center border border-gray-300 rounded w-8 h-6 text-xs font-semibold text-gray-500">V</span>
                    <span className="inline-flex items-center justify-center border border-gray-300 rounded w-8 h-6 text-xs font-semibold text-gray-500">F</span>
                  </div>
                </div>
              );
            })}

          {/* Short Answer */}
          {section.type === "short_answer" &&
            (section as ShortAnswerSection).questions.map((q) => {
              const num = questionNumber++;
              return (
                <div key={num} className="mb-6">
                  <p className="text-sm font-semibold text-gray-900 mb-3 font-sans">
                    <span className="text-indigo-600 mr-1">{num}.</span> {q.question}
                  </p>
                  <div className="space-y-3">
                    <div className="border-b border-gray-200 h-5" />
                    <div className="border-b border-gray-200 h-5" />
                    <div className="border-b border-gray-200 h-5" />
                  </div>
                </div>
              );
            })}

          {/* Crossword */}
          {section.type === "crossword" && (
            <CrosswordGrid
              grid={(section as CrosswordSection).grid}
              placements={(section as CrosswordSection).placements}
            />
          )}

          {/* Word Search */}
          {section.type === "word_search" && (
            <WordSearchGrid
              grid={(section as WordSearchSection).grid}
              words={(section as WordSearchSection).words}
            />
          )}
        </section>
      ))}
    </div>
  );
}

// ─── Answer Key Preview (Page 2) ──────────────────────────────────────────────

function AnswerKeyPreview({ exam }: { exam: ExamData }) {
  let questionNumber = 1;

  return (
    <div className="exam-page font-sans text-gray-900 bg-white">
      {/* Confidential banner */}
      <div className="bg-red-50 border border-red-200 rounded-md px-4 py-2 mb-6 flex items-center gap-2">
        <span className="text-red-600">🔒</span>
        <span className="text-xs font-bold text-red-700 uppercase tracking-wider">
          Uso exclusivo del docente — No distribuir
        </span>
      </div>

      <h1 className="text-2xl font-bold text-indigo-900 text-center mb-1">Hoja de Respuestas</h1>
      <p className="text-sm text-gray-500 text-center mb-6">{exam.title}</p>

      <hr className="border-indigo-100 mb-6" />

      {exam.sections.map((section, si) => (
        <section key={si} className="mb-8">
          <h2 className="text-sm font-bold text-indigo-700 mb-3 uppercase tracking-wide">
            {sectionLabel(section.type, section.title)}
          </h2>

          {section.type === "multiple_choice" &&
            (section as MultipleChoiceSection).questions.map((q) => {
              const num = questionNumber++;
              return (
                <div key={num} className="flex items-start gap-3 mb-2">
                  <span className="text-sm font-bold text-gray-600 w-7 shrink-0">{num}.</span>
                  <span className="text-sm text-emerald-700 font-semibold">{q.answer}</span>
                </div>
              );
            })}

          {section.type === "true_false" &&
            (section as TrueFalseSection).questions.map((q) => {
              const num = questionNumber++;
              return (
                <div key={num} className="flex items-start gap-3 mb-2">
                  <span className="text-sm font-bold text-gray-600 w-7 shrink-0">{num}.</span>
                  <span className={`text-sm font-bold ${q.answer ? "text-emerald-700" : "text-red-600"}`}>
                    {q.answer ? "VERDADERO" : "FALSO"}
                  </span>
                </div>
              );
            })}

          {section.type === "short_answer" &&
            (section as ShortAnswerSection).questions.map((q) => {
              const num = questionNumber++;
              return (
                <div key={num} className="flex items-start gap-3 mb-4">
                  <span className="text-sm font-bold text-gray-600 w-7 shrink-0 pt-0.5">{num}.</span>
                  <p className="text-sm text-emerald-700 italic leading-relaxed">{q.answer}</p>
                </div>
              );
            })}

          {/* Crossword answers — show the completed words */}
          {section.type === "crossword" && (
            <div className="space-y-1">
              {(section as CrosswordSection).words.map((word) => (
                <div key={word} className="flex items-center gap-2">
                  <span className="text-sm text-emerald-700 font-semibold">• {word}</span>
                </div>
              ))}
            </div>
          )}

          {/* Word search answers — highlight the words */}
          {section.type === "word_search" && (
            <div className="flex flex-wrap gap-2">
              {(section as WordSearchSection).words.map((word) => (
                <span key={word} className="text-sm text-emerald-700 font-semibold bg-emerald-50 rounded-md px-2 py-0.5">
                  {word}
                </span>
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}

// ─── Export Button ────────────────────────────────────────────────────────────

function ExportButton({
  label,
  icon,
  state,
  onClick,
  disabled,
}: {
  label: string;
  icon: React.ReactNode;
  state: ExportState;
  onClick: () => void;
  disabled: boolean;
}) {
  const stateLabel =
    state === "loading" ? "Generando…"
      : state === "done" ? "¡Listo!"
        : state === "error" ? "Error"
          : label;

  const stateClass =
    state === "loading" ? "opacity-70 cursor-not-allowed"
      : state === "done" ? "border-emerald-400 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
        : state === "error" ? "border-red-400 bg-red-50 text-red-700"
          : "hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:border-indigo-400";

  return (
    <button
      id={`export-${label.toLowerCase().replace(/\s+/g, "-")}`}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-2 rounded-lg border border-gray-200 dark:border-white/10
        bg-white dark:bg-white/5 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200
        shadow-sm transition-all duration-200 ${stateClass}`}
    >
      {state === "loading" ? (
        <svg className="animate-spin h-4 w-4 text-indigo-500" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : icon}
      {stateLabel}
    </button>
  );
}

// ─── Main Visualizer Component ────────────────────────────────────────────────

export function ExamVisualizer({ exam }: { exam: ExamData }) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("exam");
  const [pdfState, setPdfState] = useState<ExportState>("idle");
  const [wordState, setWordState] = useState<ExportState>("idle");

  const handleExportPDF = useCallback(async () => {
    setPdfState("loading");
    try {
      const { exportToPDF } = await import("@/lib/exam-export-pdf");
      await exportToPDF(exam);
      setPdfState("done");
      setTimeout(() => setPdfState("idle"), 3000);
    } catch (err) {
      console.error("PDF export failed:", err);
      setPdfState("error");
      setTimeout(() => setPdfState("idle"), 4000);
    }
  }, [exam]);

  const handleExportWord = useCallback(async () => {
    setWordState("loading");
    try {
      const { exportToWord } = await import("@/lib/exam-export-word");
      await exportToWord(exam);
      setWordState("done");
      setTimeout(() => setWordState("idle"), 3000);
    } catch (err) {
      console.error("Word export failed:", err);
      setWordState("error");
      setTimeout(() => setWordState("idle"), 4000);
    }
  }, [exam]);

  const isExporting = pdfState === "loading" || wordState === "loading";

  let totalQuestions = 0;
  for (const s of exam.sections) {
    if ("questions" in s && s.questions) totalQuestions += s.questions.length;
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* ── Toolbar ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-white leading-tight">{exam.title}</h2>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {exam.subject && <Badge>{exam.subject}</Badge>}
            {exam.grade && <Badge variant="blue">{exam.grade}</Badge>}
            <Badge variant="green">{exam.sections.length} secciones</Badge>
            <Badge>{totalQuestions} preguntas</Badge>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <ExportButton
            label="Exportar PDF"
            state={pdfState}
            disabled={isExporting}
            onClick={handleExportPDF}
            icon={
              <svg className="h-4 w-4 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="18" x2="12" y2="12" />
                <line x1="9" y1="15" x2="12" y2="18" />
                <line x1="15" y1="15" x2="12" y2="18" />
              </svg>
            }
          />
          <ExportButton
            label="Exportar Word"
            state={wordState}
            disabled={isExporting}
            onClick={handleExportWord}
            icon={
              <svg className="h-4 w-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            }
          />
        </div>
      </div>

      {/* ── Tabs ── */}
      <div role="tablist" id="exam-tabs" className="flex border-b border-gray-200 dark:border-white/10 mb-0 gap-1">
        {(["exam", "answers"] as const).map((tab) => (
          <button
            key={tab}
            role="tab"
            id={`tab-${tab}`}
            aria-selected={activeTab === tab}
            aria-controls={`panel-${tab}`}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2.5 text-sm font-semibold rounded-t-lg transition-all duration-150 border-b-2 -mb-px
              ${activeTab === tab
                ? "border-indigo-500 text-indigo-600 dark:text-indigo-400 bg-white dark:bg-white/5"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:border-gray-300"
              }`}
          >
            {tab === "exam" ? "📄 Examen" : "🗝 Respuestas"}
          </button>
        ))}
      </div>

      {/* ── Paper container ── */}
      <div
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        className="bg-white rounded-b-xl rounded-tr-xl shadow-xl border border-gray-100 dark:border-white/5 overflow-hidden"
      >
        <div className="h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500" />
        <div className="px-8 py-8 sm:px-12 sm:py-10">
          {activeTab === "exam" ? <ExamPreview exam={exam} /> : <AnswerKeyPreview exam={exam} />}
        </div>
      </div>

      <p className="text-center text-xs text-gray-400 dark:text-gray-600 mt-3">
        Vista previa del documento · Los archivos exportados pueden diferir ligeramente en formato
      </p>
    </div>
  );
}
