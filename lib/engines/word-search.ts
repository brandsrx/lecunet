// ─── Word Search Engine ──────────────────────────────────────────────────────
// Generates a word search grid with words placed in multiple directions.
// Pure algorithmic logic — no randomness from LLMs.

type Direction = [number, number];

const DIRECTIONS: Direction[] = [
  [0, 1],   // right
  [1, 0],   // down
  [1, 1],   // diagonal down-right
  [-1, 1],  // diagonal up-right
];

function rand(n: number): number {
  return Math.floor(Math.random() * n);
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

function canPlace(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  dir: Direction,
  size: number,
): boolean {
  for (let i = 0; i < word.length; i++) {
    const r = row + dir[0] * i;
    const c = col + dir[1] * i;
    if (r < 0 || c < 0 || r >= size || c >= size) return false;
    if (grid[r][c] !== "" && grid[r][c] !== word[i]) return false;
  }
  return true;
}

function placeWord(grid: string[][], word: string, size: number): boolean {
  for (let attempt = 0; attempt < 100; attempt++) {
    const dir = DIRECTIONS[rand(DIRECTIONS.length)];
    const row = rand(size);
    const col = rand(size);

    if (canPlace(grid, word, row, col, dir, size)) {
      for (let i = 0; i < word.length; i++) {
        const r = row + dir[0] * i;
        const c = col + dir[1] * i;
        grid[r][c] = word[i];
      }
      return true;
    }
  }
  return false;
}

function fillRandom(grid: string[][]): void {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid[i].length; j++) {
      if (grid[i][j] === "") {
        grid[i][j] = alphabet[rand(alphabet.length)];
      }
    }
  }
}

export interface WordSearchResult {
  grid: string[][];
  words: string[];
}

/**
 * Generates a word search puzzle.
 * @param words - Array of words to place in the grid
 * @param size - Grid size (default 14)
 * @returns The completed grid and word list
 */
export function generateWordSearch(words: string[], size = 14): WordSearchResult {
  const MAX_ATTEMPTS = 200;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const grid = createEmptyGrid(size);
    let success = true;

    for (const wordRaw of words) {
      const word = normalize(wordRaw);
      if (!placeWord(grid, word, size)) {
        success = false;
        break;
      }
    }

    if (success) {
      fillRandom(grid);
      return { grid, words };
    }
  }

  throw new Error("No se pudo generar la sopa de letras después de múltiples intentos.");
}
