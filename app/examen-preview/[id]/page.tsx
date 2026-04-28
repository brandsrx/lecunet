"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  FileText,
  Download,
  ArrowLeft,
  Grid3X3,
  Loader2,
  AlertCircle,
  Edit3,
  Trash2,
  Plus,
  Eye,
  EyeOff,
  FileCheck,
  X,
  Save,
} from "lucide-react";
import Link from "next/link";
import { useExamenStore, useAnswerStore } from "@/app/store";
import { generateLayout } from "crossword-layout-generator";
import { examAnswers } from "@/lib/data/exam-answers";

interface CrosswordWord {
  answer: string;
  clue: string;
}

interface CrosswordData {
  words: CrosswordWord[];
}

interface Question {
  type: string;
  question: string;
  options?: string[];
  correctAnswer?: string;
}

interface WordSearchData {
  words: string[];
  grid?: string[][];
}

interface ExamenData {
  title: string;
  description: string;
  difficulty: string;
  questions: Question[];
  crossword?: CrosswordData;
  word_search?: WordSearchData;
}

interface CrosswordCell {
  letter: string | null;
  number: number | null;
  isBlocked: boolean;
}

function generateCrosswordMatrix(words: CrosswordWord[]) {
  if (!words || words.length === 0) {
    return { matrix: [], wordPositions: [] };
  }

  const { generateLayout } = require("crossword-layout-generator");
  const layout = generateLayout(words) as any;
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

  result.forEach((word: any) => {
    const cell = matrix[word.starty - 1][word.startx - 1];
    cell.number = word.position;
  });

  const wordPositions = result.map((word: any) => ({
    position: word.position,
    clue: word.clue,
    orientation: word.orientation as "across" | "down",
  }));

  return { matrix, wordPositions };
}

interface WordPlacement {
  word: string;
  row: number;
  col: number;
  direction: { dx: number; dy: number };
}

function generateWordSearchGrid(words: string[], size = 12): { grid: string[][]; placements: WordPlacement[] } {
  const grid: string[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => "")
  );

  const directions = [
    [0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]
  ];

  const placements: WordPlacement[] = [];

  for (const word of words) {
    if (!word) continue;
    const upperWord = word.toUpperCase();
    let placed = false;
    let attempts = 0;
    let placedAt = { row: 0, col: 0, dir: { dx: 0, dy: 0 } };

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
        placedAt = { row, col, dir: { dx: dir[0], dy: dir[1] } };
        placed = true;
      }
      attempts++;
    }

    if (placed) {
      placements.push({
        word: upperWord,
        row: placedAt.row,
        col: placedAt.col,
        direction: placedAt.dir,
      });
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

  return { grid, placements };
}

