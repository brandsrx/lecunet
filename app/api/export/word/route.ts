import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const exam = await request.json();

    const wordContent = `
EXAMEN: ${exam.title || "Sin título"}
Descripcion: ${exam.description || ""}
Dificultad: ${exam.difficulty || "N/A"}

===================================

PREGUNTAS:
${exam.questions?.map((q: any, i: number) => `${i + 1}. ${q.question}${q.options ? "\n   Opciones: " + q.options.join(", ") : ""}`).join("\n\n") || "Sin preguntas"}

===================================

CRUCIGRAMA:
${exam.crossword?.words?.map((w: any, i: number) => `${i + 1}. ${w.clue} (${w.answer})`).join("\n") || "Sin crucigrama"}
    `.trim();

    const blob = new Blob([wordContent], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });

    return new NextResponse(blob, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${exam.title || "examen"}.docx"`,
      },
    });
  } catch (error) {
    console.error("Word export error:", error);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}