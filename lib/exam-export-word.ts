// ─── Word (.docx) Export Utility ─────────────────────────────────────────────
// Uses the `docx` library to generate a fully editable .docx file.
// No dangerouslySetInnerHTML, no randomness — purely deterministic.

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  PageBreak,
  convertInchesToTwip,
} from "docx";
import { saveAs } from "file-saver";
import type {
  ExamData,
  ExamSection,
  MultipleChoiceSection,
  TrueFalseSection,
  ShortAnswerSection,
} from "./exam-types";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function emptyLine(pts = 200): Paragraph {
  return new Paragraph({ spacing: { before: pts, after: 0 } });
}

function divider(): Paragraph {
  return new Paragraph({
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: "4F46E5", space: 1 },
    },
    spacing: { before: 100, after: 100 },
  });
}

// ─── Exam Body Builder ───────────────────────────────────────────────────────

function buildExamBody(exam: ExamData): Paragraph[] {
  const children: Paragraph[] = [];
  let questionNumber = 1;

  // ── Header block ──
  if (exam.institution) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: exam.institution,
            font: "Calibri",
            size: 22,
            color: "6B7280",
          }),
        ],
      }),
    );
  }

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [
        new TextRun({
          text: exam.title,
          bold: true,
          font: "Calibri",
          size: 36,
          color: "1E1B4B",
        }),
      ],
    }),
  );

  // ── Metadata as paragraphs ──
  const metaFields = [
    { label: "Materia:", value: exam.subject ?? "" },
    { label: "Grado:", value: exam.grade ?? "" },
    { label: "Docente:", value: exam.teacher ?? "" },
    { label: "Fecha:", value: exam.date ?? "" },
    { label: "Duración:", value: exam.duration ?? "" },
    { label: "Puntaje Total:", value: exam.totalPoints ? `${exam.totalPoints} pts` : "" },
  ].filter((f) => f.value);

  if (metaFields.length > 0) {
    children.push(emptyLine(80));
    for (const f of metaFields) {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({ text: f.label + " ", bold: true, font: "Calibri", size: 20, color: "4338CA" }),
            new TextRun({ text: f.value, font: "Calibri", size: 20 }),
          ],
        }),
      );
    }
  }

  // ── Instructions ──
  children.push(
    emptyLine(200),
    new Paragraph({
      children: [
        new TextRun({ text: "Instrucciones Generales: ", bold: true, font: "Calibri", size: 22 }),
        new TextRun({ text: exam.instructions, font: "Calibri", size: 22, italics: true }),
      ],
      spacing: { after: 200 },
    }),
    divider(),
  );

  // ── Sections ──
  for (const section of exam.sections) {
    const sectionTitle =
      section.title ??
      (section.type === "multiple_choice"
        ? "Selección Múltiple"
        : section.type === "true_false"
          ? "Verdadero o Falso"
          : section.type === "short_answer"
            ? "Respuesta Corta"
            : section.type === "crossword"
              ? "Crucigrama"
              : "Sopa de Letras");

    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 300, after: 100 },
        children: [
          new TextRun({
            text: sectionTitle,
            bold: true,
            font: "Calibri",
            size: 26,
            color: "4338CA",
          }),
        ],
      }),
    );

    if ("instructions" in section && section.instructions) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: section.instructions,
              font: "Calibri",
              size: 20,
              italics: true,
              color: "6B7280",
            }),
          ],
          spacing: { after: 120 },
        }),
      );
    }

    // Multiple choice
    if (section.type === "multiple_choice") {
      const mc = section as MultipleChoiceSection;
      for (const q of mc.questions) {
        const letters = ["A", "B", "C", "D", "E"];
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `${questionNumber}. ${q.question}`,
                font: "Calibri",
                size: 22,
                bold: true,
              }),
            ],
            spacing: { before: 160, after: 80 },
          }),
          ...q.options.map(
            (opt, i) =>
              new Paragraph({
                indent: { left: convertInchesToTwip(0.4) },
                children: [
                  new TextRun({ text: `${letters[i]}. ${opt}`, font: "Calibri", size: 22 }),
                ],
                spacing: { after: 60 },
              }),
          ),
        );
        questionNumber++;
      }
    }

    // True / False
    if (section.type === "true_false") {
      const tf = section as TrueFalseSection;
      for (const q of tf.questions) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `${questionNumber}. ${q.question}`,
                font: "Calibri",
                size: 22,
              }),
              new TextRun({ text: "    [ V ]  [ F ]", font: "Calibri", size: 22, color: "9CA3AF" }),
            ],
            spacing: { before: 140, after: 60 },
          }),
        );
        questionNumber++;
      }
    }

    // Short answer
    if (section.type === "short_answer") {
      const sa = section as ShortAnswerSection;
      for (const q of sa.questions) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `${questionNumber}. ${q.question}`,
                font: "Calibri",
                size: 22,
                bold: true,
              }),
            ],
            spacing: { before: 160, after: 60 },
          }),
          // Answer lines
          ...[1, 2, 3].map(
            () =>
              new Paragraph({
                border: {
                  bottom: {
                    style: BorderStyle.SINGLE,
                    size: 4,
                    color: "D1D5DB",
                    space: 1,
                  },
                },
                spacing: { before: 80, after: 80 },
              }),
          ),
        );
        questionNumber++;
      }
    }

    // Crossword: list clues
    if (section.type === "crossword" && "words" in section) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Palabras del crucigrama:", bold: true, font: "Calibri", size: 22 }),
          ],
          spacing: { before: 100, after: 80 },
        }),
      );
      for (const word of section.words) {
        children.push(
          new Paragraph({
            indent: { left: convertInchesToTwip(0.3) },
            children: [
              new TextRun({ text: `• ${word}`, font: "Calibri", size: 22 }),
            ],
            spacing: { after: 40 },
          }),
        );
      }
    }

    // Word search: list words
    if (section.type === "word_search" && "words" in section) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Palabras a encontrar:", bold: true, font: "Calibri", size: 22 }),
          ],
          spacing: { before: 100, after: 80 },
        }),
      );
      for (const word of section.words) {
        children.push(
          new Paragraph({
            indent: { left: convertInchesToTwip(0.3) },
            children: [
              new TextRun({ text: `• ${word}`, font: "Calibri", size: 22 }),
            ],
            spacing: { after: 40 },
          }),
        );
      }
    }

    children.push(emptyLine(100));
  }

  return children;
}

