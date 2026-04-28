import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Question {
  type: string;
  question: string;
  options?: string[];
  correctAnswer?: string;
}

interface CrosswordWord {
  answer: string;
  clue: string;
}

interface WordPlacement {
  word: string;
  row: number;
  col: number;
  direction: { dx: number; dy: number };
}

interface WordSearchData {
  words: string[];
  grid?: string[][];
  placements?: WordPlacement[];
}

interface ExamenData {
  title: string;
  description: string;
  difficulty: string;
  questions: Question[];
  crossword?: { words: CrosswordWord[] };
  word_search?: WordSearchData;
}

interface ExamenStore {
  examenActual: ExamenData | null;
  isEditMode: boolean;
  setExamen: (examen: ExamenData) => void;
  clearExamen: () => void;
  setEditMode: (mode: boolean) => void;
  toggleEditMode: () => void;
  updateQuestion: (index: number, question: Question) => void;
  deleteQuestion: (index: number) => void;
  setWordSearchPlacements: (placements: WordPlacement[]) => void;
}

export const useExamenStore = create<ExamenStore>()(
  persist(
    (set) => ({
      examenActual: null,
      isEditMode: false,
      setExamen: (examen) => set({ examenActual: examen }),
      clearExamen: () => set({ examenActual: null }),
      setEditMode: (mode) => set({ isEditMode: mode }),
      toggleEditMode: () => set((state) => ({ isEditMode: !state.isEditMode })),
      updateQuestion: (index, question) =>
        set((state) => {
          if (!state.examenActual) return state;
          const newQuestions = [...state.examenActual.questions];
          newQuestions[index] = question;
          return {
            examenActual: {
              ...state.examenActual,
              questions: newQuestions,
            },
          };
        }),
      deleteQuestion: (index) =>
        set((state) => {
          if (!state.examenActual) return state;
          const newQuestions = state.examenActual.questions.filter(
            (_, i) => i !== index
          );
          return {
            examenActual: {
              ...state.examenActual,
              questions: newQuestions,
            },
          };
        }),
      setWordSearchPlacements: (placements) =>
        set((state) => {
          if (!state.examenActual) return state;
          const currentWordSearch = state.examenActual.word_search;
          return {
            examenActual: {
              ...state.examenActual,
              word_search: {
                words: currentWordSearch?.words || [],
                grid: currentWordSearch?.grid,
                placements: placements,
              },
            },
          };
        }),
    }),
    {
      name: 'isoff-storage',
    }
  )
);