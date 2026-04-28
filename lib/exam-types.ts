// ─── Exam Type Definitions ───────────────────────────────────────────────────

export interface MultipleChoiceQuestion {
  question: string;
  options: string[];
  answer: string;
}

export interface TrueFalseQuestion {
  question: string;
  answer: boolean;
}

export interface ShortAnswerQuestion {
  question: string;
  answer: string;
}

export interface CrosswordSection {
  type: "crossword";
  title?: string;
  grid: string[][];
  words: string[];
  placements?: CrosswordPlacement[];
}

export interface WordSearchSection {
  type: "word_search";
  title?: string;
  grid: string[][];
  words: string[];
}

export interface MultipleChoiceSection {
  type: "multiple_choice";
  title?: string;
  instructions?: string;
  questions: MultipleChoiceQuestion[];
}

export interface TrueFalseSection {
  type: "true_false";
  title?: string;
  instructions?: string;
  questions: TrueFalseQuestion[];
}

export interface ShortAnswerSection {
  type: "short_answer";
  title?: string;
  instructions?: string;
  questions: ShortAnswerQuestion[];
}

export type ExamSection =
  | MultipleChoiceSection
  | TrueFalseSection
  | ShortAnswerSection
  | CrosswordSection
  | WordSearchSection;

export interface ExamData {
  title: string;
  subject?: string;
  grade?: string;
  date?: string;
  teacher?: string;
  institution?: string;
  instructions: string;
  totalPoints?: number;
  duration?: string;
  sections: ExamSection[];
}

export interface CrosswordPlacement {
  word: string;
  row: number;
  col: number;
  direction: "across" | "down";
  number: number;
}