function QuestionEditorCard({
  question,
  index,
  onSave,
  onDelete,
}: {
  question: Question;
  index: number;
  onSave: (q: Question) => void;
  onDelete: () => void;
}) {
  const [editQuestion, setEditQuestion] = useState(question.question);
  const [editType, setEditType] = useState(question.type);
  const [editOptions, setEditOptions] = useState<string[]>(question.options || []);

  const handleSave = () => {
    const updated: Question = {
      ...question,
      question: editQuestion,
      type: editType,
      options: editType === "multiple_choice" ? editOptions : undefined,
      correctAnswer: editType === "multiple_choice" ? editOptions[0] : undefined,
    };
    onSave(updated);
  };

  const addOption = () => {
    if (editOptions.length < 5) {
      setEditOptions([...editOptions, ""]);
    }
  };

  const updateOption = (idx: number, value: string) => {
    const newOptions = [...editOptions];
    newOptions[idx] = value;
    setEditOptions(newOptions);
  };

  const removeOption = (idx: number) => {
    setEditOptions(editOptions.filter((_, i) => i !== idx));
  };

  return (
    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
      <div className="flex items-start gap-3">
        <span className="shrink-0 w-6 h-6 flex items-center justify-center bg-blue-100 dark:bg-blue-900 rounded text-xs font-bold text-blue-600">
          {index + 1}
        </span>
        
        <div className="flex-1 space-y-3">
          <textarea
            value={editQuestion}
            onChange={(e) => setEditQuestion(e.target.value)}
            className="w-full p-2 text-sm border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            rows={2}
          />
          
          <select
            value={editType}
            onChange={(e) => {
              setEditType(e.target.value);
              if (e.target.value === "multiple_choice" && editOptions.length === 0) {
                setEditOptions(["", "", "", ""]);
              }
            }}
            className="p-2 text-sm border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-900"
          >
            <option value="multiple_choice">Selección Múltiple</option>
            <option value="open">Respuesta Abierta</option>
          </select>

          {editType === "multiple_choice" && (
            <div className="space-y-2">
              {editOptions.map((opt, optIdx) => (
                <div key={optIdx} className="flex items-center gap-2">
                  <div className="w-4 h-4 border border-slate-300 dark:border-slate-600 rounded-full" />
                  <input
                    value={opt}
                    onChange={(e) => updateOption(optIdx, e.target.value)}
                    placeholder={`Opción ${String.fromCharCode(65 + optIdx)}`}
                    className="flex-1 p-2 text-sm border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-900"
                  />
                  {editOptions.length > 2 && (
                    <button
                      onClick={() => removeOption(optIdx)}
                      className="p-1 text-red-500 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              {editOptions.length < 5 && (
                <button
                  onClick={addOption}
                  className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Agregar opción
                </button>
              )}
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              onClick={handleSave}
              className="flex items-center gap-1 px-3 py-1.5 text-sm bg-green-600 text-white rounded hover:bg-green-700"
            >
              <Save className="w-4 h-4" />
              Guardar
            </button>
            <button
              onClick={onDelete}
              className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
            >
              <Trash2 className="w-4 h-4" />
              Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AnswerPanel({
  answers,
  examTitle,
  wordSearchGrid,
  wordPlacements,
}: {
  answers: { 
    questions: { questionIndex: number; answer: string }[];
    crossword: { position: number; answer: string; clue: string }[];
    wordSearch: string[];
  };
  examTitle: string;
  wordSearchGrid: string[][];
  wordPlacements: WordPlacement[];
}) {
  const answersList = answers?.questions || [];
  const crosswordAnswers = answers?.crossword || [];
  const wordSearchAnswers = answers?.wordSearch || [];
  
  return (
    <div className="fixed right-0 top-14 bottom-0 w-[300px] sm:w-[350px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 overflow-y-auto z-40">
      <div className="p-4 sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
        <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileCheck className="w-5 h-5 text-green-600" />
          Hoja de Respuestas
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{examTitle}</p>
      </div>
      
      <div className="p-4 space-y-4">
        {/* Preguntas */}
        {answersList.length > 0 && (
          <div>
            <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Preguntas</h4>
            {answersList.map((ans, idx) => (
              <div key={idx} className="flex gap-2 text-sm mb-1">
                <span className="shrink-0 font-bold text-green-600 dark:text-green-400">{idx + 1}.</span>
                <span className="text-slate-700 dark:text-slate-300">{ans.answer}</span>
              </div>
            ))}
          </div>
        )}

        {/* Crucigrama */}
        {crosswordAnswers.length > 0 && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
            <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Crucigrama</h4>
            {crosswordAnswers.map((ans, idx) => (
              <div key={idx} className="flex gap-2 text-sm mb-1">
                <span className="shrink-0 font-bold text-blue-600 dark:text-blue-400">{ans.position}.</span>
                <span className="text-slate-700 dark:text-slate-300">{ans.answer}</span>
              </div>
            ))}
          </div>
        )}

        {/* Sopa de Letras con Grid */}
        {wordSearchAnswers.length > 0 && wordSearchGrid && wordSearchGrid.length > 0 && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
            <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Sopa de Letras</h4>
            
            {/* Grid con palabras marcadas en diferentes colores */}
            <div className="flex justify-center">
              <div
                className="inline-grid gap-px bg-slate-300 dark:bg-slate-600 rounded overflow-hidden"
                style={{
                  gridTemplateColumns: `repeat(${wordSearchGrid[0]?.length || 0}, 1rem)`,
                }}
              >
                {wordSearchGrid.map((row, y) =>
                  row.map((cell, x) => {
                    // Find which word this letter belongs to using placements
                    let colorIdx = -1;
                    
                    for (let w = 0; w < wordPlacements.length; w++) {
                      const placement = wordPlacements[w];
                      // Check if this cell is part of this word's position
                      for (let i = 0; i < placement.word.length; i++) {
                        const cellRow = placement.row + placement.direction.dx * i;
                        const cellCol = placement.col + placement.direction.dy * i;
                        if (cellRow === y && cellCol === x) {
                          colorIdx = w;
                          break;
                        }
                      }
                      if (colorIdx >= 0) break;
                    }
                    
                    const colors = [
                      "bg-red-300 dark:bg-red-800 text-red-700 dark:text-red-200",
                      "bg-blue-300 dark:bg-blue-800 text-blue-700 dark:text-blue-200", 
                      "bg-green-300 dark:bg-green-800 text-green-700 dark:text-green-200",
                      "bg-yellow-300 dark:bg-yellow-800 text-yellow-700 dark:text-yellow-200",
                      "bg-purple-300 dark:bg-purple-800 text-purple-700 dark:text-purple-200",
                      "bg-pink-300 dark:bg-pink-800 text-pink-700 dark:text-pink-200",
                      "bg-orange-300 dark:bg-orange-800 text-orange-700 dark:text-orange-200",
                      "bg-teal-300 dark:bg-teal-800 text-teal-700 dark:text-teal-200",
                    ];
                    return (
                      <div
                        key={`${x}-${y}`}
                        className={`w-4 h-4 flex items-center justify-center text-[0.5rem] font-bold ${
                          colorIdx >= 0 
                            ? colors[colorIdx % colors.length] 
                            : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        {cell}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
            
            {/* Lista de palabras con colores */}
            <div className="mt-2 flex flex-wrap gap-1 justify-center">
              {wordSearchAnswers.map((word, idx) => {
                const colors = [
                  "bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300",
                  "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300", 
                  "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300",
                  "bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300",
                  "bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300",
                  "bg-pink-100 dark:bg-pink-900 text-pink-700 dark:text-pink-300",
                  "bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300",
                  "bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300",
                ];
                return (
                  <span 
                    key={idx} 
                    className={`px-1.5 py-0.5 text-[0.6rem] rounded font-bold ${colors[idx % colors.length]}`}
                  >
                    {word}
                  </span>
                );
              })}
            </div>
          </div>
        )}
        
        {answersList.length === 0 && crosswordAnswers.length === 0 && wordSearchAnswers.length === 0 && (
          <p className="text-sm text-slate-400">Sin respuestas disponibles</p>
        )}
      </div>
    </div>
  );
}

async function handleExportPDF(examen: ExamenData, showAnswerKey = true, _pagesPerSheet = 1) {
  try {
    const pdf = (await import("@react-pdf/renderer")).pdf;
    const { ExamPDFDocument } = await import("@/lib/export/pdf-document");
    
    const answers = examAnswers;
    const pdfNode = <ExamPDFDocument exam={examen} showAnswerKey={showAnswerKey} answers={answers} />;
    const pdfApi = pdf(pdfNode);
    const pdfBlob = await pdfApi.toBlob();
    
    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${examen.title || "examen"}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("PDF export error:", error);
  }
}

async function handleExportWord(examen: ExamenData, showAnswerKey = true, _pagesPerSheet = 1) {
  try {
    const { exportToWord } = await import("@/lib/export/word-export");
    const answers = examAnswers;
    await exportToWord(examen, showAnswerKey, answers);
  } catch (error) {
    console.error("Word export error:", error);
  }
}

function CrosswordGrid({
  matrix,
  wordPositions,
}: {
  matrix: CrosswordCell[][];
  wordPositions: { position: number; clue: string; orientation: "across" | "down" }[];
}) {
  if (matrix.length === 0) {
    return (
      <div className="aspect-square bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
        <p className="text-sm text-slate-400">No hay crucigrama disponible</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center">
        <div
          className="inline-grid gap-px bg-slate-300 dark:bg-slate-600 p-1 rounded"
          style={{
            gridTemplateColumns: `repeat(${matrix[0]?.length || 0}, 2rem)`,
          }}
        >
          {matrix.map((row, y) =>
            row.map((cell, x) =>
              cell.isBlocked ? (
                <div
                  key={`${x}-${y}`}
                  className="w-8 h-8 bg-slate-900 dark:bg-slate-700"
                />
              ) : (
                <div
                  key={`${x}-${y}`}
                  className="w-8 h-8 bg-white dark:bg-slate-900 relative flex items-center justify-center"
                >
                  {cell.number && (
                    <span className="absolute top-0.5 left-0.5 text-[0.5rem] font-bold text-blue-600 dark:text-blue-400">
                      {cell.number}
                    </span>
                  )}
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {cell.letter}
                  </span>
                </div>
              )
            )
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
          <h4 className="font-semibold text-slate-700 dark:text-slate-300 mb-2">Horizontal</h4>
          <ul className="space-y-1">
            {wordPositions
              .filter((w) => w.orientation === "across")
              .map((word) => (
                <li key={word.position} className="flex gap-2">
                  <span className="font-bold text-blue-600 dark:text-blue-400">{word.position}.</span>
                  <span className="text-slate-600 dark:text-slate-400">{word.clue}</span>
                </li>
              ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-slate-700 dark:text-slate-300 mb-2">Vertical</h4>
          <ul className="space-y-1">
            {wordPositions
              .filter((w) => w.orientation === "down")
              .map((word) => (
                <li key={word.position} className="flex gap-2">
                  <span className="font-bold text-blue-600 dark:text-blue-400">{word.position}.</span>
                  <span className="text-slate-600 dark:text-slate-400">{word.clue}</span>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function WordSearchGridComponent({
  grid,
  words,
}: {
  grid: string[][];
  words: string[];
}) {
  if (!grid || grid.length === 0) {
    return (
      <div className="aspect-square bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
        <p className="text-sm text-slate-400">No hay sopa de letras disponible</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center">
        <div
          className="inline-grid gap-px bg-slate-300 dark:bg-slate-600 p-1 rounded"
          style={{
            gridTemplateColumns: `repeat(${grid[0]?.length || 0}, 1.5rem)`,
          }}
        >
          {grid.map((row, y) =>
            row.map((cell, x) => (
              <div
                key={`${x}-${y}`}
                className="w-6 h-6 bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                {cell}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 justify-center">
        {words.map((word, idx) => (
          <span
            key={idx}
            className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 rounded border border-slate-200 dark:border-slate-700"
          >
            {word.toUpperCase()}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ExamPreviewPage() {
  const { examenActual, isEditMode, toggleEditMode } = useExamenStore();
  const { showAnswerKey, toggleAnswerKey, pagesPerSheet, setPagesPerSheet } = useAnswerStore();
  const [isExporting, setIsExporting] = useState(false);

  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const crosswordKey = examenActual?.crossword?.words
    ? examenActual.crossword.words.map((w: CrosswordWord) => w.answer).join("|")
    : "";

  const { matrix, wordPositions } = useMemo(() => {
    if (!examenActual?.crossword?.words) {
      return { matrix: [], wordPositions: [] };
    }
    return generateCrosswordMatrix(examenActual.crossword.words);
  }, [crosswordKey]);

  const { grid: wordSearchGrid, placements: wordPlacements } = useMemo(() => {
    const words = examenActual?.word_search?.words || [];
    if (words.length === 0) return { grid: [], placements: [] };
    
    const existingPlacements = examenActual?.word_search?.placements;
    const existingGrid = examenActual?.word_search?.grid;
    
    if (existingGrid && existingPlacements && existingPlacements.length > 0) {
      return { grid: existingGrid, placements: existingPlacements };
    }
    
    return generateWordSearchGrid(words, 12);
  }, [examenActual?.word_search?.words]);

  useEffect(() => {
    const words = examenActual?.word_search?.words || [];
    if (words.length === 0) return;
    
    const existingPlacements = examenActual?.word_search?.placements;
    if (existingPlacements && existingPlacements.length > 0) return;
    
    const result = generateWordSearchGrid(words, 12);
    useExamenStore.getState().setWordSearchPlacements(result.placements);
  }, [examenActual?.word_search?.words]);

  const estimatedPageCount = useMemo(() => {
    if (!examenActual) return 1;
    let pages = 1;
    if (examenActual.questions?.length) {
      pages += Math.ceil(examenActual.questions.length / 5);
    }
    if (examenActual.crossword?.words?.length) {
      pages += 1;
    }
    if (examenActual.word_search?.words?.length) {
      pages += 1;
    }
    if (showAnswerKey) pages += 1;
    return pages;
  }, [examenActual, showAnswerKey]);

  const totalSheets = Math.ceil(estimatedPageCount / pagesPerSheet);

  const onExportPDF = async () => {
    if (!examenActual || isExporting) return;
    setIsExporting(true);
    await handleExportPDF(examenActual, showAnswerKey, pagesPerSheet);
    setIsExporting(false);
  };

  const onExportWord = async () => {
    if (!examenActual || isExporting) return;
    setIsExporting(true);
    await handleExportWord(examenActual, showAnswerKey, pagesPerSheet);
    setIsExporting(false);
  };

  const handleAddQuestion = () => {
    const { updateQuestion, examenActual } = useExamenStore.getState();
    if (!examenActual) return;
    const newQuestion: Question = {
      type: "open",
      question: "Nueva pregunta",
      correctAnswer: "",
    };
    updateQuestion(examenActual.questions.length, newQuestion);
  };

  if (!isMounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#0a0a0a]">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!examenActual) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-[#0a0a0a] space-y-4">
        <AlertCircle className="w-10 h-10 text-amber-500" />
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
          Examen no encontrado
        </h2>
        <Link
          href="/generar"
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al generador
        </Link>
      </div>
    );
  }

  const difficultyColors: Record<string, string> = {
    easy: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    hard: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#0a0a0a] pb-16">
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/generar" className="flex items-center text-sm font-medium text-slate-500 hover:text-slate-900">
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Volver
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleAnswerKey}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm border rounded-lg ${
                showAnswerKey ? "border-blue-300 bg-blue-50 text-blue-600" : "border-slate-200"
              }`}
            >
              {showAnswerKey ? <FileCheck className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              Resp.
            </button>
            
            <select
              value={pagesPerSheet}
              onChange={(e) => setPagesPerSheet(Number(e.target.value) as 1 | 2)}
              className="px-2 py-1.5 text-sm border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-[#111]"
            >
              <option value={1}>1 hoja</option>
              <option value={2}>2 hojas</option>
            </select>
            
            <span className="text-xs text-slate-500 px-2">{totalSheets} hoja{totalSheets !== 1 ? "s" : ""}</span>

            <button
              onClick={toggleEditMode}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm border rounded-lg ${
                isEditMode ? "border-amber-300 bg-amber-50 text-amber-600" : "border-slate-200"
              }`}
            >
              {isEditMode ? <Eye className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
              {isEditMode ? "Ver" : "Editar"}
            </button>

            <button onClick={onExportWord} disabled={isExporting} className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-slate-200 rounded-lg disabled:opacity-50">
              <FileText className="w-4 h-4" />
              Word
            </button>
            <button onClick={onExportPDF} disabled={isExporting} className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg disabled:opacity-50">
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              PDF
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto mt-8 px-4">
        <div className="bg-white dark:bg-[#0f0f0f] border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
          <header className="p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50">
            <div className="flex justify-between items-start mb-6">
              <div className="flex-1 pr-4">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight mb-2 font-serif">
                  {examenActual.title}
                </h1>
                <p className="text-sm text-slate-500">{examenActual.description}</p>
              </div>
              <span className={`shrink-0 px-2.5 py-1 text-xs font-semibold rounded-full ${difficultyColors[examenActual.difficulty] || difficultyColors.medium}`}>
                {examenActual.difficulty}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm text-slate-600 font-serif">
              <div className="flex justify-between"><span>Nombre:</span><span className="border-b border-dashed border-slate-300 flex-1 ml-2" /></div>
              <div className="flex justify-between"><span>Fecha:</span><span className="border-b border-dashed border-slate-300 flex-1 ml-2" /></div>
              <div className="flex justify-between"><span>Sección:</span><span className="border-b border-dashed border-slate-300 flex-1 ml-2" /></div>
              <div className="flex justify-between"><span>Nota:</span><span className="border-b border-dashed border-slate-300 flex-1 ml-2" /></div>
            </div>
          </header>

          <div className="p-8 space-y-10">
            {examenActual.questions?.length > 0 && (
              <section className="space-y-8">
                {examenActual.questions.map((q: Question, idx: number) => (
                  <div key={idx} className="space-y-3">
                    {isEditMode ? (
                      <QuestionEditorCard
                        question={q}
                        index={idx}
                        onSave={(updated) => {
                          useExamenStore.getState().updateQuestion(idx, updated);
                        }}
                        onDelete={() => {
                          useExamenStore.getState().deleteQuestion(idx);
                        }}
                      />
                    ) : (
                      <>
                        <div className="flex gap-3">
                          <span className="shrink-0 w-6 h-6 flex items-center justify-center bg-slate-100 dark:bg-[#1a1a1a] rounded text-xs font-bold text-slate-500">
                            {idx + 1}
                          </span>
                          <p className="text-base font-medium text-slate-900 dark:text-slate-100">{q.question}</p>
                        </div>
                        {q.type === "multiple_choice" && q.options && (
                          <div className="ml-9 grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {q.options.map((opt: string, optIdx: number) => (
                              <div key={optIdx} className="flex items-center gap-2 p-2.5 border border-slate-200 dark:border-slate-700 rounded text-sm">
                                <div className="w-4 h-4 border border-slate-300 dark:border-slate-600 rounded-full" />
                                {opt}
                              </div>
                            ))}
                          </div>
                        )}
                        {q.type === "open" && <div className="ml-9"><div className="w-full h-24 border-b border-dashed border-slate-300" /></div>}
                      </>
                    )}
                  </div>
                ))}
              </section>
            )}

            {isEditMode && (
              <button
                onClick={handleAddQuestion}
                className="flex items-center gap-2 w-full py-3 border-2 border-dashed border-slate-200 rounded-lg text-slate-500 hover:border-blue-400 justify-center"
              >
                <Plus className="w-5 h-5" />
                Agregar pregunta
              </button>
            )}

            {examenActual.crossword && examenActual.crossword.words && examenActual.crossword.words.length > 0 && (
              <section className="pt-8 border-t border-slate-100">
                <div className="flex items-center gap-2 mb-6">
                  <Grid3X3 className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-semibold text-slate-900">Crucigrama</h2>
                </div>
                <CrosswordGrid matrix={matrix} wordPositions={wordPositions} />
              </section>
            )}

            {examenActual.word_search && examenActual.word_search.words && examenActual.word_search.words.length > 0 && (
              <section className="pt-8 border-t border-slate-100">
                <div className="flex items-center gap-2 mb-6">
                  <FileText className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-lg font-semibold text-slate-900">Sopa de Letras</h2>
                </div>
                <WordSearchGridComponent grid={wordSearchGrid} words={examenActual.word_search?.words || []} />
              </section>
            )}
          </div>

          <footer className="px-8 py-6 bg-slate-50 dark:bg-[#0c0c0c]/50 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">
              Generado con <span className="font-semibold">Isoff</span>
            </p>
          </footer>
        </div>
      </main>

      {showAnswerKey && <AnswerPanel answers={examAnswers} examTitle={examenActual.title} wordSearchGrid={wordSearchGrid} wordPlacements={wordPlacements} />}
    </div>
  );
}