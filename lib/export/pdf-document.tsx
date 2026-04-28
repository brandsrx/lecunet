"use client";

import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import { pdfStyles, themeColors } from "./pdf-styles";

const styles = StyleSheet.create(pdfStyles as any);

Font.register({
  family: "Helvetica",
  fonts: [
    { src: "https://fonts.gstatic.com/s/roboto/v27/KFomCnLSUbNTt0tUkPJOaQ.ttf" },
    {
      src: "https://fonts.gstatic.com/s/roboto/v27/KFOlCnqEu92Fr1MmWUltvA.ttf",
      fontWeight: 700,
    },
  ],
});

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

  const placedWords: { word: string; row: number; col: number; dir: number[] }[] = [];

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
        placedWords.push({ word: upperWord, row, col, dir });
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

interface ExamHeaderProps {
  exam: ExamenData;
}

const ExamHeader: React.FC<ExamHeaderProps> = ({ exam }) => {
  const difficultyStyle = exam.difficulty === "easy"
    ? styles.difficultyEasy
    : exam.difficulty === "hard"
      ? styles.difficultyHard
      : styles.difficultyMedium;

  return (
    <View style={styles.header}>
      <Text style={styles.title}>{exam.title}</Text>
      {exam.description && <Text style={styles.description}>{exam.description}</Text>}
      <View style={difficultyStyle}>
        <Text>{exam.difficulty}</Text>
      </View>
      <View style={styles.studentFields}>
        <View style={{ flex: 1, minWidth: 120 }}>
          <Text style={styles.fieldLabel}>Nombre:</Text>
          <View style={styles.fieldLine} />
        </View>
        <View style={{ flex: 1, minWidth: 120 }}>
          <Text style={styles.fieldLabel}>Fecha:</Text>
          <View style={styles.fieldLine} />
        </View>
        <View style={{ flex: 1, minWidth: 80 }}>
          <Text style={styles.fieldLabel}>Seccion:</Text>
          <View style={styles.fieldLine} />
        </View>
        <View style={{ flex: 1, minWidth: 80 }}>
          <Text style={styles.fieldLabel}>Nota:</Text>
          <View style={styles.fieldLine} />
        </View>
      </View>
    </View>
  );
};

interface ExamQuestionProps {
  question: Question;
  index: number;
}

const ExamQuestion: React.FC<ExamQuestionProps> = ({ question, index }) => {
  const letters = ["A", "B", "C", "D", "E"];

  return (
    <View style={styles.questionContainer}>
      <View style={{ flexDirection: "row" }}>
        <Text style={styles.questionNumber}>{index + 1}.</Text>
        <Text style={styles.questionText}>{question.question}</Text>
      </View>
      {question.type === "multiple_choice" && question.options && (
        <View>
          {question.options.map((option, optIdx) => (
            <View key={optIdx} style={styles.optionContainer}>
              <View style={styles.optionCircle} />
              <Text style={styles.optionText}>
                {letters[optIdx]}. {option}
              </Text>
            </View>
          ))}
        </View>
      )}
      {question.type === "open" && <View style={styles.answerLine} />}
    </View>
  );
};

interface CrosswordGridProps {
  matrix: CrosswordCell[][];
  wordPositions: { position: number; clue: string; orientation: "across" | "down" }[];
}

