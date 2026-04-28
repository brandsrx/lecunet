import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface QuestionAnswer {
  questionIndex: number;
  answer: string;
}

interface CrosswordAnswer {
  position: number;
  answer: string;
  clue: string;
}

interface AnswerStore {
  answers: {
    questions: QuestionAnswer[];
    crossword: CrosswordAnswer[];
    wordSearch: string[];
  } | null;
  showAnswerKey: boolean;
  pagesPerSheet: 1 | 2;
  setAnswers: (answers: AnswerStore['answers']) => void;
  clearAnswers: () => void;
  toggleAnswerKey: () => void;
  setPagesPerSheet: (pages: 1 | 2) => void;
}

export const useAnswerStore = create<AnswerStore>()(
  persist(
    (set) => ({
      answers: null,
      showAnswerKey: true,
      pagesPerSheet: 1,
      setAnswers: (answers) => set({ answers }),
      clearAnswers: () => set({ answers: null }),
      toggleAnswerKey: () => set((state) => ({ showAnswerKey: !state.showAnswerKey })),
      setPagesPerSheet: (pages) => set({ pagesPerSheet: pages }),
    }),
    {
      name: 'isoff-answers-storage',
    }
  )
);