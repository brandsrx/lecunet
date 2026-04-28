// ─── Crossword Grid Component ────────────────────────────────────────────────
// Renders a crossword puzzle with numbered cells and clue list.

"use client";

import type { CrosswordPlacement } from "@/lib/exam-types";

interface CrosswordGridProps {
  grid: string[][];
  placements?: CrosswordPlacement[];
}

export function CrosswordGrid({ grid, placements = [] }: CrosswordGridProps) {
  // Create a map of (row,col) → number for numbered cells
  const numberMap = new Map<string, number>();
  for (const p of placements) {
    const key = `${p.row}-${p.col}`;
    if (!numberMap.has(key)) {
      numberMap.set(key, p.number);
    }
  }

  // Determine the tight bounding box of actual content
  let minR = grid.length, maxR = 0, minC = grid[0]?.length ?? 0, maxC = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] !== "") {
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }
    }
  }

  // Add 1 cell padding
  minR = Math.max(0, minR - 1);
  maxR = Math.min(grid.length - 1, maxR + 1);
  minC = Math.max(0, minC - 1);
  maxC = Math.min((grid[0]?.length ?? 1) - 1, maxC + 1);

  const visibleRows = grid.slice(minR, maxR + 1).map((row) => row.slice(minC, maxC + 1));
  const cols = maxC - minC + 1;

  // Clues separated by direction
  const acrossClues = placements.filter((p) => p.direction === "across");
  const downClues = placements.filter((p) => p.direction === "down");

  return (
    <div className="space-y-4">
      {/* Grid */}
      <div className="overflow-x-auto">
        <div
          className="inline-grid gap-0 mx-auto"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {visibleRows.map((row, ri) =>
            row.map((cell, ci) => {
              const absR = ri + minR;
              const absC = ci + minC;
              const num = numberMap.get(`${absR}-${absC}`);
              const hasLetter = cell !== "";

              return (
                <div
                  key={`${ri}-${ci}`}
                  className={`w-8 h-8 sm:w-9 sm:h-9 relative flex items-center justify-center select-none
                    ${hasLetter
                      ? "bg-white border border-indigo-200"
                      : "bg-transparent"
                    }`}
                >
                  {num !== undefined && (
                    <span className="absolute top-0 left-0.5 text-[7px] font-bold text-indigo-500 leading-none">
                      {num}
                    </span>
                  )}
                  {/* Empty for student to fill — show blank in exam view */}
                </div>
              );
            }),
          )}
        </div>
      </div>

      {/* Clues */}
      {(acrossClues.length > 0 || downClues.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {acrossClues.length > 0 && (
            <div>
              <p className="text-xs font-bold text-indigo-700 uppercase tracking-wider mb-2">
                → Horizontal
              </p>
              <ul className="space-y-1">
                {acrossClues.map((c) => (
                  <li key={c.number} className="text-sm text-gray-700">
                    <span className="font-bold text-indigo-600 mr-1">{c.number}.</span>
                    {"Pista no disponible"}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {downClues.length > 0 && (
            <div>
              <p className="text-xs font-bold text-indigo-700 uppercase tracking-wider mb-2">
                ↓ Vertical
              </p>
              <ul className="space-y-1">
                {downClues.map((c) => (
                  <li key={c.number} className="text-sm text-gray-700">
                    <span className="font-bold text-indigo-600 mr-1">{c.number}.</span>
                    {"Pista no disponible"}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
