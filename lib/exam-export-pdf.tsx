// ─── PDF Export Utility ───────────────────────────────────────────────────────
// Uses @react-pdf/renderer to generate a professional 2-page PDF.
// Page 1: exam. Page 2: answer key.
// Purely deterministic — no randomness, no dangerouslySetInnerHTML.

import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
} from "@react-pdf/renderer";
import { saveAs } from "file-saver";
import type {
  ExamData,
  MultipleChoiceSection,
  TrueFalseSection,
  ShortAnswerSection,
} from "./exam-types";

// ─── Register Fonts ───────────────────────────────────────────────────────────
// Use Helvetica (built-in to @react-pdf) to avoid network font issues.
// No Font.register needed — Helvetica is always available.

// ─── Styles ───────────────────────────────────────────────────────────────────

const S = StyleSheet.create({
  page: {
    paddingTop: 50,
    paddingBottom: 60,
    paddingHorizontal: 60,
    backgroundColor: "#FFFFFF",
    fontFamily: "Helvetica",
  },

  // ── Header ──
  institution: {
    fontSize: 9,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 4,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E1B4B",
    textAlign: "center",
    marginBottom: 14,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 0,
    borderTopWidth: 1,
    borderTopColor: "#C7D2FE",
    borderBottomWidth: 1,
    borderBottomColor: "#C7D2FE",
    paddingVertical: 8,
    marginBottom: 12,
  },
  metaItem: {
    width: "50%",
    flexDirection: "row",
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  metaLabel: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#4338CA",
    width: 72,
  },
  metaValue: {
    fontSize: 8,
    color: "#374151",
    flex: 1,
  },

  // ── Instructions ──
  instructionBox: {
    backgroundColor: "#EEF2FF",
    borderLeftWidth: 3,
    borderLeftColor: "#4338CA",
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 14,
    borderRadius: 2,
  },
  instructionLabel: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#4338CA",
    marginBottom: 3,
  },
  instructionText: {
    fontSize: 8.5,
    color: "#374151",
    lineHeight: 1.5,
  },

  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#E0E7FF",
    marginBottom: 14,
  },

  // ── Section ──
  sectionHeader: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#4338CA",
    marginBottom: 4,
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#C7D2FE",
    paddingBottom: 4,
  },
  sectionInstructions: {
    fontSize: 8,
    color: "#6B7280",
    marginBottom: 8,
    fontStyle: "italic",
  },

  // ── Questions ──
  questionBlock: {
    marginBottom: 10,
  },
  questionText: {
    fontSize: 9.5,
    color: "#111827",
    fontWeight: "bold",
    marginBottom: 4,
    lineHeight: 1.4,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 3,
    paddingLeft: 12,
  },
  optionLetter: {
    fontSize: 9,
    color: "#4338CA",
    fontWeight: "bold",
    width: 18,
  },
  optionText: {
    fontSize: 9,
    color: "#374151",
    flex: 1,
  },
  answerLine: {
    borderBottomWidth: 1,
    borderBottomColor: "#D1D5DB",
    marginTop: 6,
    marginBottom: 4,
    marginLeft: 0,
    height: 16,
  },
  tfRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
  },
  tfBox: {
    width: 18,
    height: 14,
    borderWidth: 1,
    borderColor: "#9CA3AF",
    marginRight: 4,
    marginLeft: 14,
    borderRadius: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  tfBoxLabel: {
    fontSize: 7.5,
    color: "#6B7280",
  },

  // ── Footer ──
  footer: {
    position: "absolute",
    bottom: 28,
    left: 60,
    right: 60,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#E0E7FF",
    paddingTop: 6,
  },
  footerText: {
    fontSize: 7,
    color: "#9CA3AF",
  },
  pageNumber: {
    fontSize: 7,
    color: "#4338CA",
  },

  // ── Answer Key ──
  answerPageTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E1B4B",
    textAlign: "center",
    marginBottom: 4,
  },
  answerPageSubtitle: {
    fontSize: 9,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 16,
  },
  answerSectionTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#4338CA",
    marginTop: 12,
    marginBottom: 6,
  },
  answerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 5,
  },
  answerNum: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#374151",
    width: 22,
  },
  answerCorrect: {
    fontSize: 9,
    color: "#166534",
    flex: 1,
    lineHeight: 1.4,
  },
  answerWrong: {
    fontSize: 9,
    color: "#991B1B",
    flex: 1,
    fontWeight: "bold",
  },
  confidential: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  confidentialText: {
    fontSize: 8,
    color: "#991B1B",
    fontWeight: "bold",
    letterSpacing: 1,
  },
});

