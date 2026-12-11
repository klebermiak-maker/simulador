/**
 * Serialização e reconstrução fiel de malhas RGB (EF04CO05) e binárias (EF04CO04).
 * Cada pixel pintado preserva exatamente suas coordenadas (linha, coluna) e cor rgb(r,g,b).
 */

export function createEmptyGrid(gridSize: number): string[][] {
  return Array.from({ length: gridSize }, () => Array(gridSize).fill(''));
}

export function serializeRgbGrid(grid: string[][]): string {
  const tokens: string[] = [];
  for (let r = 0; r < grid.length; r += 1) {
    const row = grid[r];
    for (let c = 0; c < row.length; c += 1) {
      const color = row[c]?.trim();
      if (!color) continue;
      const match = color.match(/rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)/i);
      if (match) {
        const rCh = Math.min(255, Math.max(0, Number(match[1])));
        const gCh = Math.min(255, Math.max(0, Number(match[2])));
        const bCh = Math.min(255, Math.max(0, Number(match[3])));
        tokens.push(`${r},${c}:${rCh},${gCh},${bCh}`);
      }
    }
  }
  return tokens.join(';');
}

export function deserializeRgbGrid(code: string, gridSize: number): string[][] {
  const grid = createEmptyGrid(gridSize);
  const trimmed = code.trim();
  if (!trimmed) return grid;

  for (const token of trimmed.split(';')) {
    const clean = token.trim();
    if (!clean) continue;

    // Formato exato salvo pelo aluno: "linha,coluna:R,G,B"
    const parts = clean.split(':');
    if (parts.length !== 2) continue;

    const [left, right] = parts;
    if (left === 'Y' || left === 'G') {
      // Formato compacto do exemplo demonstrativo (targetCode)
      const [r, c] = right.split(',').map(Number);
      if (Number.isInteger(r) && Number.isInteger(c) && grid[r]?.[c] !== undefined) {
        grid[r][c] = left === 'Y' ? 'rgb(245, 158, 11)' : 'rgb(22, 163, 74)';
      }
      continue;
    }

    const [r, c] = left.split(',').map(Number);
    const [rCh, gCh, bCh] = right.split(',').map(Number);
    if (
      Number.isInteger(r) &&
      Number.isInteger(c) &&
      Number.isInteger(rCh) &&
      Number.isInteger(gCh) &&
      Number.isInteger(bCh) &&
      grid[r]?.[c] !== undefined
    ) {
      grid[r][c] = `rgb(${Math.min(255, Math.max(0, rCh))}, ${Math.min(255, Math.max(0, gCh))}, ${Math.min(255, Math.max(0, bCh))})`;
    }
  }

  return grid;
}

export function countPaintedPixels(grid: string[][]): number {
  let count = 0;
  for (const row of grid) {
    for (const cell of row) {
      if (cell && cell.trim()) count += 1;
    }
  }
  return count;
}