const CrosswordGrid: React.FC<CrosswordGridProps> = ({ matrix, wordPositions }) => {
  if (matrix.length === 0) return null;

  const rows = matrix.length;
  const cols = matrix[0]?.length || 0;
  const acrossClues = wordPositions.filter((w) => w.orientation === "across");
  const downClues = wordPositions.filter((w) => w.orientation === "down");

  const isLastRow = (rowIndex: number) => rowIndex === rows - 1;
  const isLastCol = (colIndex: number) => colIndex === cols - 1;

  return (
    <View style={styles.puzzleContainer}>
      <Text style={styles.puzzleTitle}>CRUCIGRAMA</Text>
      
      <View style={styles.gridContainer}>
        {matrix.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.gridRow}>
            {row.map((cell, colIndex) => (
              <View
                key={`${colIndex}-${rowIndex}`}
                style={[
                  styles.gridCell,
                  isLastRow(rowIndex) && styles.gridCellNoBorder,
                  isLastCol(colIndex) && styles.gridCellNoBorder,
                  cell.isBlocked && styles.gridCellBlocked,
                ]}
              >
                {!cell.isBlocked && cell.number && (
                  <Text style={styles.gridCellNumber}>{cell.number}</Text>
                )}
                {!cell.isBlocked && (
                  <Text style={styles.gridCellLetter}>{cell.letter}</Text>
                )}
              </View>
            ))}
          </View>
        ))}
      </View>

      <View style={styles.cluesContainer}>
        <View style={styles.cluesColumn}>
          <Text style={styles.cluesTitle}>HORIZONTAL</Text>
          {acrossClues.map((clue) => (
            <View key={clue.position} style={styles.clueItem}>
              <Text style={styles.clueNumber}>{clue.position}.</Text>
              <Text>{clue.clue}</Text>
            </View>
          ))}
        </View>
        <View style={styles.cluesColumn}>
          <Text style={styles.cluesTitle}>VERTICAL</Text>
          {downClues.map((clue) => (
            <View key={clue.position} style={styles.clueItem}>
              <Text style={styles.clueNumber}>{clue.position}.</Text>
              <Text>{clue.clue}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

interface WordSearchGridProps {
  grid: string[][];
  words: string[];
}

const WordSearchGrid: React.FC<WordSearchGridProps> = ({ grid, words }) => {
  if (!grid || grid.length === 0) return null;

  const rows = grid.length;
  const cols = grid[0]?.length || 0;
  const isLastRow = (rowIndex: number) => rowIndex === rows - 1;
  const isLastCol = (colIndex: number) => colIndex === cols - 1;

  return (
    <View style={styles.puzzleContainer}>
      <Text style={styles.puzzleTitle}>SOPA DE LETRAS</Text>
      <Text style={styles.instructionText}>Encuentra las palabras ocultas en la cuadricula</Text>

      <View style={[styles.gridContainer, { alignSelf: "center", borderWidth: 0.5, borderColor: "#64748b" }]}>
        {grid.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.gridRow}>
            {row.map((cell, colIndex) => (
              <View
                key={`${colIndex}-${rowIndex}`}
                style={[
                  styles.wordSearchCell,
                  isLastRow(rowIndex) && { borderBottomWidth: 0 },
                  isLastCol(colIndex) && { borderRightWidth: 0 },
                ]}
              >
                <Text style={styles.wordSearchCellLetter}>{cell}</Text>
              </View>
            ))}
          </View>
        ))}
      </View>

      <View style={styles.wordListContainer}>
        <Text style={styles.wordListTitle}>Palabras a encontrar ({words.length})</Text>
        <View style={styles.wordList}>
          {words.map((word, idx) => (
            <Text key={idx} style={styles.wordItem}>
              {word.toUpperCase()}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
};

interface AnswerKeyProps {
  exam: ExamenData;
  answers?: {
    questions: { questionIndex: number; answer: string }[];
    crossword: { position: number; answer: string; clue: string }[];
    wordSearch: string[];
  };
}

const AnswerKeyPage: React.FC<AnswerKeyProps> = ({ exam, answers }) => {
  const answersList: { num: number; answer: string }[] = [];
  let idx = 1;

  if (answers?.questions) {
    answers.questions.forEach((a) => {
      answersList.push({ num: idx, answer: a.answer });
      idx++;
    });
  } else {
    exam.questions?.forEach((q) => {
      if (q.correctAnswer) {
        answersList.push({ num: idx, answer: q.correctAnswer });
      } else if (q.type === "multiple_choice" && q.options?.[0]) {
        answersList.push({ num: idx, answer: q.options[0] });
      }
      if (q.type) idx++;
    });
  }

  const crosswordAnswers = answers?.crossword || exam.crossword?.words?.map((w, i) => ({
    position: i + 1,
    answer: w.answer,
    clue: w.clue,
  })) || [];

  const wordSearchAnswers = answers?.wordSearch || exam.word_search?.words || [];

  if (crosswordAnswers.length > 0) {
    answersList.push({ num: idx, answer: "Ver crucigrama" });
    idx++;
  }

  if (wordSearchAnswers.length > 0) {
    answersList.push({ num: idx, answer: wordSearchAnswers.join(", ") });
  }

  return (
    <Page size="LETTER" style={styles.answerKeyPage}>
      <Text style={styles.answerKeyTitle}>HOJA DE RESPUESTAS</Text>
      <Text style={{ fontSize: 12, marginBottom: 20, textAlign: "center" }}>
        {exam.title}
      </Text>
      {answersList.map((a) => (
        <View key={a.num} style={styles.answerKeyItem}>
          <Text style={styles.answerKeyNumber}>{a.num}.</Text>
          <Text style={styles.answerKeyText}>{a.answer}</Text>
        </View>
      ))}
      <Text
        style={styles.pageNumber}
        render={({ pageNumber }: { pageNumber: number }) => `${pageNumber}`}
        fixed
      />
    </Page>
  );
};

interface ExamPDFDocumentProps {
  exam: ExamenData;
  showAnswerKey?: boolean;
  answers?: {
    questions: { questionIndex: number; answer: string }[];
    crossword: { position: number; answer: string; clue: string }[];
    wordSearch: string[];
  };
}

export const ExamPDFDocument: React.FC<ExamPDFDocumentProps> = ({ exam, showAnswerKey = true, answers }) => {
  const { matrix, wordPositions } = generateCrosswordMatrix(exam.crossword?.words || []);
  
  const wordSearchWords = exam.word_search?.words || [];
  const wordSearchGrid = exam.word_search?.grid || 
    (wordSearchWords.length > 0 ? generateWordSearchGrid(wordSearchWords, 12) : []);

  const hasQuestions = exam.questions && exam.questions.length > 0;
  const hasCrossword = exam.crossword?.words && exam.crossword.words.length > 0;
  const hasWordSearch = wordSearchWords.length > 0;

  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        <ExamHeader exam={exam} />

        {hasQuestions && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preguntas</Text>
            {exam.questions!.map((q, idx) => (
              <ExamQuestion key={idx} question={q} index={idx} />
            ))}
          </View>
        )}

        {hasCrossword && (
          <View style={styles.section}>
            <CrosswordGrid matrix={matrix} wordPositions={wordPositions} />
          </View>
        )}

        {hasWordSearch && (
          <View style={styles.section}>
            <WordSearchGrid grid={wordSearchGrid} words={wordSearchWords} />
          </View>
        )}

        <Text
          style={styles.pageNumber}
          render={({ pageNumber, totalPages }: { pageNumber: number; totalPages: number }) =>
            `${pageNumber} / ${totalPages}`
          }
          fixed
        />
        <Text style={styles.footer}>Generado con Isoff</Text>
      </Page>

      {showAnswerKey && hasQuestions && (
        <AnswerKeyPage exam={exam} answers={answers} />
      )}
    </Document>
  );
};

export type { ExamenData, Question, CrosswordWord, CrosswordData, WordSearchData };