const LETTERS = ["A", "B", "C", "D", "E"];

// ─── Exam Page Component ──────────────────────────────────────────────────────

function ExamPage({ exam }: { exam: ExamData }) {
  let questionNumber = 1;

  const metaFields = [
    { label: "Materia:", value: exam.subject },
    { label: "Grado:", value: exam.grade },
    { label: "Docente:", value: exam.teacher },
    { label: "Fecha:", value: exam.date },
    { label: "Duración:", value: exam.duration },
    {
      label: "Puntaje Total:",
      value: exam.totalPoints ? `${exam.totalPoints} pts` : undefined,
    },
  ].filter((f) => f.value);

  return (
    <Page size="LETTER" style={S.page}>
      {/* Institution */}
      {exam.institution && <Text style={S.institution}>{exam.institution}</Text>}

      {/* Title */}
      <Text style={S.title}>{exam.title}</Text>

      {/* Metadata */}
      {metaFields.length > 0 && (
        <View style={S.metaRow}>
          {metaFields.map((f) => (
            <View key={f.label} style={S.metaItem}>
              <Text style={S.metaLabel}>{f.label}</Text>
              <Text style={S.metaValue}>{f.value}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Instructions */}
      <View style={S.instructionBox}>
        <Text style={S.instructionLabel}>INSTRUCCIONES GENERALES</Text>
        <Text style={S.instructionText}>{exam.instructions}</Text>
      </View>

      <View style={S.divider} />

      {/* Sections */}
      {exam.sections.map((section, si) => (
        <View key={si}>
          <Text style={S.sectionHeader}>
            {section.title ??
              (section.type === "multiple_choice"
                ? "Selección Múltiple"
                : section.type === "true_false"
                  ? "Verdadero o Falso"
                  : section.type === "short_answer"
                    ? "Respuesta Corta"
                    : section.type === "crossword"
                      ? "Crucigrama"
                      : "Sopa de Letras")}
          </Text>

          {"instructions" in section && section.instructions && (
            <Text style={S.sectionInstructions}>{section.instructions}</Text>
          )}

          {/* Multiple Choice */}
          {section.type === "multiple_choice" &&
            (section as MultipleChoiceSection).questions.map((q) => {
              const num = questionNumber++;
              return (
                <View key={num} style={S.questionBlock} wrap={false}>
                  <Text style={S.questionText}>
                    {num}. {q.question}
                  </Text>
                  {q.options.map((opt, oi) => (
                    <View key={oi} style={S.optionRow}>
                      <Text style={S.optionLetter}>{LETTERS[oi]}.</Text>
                      <Text style={S.optionText}>{opt}</Text>
                    </View>
                  ))}
                </View>
              );
            })}

          {/* True / False */}
          {section.type === "true_false" &&
            (section as TrueFalseSection).questions.map((q) => {
              const num = questionNumber++;
              return (
                <View key={num} style={S.questionBlock} wrap={false}>
                  <View style={S.tfRow}>
                    <Text style={[S.questionText, { flex: 1, marginBottom: 0 }]}>
                      {num}. {q.question}
                    </Text>
                    <View style={S.tfBox}>
                      <Text style={S.tfBoxLabel}>V</Text>
                    </View>
                    <View style={S.tfBox}>
                      <Text style={S.tfBoxLabel}>F</Text>
                    </View>
                  </View>
                </View>
              );
            })}

          {/* Short Answer */}
          {section.type === "short_answer" &&
            (section as ShortAnswerSection).questions.map((q) => {
              const num = questionNumber++;
              return (
                <View key={num} style={S.questionBlock} wrap={false}>
                  <Text style={S.questionText}>
                    {num}. {q.question}
                  </Text>
                  <View style={S.answerLine} />
                  <View style={S.answerLine} />
                  <View style={S.answerLine} />
                </View>
              );
            })}
        </View>
      ))}

      {/* Footer */}
      <View style={S.footer} fixed>
        <Text style={S.footerText}>{exam.institution ?? exam.title}</Text>
        <Text
          style={S.pageNumber}
          render={({ pageNumber, totalPages }) => `Pág. ${pageNumber} / ${totalPages}`}
        />
      </View>
    </Page>
  );
}

// ─── Answer Key Page Component ────────────────────────────────────────────────

function AnswerKeyPage({ exam }: { exam: ExamData }) {
  let questionNumber = 1;

  return (
    <Page size="LETTER" style={S.page}>
      {/* Confidential badge */}
      <View style={S.confidential}>
        <Text style={S.confidentialText}>🔒  USO EXCLUSIVO DEL DOCENTE — NO DISTRIBUIR</Text>
      </View>

      <Text style={S.answerPageTitle}>HOJA DE RESPUESTAS</Text>
      <Text style={S.answerPageSubtitle}>{exam.title}</Text>
      <View style={S.divider} />

      {exam.sections.map((section, si) => (
        <View key={si}>
          <Text style={S.answerSectionTitle}>
            {section.title ??
              (section.type === "multiple_choice"
                ? "Selección Múltiple"
                : section.type === "true_false"
                  ? "Verdadero o Falso"
                  : "Respuesta Corta")}
          </Text>

          {section.type === "multiple_choice" &&
            (section as MultipleChoiceSection).questions.map((q) => {
              const num = questionNumber++;
              return (
                <View key={num} style={S.answerRow}>
                  <Text style={S.answerNum}>{num}.</Text>
                  <Text style={S.answerCorrect}>{q.answer}</Text>
                </View>
              );
            })}

          {section.type === "true_false" &&
            (section as TrueFalseSection).questions.map((q) => {
              const num = questionNumber++;
              return (
                <View key={num} style={S.answerRow}>
                  <Text style={S.answerNum}>{num}.</Text>
                  <Text style={q.answer ? S.answerCorrect : S.answerWrong}>
                    {q.answer ? "VERDADERO" : "FALSO"}
                  </Text>
                </View>
              );
            })}

          {section.type === "short_answer" &&
            (section as ShortAnswerSection).questions.map((q) => {
              const num = questionNumber++;
              return (
                <View key={num} style={[S.answerRow, { marginBottom: 8 }]}>
                  <Text style={S.answerNum}>{num}.</Text>
                  <Text style={[S.answerCorrect, { fontStyle: "italic" }]}>{q.answer}</Text>
                </View>
              );
            })}
        </View>
      ))}

      {/* Footer */}
      <View style={S.footer} fixed>
        <Text style={S.footerText}>{exam.institution ?? exam.title}</Text>
        <Text
          style={S.pageNumber}
          render={({ pageNumber, totalPages }) => `Pág. ${pageNumber} / ${totalPages}`}
        />
      </View>
    </Page>
  );
}

// ─── Root PDF Document ────────────────────────────────────────────────────────

function ExamDocument({ exam }: { exam: ExamData }) {
  return (
    <Document
      title={exam.title}
      author={exam.teacher ?? "Lecunet"}
      subject={exam.subject}
      creator="Lecunet — Exam Generator"
    >
      <ExamPage exam={exam} />
      <AnswerKeyPage exam={exam} />
    </Document>
  );
}

// ─── Public Export Function ───────────────────────────────────────────────────

export async function exportToPDF(exam: ExamData): Promise<void> {
  const blob = await pdf(<ExamDocument exam={exam} />).toBlob();
  const filename = `${exam.title.replace(/\s+/g, "_")}.pdf`;
  saveAs(blob, filename);
}
