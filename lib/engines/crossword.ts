// ─── Crossword Engine ────────────────────────────────────────────────────────
// Generates a crossword grid with real intersections between words.
// Pure algorithmic logic — no LLM dependency.

export interface CrosswordClue {
  word: string;
  clue: string;
}

export interface CrosswordPlacement {
  word: string;
  row: number;
  col: number;
  direction: "across" | "down";
  number: number;
  clue: string;
}

export interface CrosswordResult {
  grid: string[][];
  placements: CrosswordPlacement[];
  words: string[];
}

function normalize(word: string): string {
  return word
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Z]/g, "");
}

function createEmptyGrid(size: number): string[][] {
  return Array.from({ length: size }, () => Array(size).fill(""));
}

/**
 * Generates a crossword puzzle from a list of words with clues.
 * Places words with real letter intersections.
 * @param clues - Array of { word, clue } objects
 * @param size - Grid size (default 15)
 */
export function generateCrossword(clues: CrosswordClue[], size = 15): CrosswordResult {
  const grid = createEmptyGrid(size);
  const placements: CrosswordPlacement[] = [];
  let numberCounter = 1;

  // Sort by descending length for better placement
  const sorted = [...clues].sort((a, b) => b.word.length - a.word.length);

  // Place first word horizontally in the center
  const firstWord = normalize(sorted[0].word);
  const firstRow = Math.floor(size / 2);
  const firstCol = Math.floor((size - firstWord.length) / 2);

  for (let i = 0; i < firstWord.length; i++) {
    grid[firstRow][firstCol + i] = firstWord[i];
  }

  placements.push({
    word: firstWord,
    row: firstRow,
    col: firstCol,
    direction: "across",
    number: numberCounter++,
    clue: sorted[0].clue,
  });

  // Try to place remaining words
  for (let w = 1; w < sorted.length; w++) {
    const word = normalize(sorted[w].word);
    let placed = false;

    for (const p of placements) {
      if (placed) break;

      for (let i = 0; i < word.length; i++) {
        if (placed) break;

        for (let j = 0; j < p.word.length; j++) {
          if (word[i] !== p.word[j]) continue;

          if (p.direction === "across") {
            // Try placing vertically
            const row = p.row - i;
            const col = p.col + j;

            if (canPlaceVertical(grid, word, row, col, size)) {
              placeVertical(grid, word, row, col);
              placements.push({
                word,
                row,
                col,
                direction: "down",
                number: numberCounter++,
                clue: sorted[w].clue,
              });
              placed = true;
            }
          } else {
            // Try placing horizontally
            const row = p.row + j;
            const col = p.col - i;

            if (canPlaceHorizontal(grid, word, row, col, size)) {
              placeHorizontal(grid, word, row, col);
              placements.push({
                word,
                row,
                col,
                direction: "across",
                number: numberCounter++,
                clue: sorted[w].clue,
              });
              placed = true;
            }
          }

          if (placed) break;
        }
      }
    }
  }

  return {
    grid,
    placements,
    words: placements.map((p) => p.word),
  };
}

function canPlaceHorizontal(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  size: number,
): boolean {
  if (row < 0 || row >= size) return false;
  for (let i = 0; i < word.length; i++) {
    const c = col + i;
    if (c < 0 || c >= size) return false;
    if (grid[row][c] !== "" && grid[row][c] !== word[i]) return false;
  }
  return true;
}

function canPlaceVertical(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  size: number,
): boolean {
  if (col < 0 || col >= size) return false;
  for (let i = 0; i < word.length; i++) {
    const r = row + i;
    if (r < 0 || r >= size) return false;
    if (grid[r][col] !== "" && grid[r][col] !== word[i]) return false;
  }
  return true;
}

function placeHorizontal(grid: string[][], word: string, row: number, col: number): void {
  for (let i = 0; i < word.length; i++) {
    grid[row][col + i] = word[i];
  }
}

function placeVertical(grid: string[][], word: string, row: number, col: number): void {
  for (let i = 0; i < word.length; i++) {
    grid[row + i][col] = word[i];
  }
}
