declare module "crossword-layout-generator" {
  interface WordItem {
    answer: string;
    clue: string;
  }

  interface LayoutResult {
    table: string[][];
    result: {
      answer: string;
      clue: string;
      startx: number;
      starty: number;
      orientation: string;
      position: number;
    }[];
    rows: number;
    cols: number;
  }

  export function generateLayout(words: WordItem[]): LayoutResult;
}