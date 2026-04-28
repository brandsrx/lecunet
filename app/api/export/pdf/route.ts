import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const exam = await request.json();

    const pdfContent = `
% Examen: ${exam.title || "Sin título"}
% Descripción: ${exam.description || ""}
% Dificultad: ${exam.difficulty || "N/A"}

---
PREGUNTAS:
${exam.questions?.map((q: any, i: number) => `${i + 1}. ${q.question}`).join("\n\n") || "Sin preguntas"}

---
CRUCIGRAMA:
${exam.crossword?.words?.map((w: any, i: number) => `${i + 1}. ${w.clue} (${w.answer})`).join("\n") || "Sin crucigrama"}
    `.trim();

    const blob = new Blob([pdfContent], { type: "application/pdf" });

    return new NextResponse(blob, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${exam.title || "examen"}.pdf"`,
      },
    });
  } catch (error) {
    console.error("PDF export error:", error);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}