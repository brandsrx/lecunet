// ─── Word Search Grid Component ──────────────────────────────────────────────
// Renders a word search puzzle with the letter grid and word list.

"use client";

interface WordSearchGridProps {
  grid: string[][];
  words: string[];
}

export function WordSearchGrid({ grid, words }: WordSearchGridProps) {
  return (
    <div className="space-y-4">
      {/* Grid */}
      <div className="overflow-x-auto">
        <div
          className="inline-grid gap-0 border border-indigo-200 rounded-lg overflow-hidden mx-auto"
          style={{
            gridTemplateColumns: `repeat(${grid[0]?.length ?? 0}, minmax(0, 1fr))`,
          }}
        >
          {grid.map((row, ri) =>
            row.map((cell, ci) => (
              <div
                key={`${ri}-${ci}`}
                className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-xs sm:text-sm font-mono font-bold
                  text-gray-700 bg-white border border-indigo-50 hover:bg-indigo-50 transition-colors select-none"
              >
                {cell}
              </div>
            )),
          )}
        </div>
      </div>

      {/* Word List */}
      <div className="bg-indigo-50 rounded-md px-4 py-3">
        <p className="text-xs font-bold text-indigo-700 uppercase tracking-wider mb-2">
          Palabras a encontrar:
        </p>
        <div className="flex flex-wrap gap-2">
          {words.map((word) => (
            <span
              key={word}
              className="inline-block px-2.5 py-1 bg-white rounded-md text-xs font-semibold text-indigo-800 border border-indigo-200 shadow-sm"
            >
              {word}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