// ─── Answer Key Builder ───────────────────────────────────────────────────────

function buildAnswerKey(exam: ExamData): Paragraph[] {
  const children: Paragraph[] = [];
  let questionNumber = 1;

  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: "HOJA DE RESPUESTAS",
          bold: true,
          font: "Calibri",
          size: 32,
          color: "1E1B4B",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: exam.title, font: "Calibri", size: 22, color: "6B7280" }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    }),
    divider(),
  );

  for (const section of exam.sections) {
    const sectionTitle =
      section.title ??
      (section.type === "multiple_choice"
        ? "Selección Múltiple"
        : section.type === "true_false"
          ? "Verdadero o Falso"
          : section.type === "short_answer"
            ? "Respuesta Corta"
            : section.type === "crossword"
              ? "Crucigrama"
              : "Sopa de Letras");

    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: sectionTitle, bold: true, font: "Calibri", size: 24, color: "4338CA" }),
        ],
        spacing: { before: 280, after: 120 },
      }),
    );

    if (section.type === "multiple_choice") {
      const mc = section as MultipleChoiceSection;
      for (const q of mc.questions) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `${questionNumber}. `, bold: true, font: "Calibri", size: 22 }),
              new TextRun({ text: q.answer, font: "Calibri", size: 22, color: "166534" }),
            ],
            spacing: { after: 80 },
          }),
        );
        questionNumber++;
      }
    }

    if (section.type === "true_false") {
      const tf = section as TrueFalseSection;
      for (const q of tf.questions) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `${questionNumber}. `, bold: true, font: "Calibri", size: 22 }),
              new TextRun({
                text: q.answer ? "VERDADERO" : "FALSO",
                font: "Calibri",
                size: 22,
                color: q.answer ? "166534" : "991B1B",
                bold: true,
              }),
            ],
            spacing: { after: 80 },
          }),
        );
        questionNumber++;
      }
    }

    if (section.type === "short_answer") {
      const sa = section as ShortAnswerSection;
      for (const q of sa.questions) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `${questionNumber}. `, bold: true, font: "Calibri", size: 22 }),
              new TextRun({ text: q.answer, font: "Calibri", size: 22, color: "166534", italics: true }),
            ],
            spacing: { before: 80, after: 80 },
          }),
        );
        questionNumber++;
      }
    }

    // Crossword answers
    if (section.type === "crossword" && "words" in section) {
      for (const word of section.words) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `• ${word}`, font: "Calibri", size: 22, color: "166534" }),
            ],
            spacing: { after: 40 },
          }),
        );
      }
    }

    // Word search answers
    if (section.type === "word_search" && "words" in section) {
      for (const word of section.words) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `• ${word}`, font: "Calibri", size: 22, color: "166534" }),
            ],
            spacing: { after: 40 },
          }),
        );
      }
    }
  }

  return children;
}

// ─── Public Export Function ───────────────────────────────────────────────────

export async function exportToWord(exam: ExamData): Promise<void> {
  const margins = {
    top: convertInchesToTwip(1),
    bottom: convertInchesToTwip(1),
    left: convertInchesToTwip(1.25),
    right: convertInchesToTwip(1.25),
  };

  const examBody = buildExamBody(exam);
  const answerKeyBody = buildAnswerKey(exam);

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: "Calibri", size: 22 },
        },
      },
    },
    sections: [
      {
        properties: { page: { margin: margins } },
        children: [
          ...examBody,
          new Paragraph({ children: [new PageBreak()] }),
          ...answerKeyBody,
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const filename = `${exam.title.replace(/\s+/g, "_")}.docx`;
  saveAs(blob, filename);
}
