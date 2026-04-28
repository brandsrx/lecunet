import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  WidthType,
  TableLayoutType,
} from "docx";
import { saveAs } from "file-saver";

interface CrosswordWord {
  answer: string;
  clue: string;
}

interface CrosswordData {
  words: CrosswordWord[];
}

interface WordSearchData {
  words: string[];
  grid?: string[][];
}

interface Question {
  type: string;
  question: string;
  options?: string[];
  correctAnswer?: string;
}

interface ExamenData {
  title: string;
  description: string;
  difficulty: string;
  questions?: Question[];
  crossword?: CrosswordData;
  word_search?: WordSearchData;
}

interface CrosswordCell {
  letter: string | null;
  number: number | null;
  isBlocked: boolean;
}

interface CrosswordLayoutResult {
  answer: string;
  clue: string;
  startx: number;
  starty: number;
  orientation: string;
  position: number;
}

interface CrosswordLayout {
  table: string[][];
  result: CrosswordLayoutResult[];
  rows: number;
  cols: number;
}

function generateCrosswordMatrix(words: CrosswordWord[]) {
  if (!words || words.length === 0) {
    return { matrix: [], wordPositions: [] };
  }

  const { generateLayout } = require("crossword-layout-generator");
  const layout = generateLayout(words) as CrosswordLayout;
  const { rows, cols, result, table } = layout;

  if (rows === 0 || cols === 0) {
    return { matrix: [], wordPositions: [] };
  }

  const matrix: CrosswordCell[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      letter: null,
      number: null,
      isBlocked: true,
    }))
  );

  table.forEach((row: string[], y: number) => {
    row.forEach((cell: string, x: number) => {
      if (cell !== "-") {
        matrix[y][x] = {
          letter: cell,
          number: null,
          isBlocked: false,
        };
      }
    });
  });

  result.forEach((word: CrosswordLayoutResult) => {
    const cell = matrix[word.starty - 1][word.startx - 1];
    cell.number = word.position;
  });

  const wordPositions = result.map((word: CrosswordLayoutResult) => ({
    position: word.position,
    clue: word.clue,
    orientation: word.orientation as "across" | "down",
  }));

  return { matrix, wordPositions };
}

function generateWordSearchGrid(words: string[], size = 12): string[][] {
  const grid: string[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => "")
  );

  const directions = [
    [0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]
  ];

  for (const word of words) {
    if (!word) continue;
    const upperWord = word.toUpperCase();
    let placed = false;
    let attempts = 0;

    while (!placed && attempts < 100) {
      const dir = directions[Math.floor(Math.random() * directions.length)];
      const row = Math.floor(Math.random() * size);
      const col = Math.floor(Math.random() * size);

      let canPlace = true;
      for (let i = 0; i < upperWord.length; i++) {
        const newRow = row + dir[0] * i;
        const newCol = col + dir[1] * i;
        if (newRow < 0 || newRow >= size || newCol < 0 || newCol >= size) {
          canPlace = false;
          break;
        }
        const existing = grid[newRow][newCol];
        if (existing && existing !== upperWord[i]) {
          canPlace = false;
          break;
        }
      }

      if (canPlace) {
        for (let i = 0; i < upperWord.length; i++) {
          grid[row + dir[0] * i][col + dir[1] * i] = upperWord[i];
        }
        placed = true;
      }
      attempts++;
    }
  }

  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r][c]) {
        grid[r][c] = letters[Math.floor(Math.random() * letters.length)];
      }
    }
  }

  return grid;
}

function tr(size: number, color = "000000", bold = false, italics = false) {
  const props: any = { font: "Calibri", size, color };
  if (bold) props.bold = true;
  if (italics) props.italics = true;
  return props;
}

function createEmptyLine(height = 120): Paragraph {
  return new Paragraph({ spacing: { before: height, after: 0 } });
}

function createDivider(): Paragraph {
  return new Paragraph({
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 4, color: "E2E8F0", space: 10 },
    },
    spacing: { before: 100, after: 100 },
  });
}

function createCrosswordTable(matrix: CrosswordCell[][]): Table {
  const gridTableRows: TableRow[] = [];

  for (let y = 0; y < matrix.length; y++) {
    const cells: TableCell[] = [];
    for (let x = 0; x < matrix[y].length; x++) {
      const cell = matrix[y][x];
      const hasNumber = cell.number !== null;
      const displayText = cell.isBlocked ? "" : (hasNumber ? `${cell.number}` : cell.letter || "");

      cells.push(
        new TableCell({
          shading: cell.isBlocked ? { fill: "1E293B" } : { fill: "FFFFFF" },
          width: { size: 250, type: WidthType.DXA },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: displayText,
                  bold: true,
                  size: 14,
                  color: cell.isBlocked ? "FFFFFF" : "1E293B",
                  font: "Calibri",
                }),
              ],
            }),
          ],
        })
      );
    }
    gridTableRows.push(new TableRow({ children: cells }));
  }

  return new Table({
    rows: gridTableRows,
    width: { size: 80, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
  });
}

function createWordSearchTable(grid: string[][]): Table {
  const gridTableRows: TableRow[] = [];

  for (let y = 0; y < grid.length; y++) {
    const cells: TableCell[] = [];
    for (let x = 0; x < grid[y].length; x++) {
      cells.push(
        new TableCell({
          shading: { fill: "F8FAFC" },
          width: { size: 200, type: WidthType.DXA },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: grid[y][x],
                  bold: true,
                  size: 12,
                  color: "334155",
                  font: "Calibri",
                }),
              ],
            }),
          ],
        })
      );
    }
    gridTableRows.push(new TableRow({ children: cells }));
  }

  return new Table({
    rows: gridTableRows,
    width: { size: 60, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
  });
}

async function exportToWord(
  exam: ExamenData,
  showAnswerKey = true,
  answers?: {
    questions: { questionIndex: number; answer: string }[];
    crossword: { position: number; answer: string; clue: string }[];
    wordSearch: string[];
  }
): Promise<void> {
  const children: Paragraph[] = [];

  const difficultyColors: Record<string, string> = {
    easy: "22C55E",
    medium: "F59E0B",
    hard: "EF4444",
  };

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
      children: [new TextRun({ text: exam.title, bold: true, ...tr(36, "1E293B") })],
    })
  );

  if (exam.description) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [new TextRun({ text: exam.description, italics: true, ...tr(20, "64748B") })],
      })
    );
  }

  const diffColor = difficultyColors[exam.difficulty] || difficultyColors.medium;
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 150 },
      children: [new TextRun({ text: exam.difficulty.toUpperCase(), bold: true, ...tr(18, diffColor) })],
    })
  );

  children.push(createEmptyLine(50));

  const fieldRows = [
    ["Nombre:", "______________________", "Fecha:", "______________________"],
    ["Seccion:", "______________________", "Nota:", "______________________"],
  ];

  for (const row of fieldRows) {
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({ text: row[0], bold: true, ...tr(20, "64748B") }),
          new TextRun({ text: " " + row[1] + "  ", ...tr(20) }),
          new TextRun({ text: row[2], bold: true, ...tr(20, "64748B") }),
          new TextRun({ text: " " + row[3] + "  ", ...tr(20) }),
        ],
      })
    );
  }

  children.push(createDivider());

  if (exam.questions && exam.questions.length > 0) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 200, after: 100 },
        children: [new TextRun({ text: "Preguntas", bold: true, ...tr(24, "1E293B") })],
      })
    );

    let qNum = 1;
    const letters = ["A", "B", "C", "D", "E"];

    for (const q of exam.questions) {
      children.push(
        new Paragraph({
          spacing: { before: 120, after: 60 },
          children: [new TextRun({ text: `${qNum}. ${q.question}`, bold: true, ...tr(22, "1E293B") })],
        })
      );

      if (q.type === "multiple_choice" && q.options) {
        for (let i = 0; i < q.options.length; i++) {
          children.push(
            new Paragraph({
              indent: { left: 400 },
              spacing: { after: 40 },
              children: [new TextRun({ text: `${letters[i]}. ${q.options![i]}`, ...tr(20, "334155") })],
            })
          );
        }
      }

      if (q.type === "open") {
        for (let i = 0; i < 3; i++) {
          children.push(
            new Paragraph({
              indent: { left: 400 },
              border: {
                bottom: { style: BorderStyle.SINGLE, size: 2, color: "CBD5E1", space: 5 },
              },
              spacing: { after: 100 },
            })
          );
        }
      }

      qNum++;
    }
  }

  if (exam.crossword?.words && exam.crossword.words.length > 0) {
    children.push(new Paragraph({ children: [new TextRun({ text: "", break: 1 })] }));
    children.push(createDivider());

    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 200, after: 100 },
        children: [new TextRun({ text: "CRUCIGRAMA", bold: true, ...tr(24, "1E293B") })],
      })
    );

    const { matrix, wordPositions } = generateCrosswordMatrix(exam.crossword.words);

    if (matrix.length > 0) {
      const crosswordTable = createCrosswordTable(matrix);

      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 150 },
          children: [crosswordTable as any],
        })
      );

      const acrossClues = wordPositions.filter((w) => w.orientation === "across");
      const downClues = wordPositions.filter((w) => w.orientation === "down");

      children.push(createEmptyLine(200));

      children.push(
        new Paragraph({
          spacing: { after: 100 },
          children: [new TextRun({ text: "Pistas Horizontales", bold: true, ...tr(18, "3B82F6") })],
        })
      );

      for (const clue of acrossClues) {
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({ text: `${clue.position}. `, bold: true, ...tr(18, "3B82F6") }),
              new TextRun({ text: clue.clue, ...tr(18, "334155") }),
            ],
          })
        );
      }

      children.push(createEmptyLine(100));

      children.push(
        new Paragraph({
          spacing: { after: 100 },
          children: [new TextRun({ text: "Pistas Verticales", bold: true, ...tr(18, "3B82F6") })],
        })
      );

      for (const clue of downClues) {
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({ text: `${clue.position}. `, bold: true, ...tr(18, "3B82F6") }),
              new TextRun({ text: clue.clue, ...tr(18, "334155") }),
            ],
          })
        );
      }
    }
  }

  const wordSearchWords = exam.word_search?.words || [];
  if (wordSearchWords.length > 0) {
    children.push(new Paragraph({ children: [new TextRun({ text: "", break: 1 })] }));
    children.push(createDivider());

    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 200, after: 100 },
        children: [new TextRun({ text: "SOPA DE LETRAS", bold: true, ...tr(24, "1E293B") })],
      })
    );

    children.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: "Encuentra las palabras ocultas en la cuadricula", italics: true, ...tr(16, "64748B") })],
      })
    );

    const wordSearchGrid = exam.word_search?.grid || generateWordSearchGrid(wordSearchWords, 12);
    const wordSearchTable = createWordSearchTable(wordSearchGrid);

    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [wordSearchTable as any],
      })
    );

    children.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [new TextRun({ text: "Palabras a encontrar:", bold: true, ...tr(18, "475569") })],
      })
    );

    const wordString = wordSearchWords.join("  |  ");
    children.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: wordString, ...tr(18, "334155") })],
      })
    );
  }

  children.push(new Paragraph({ children: [new TextRun({ text: "", break: 1 })] }));
  children.push(new Paragraph({ children: [new TextRun({ text: "", break: 1 })] }));
  children.push(createDivider());

  if (showAnswerKey) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 200, after: 100 },
        children: [new TextRun({ text: "HOJA DE RESPUESTAS", bold: true, ...tr(28, "1E293B") })],
      })
    );

    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 150 },
        children: [new TextRun({ text: exam.title, italics: true, ...tr(20, "64748B") })],
      })
    );

    let ansNum = 1;
    if (answers?.questions) {
      for (const a of answers.questions) {
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({ text: `${ansNum}. `, bold: true, ...tr(20, "1E293B") }),
              new TextRun({ text: a.answer, ...tr(20, "166534") }),
            ],
          })
        );
        ansNum++;
      }
    } else if (exam.questions) {
      for (const q of exam.questions) {
        if (q.correctAnswer) {
          children.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [
                new TextRun({ text: `${ansNum}. `, bold: true, ...tr(20, "1E293B") }),
                new TextRun({ text: q.correctAnswer, ...tr(20, "166534") }),
              ],
            })
          );
        } else if (q.type === "multiple_choice" && q.options?.[0]) {
          children.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [
                new TextRun({ text: `${ansNum}. `, bold: true, ...tr(20, "1E293B") }),
                new TextRun({ text: q.options[0], ...tr(20, "166534") }),
              ],
            })
          );
        }
        ansNum++;
      }
    }

  if (exam.crossword?.words) {
    children.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({ text: `${ansNum}. `, bold: true, ...tr(20, "1E293B") }),
          new TextRun({ text: "Ver crucigrama", italics: true, ...tr(20, "166534") }),
        ],
      })
    );
    ansNum++;
  }

  if (wordSearchWords.length > 0) {
    children.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({ text: `${ansNum}. `, bold: true, ...tr(20, "1E293B") }),
          new TextRun({ text: wordSearchWords.join(", "), ...tr(20, "166534") }),
        ],
      })
    );
  }
  }

  children.push(new Paragraph({ children: [new TextRun({ text: "", break: 1 })] }));
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 300 },
      children: [new TextRun({ text: "Generado con Isoff", italics: true, ...tr(16, "94A3B8") })],
    })
  );

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1000, bottom: 1000, left: 1200, right: 1200 },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const filename = `${exam.title.replace(/\s+/g, "_") || "examen"}.docx`;
  saveAs(blob, filename);
}

export { exportToWord };