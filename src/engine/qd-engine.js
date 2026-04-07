/**
 * EvolvApp QD Engine — MAP-Elites for App Generation
 * 
 * OPTIMIZED: Runs 3 cells in parallel batches for speed.
 */

import { generateApp, mutateApp, crossoverApps } from './glm-client.js';

export const COMPLEXITY_LEVELS = ['minimal', 'standard', 'feature-rich'];
export const STYLE_LEVELS = ['playful', 'professional', 'experimental'];
export const GRID_SIZE = { rows: STYLE_LEVELS.length, cols: COMPLEXITY_LEVELS.length };

export function createArchive() {
  return Array.from({ length: GRID_SIZE.rows }, () =>
    Array.from({ length: GRID_SIZE.cols }, () => null)
  );
}

export function getCellLabel(row, col) {
  return {
    complexity: COMPLEXITY_LEVELS[col],
    style: STYLE_LEVELS[row],
    shortLabel: `${STYLE_LEVELS[row]} × ${COMPLEXITY_LEVELS[col]}`,
  };
}

/**
 * Generate one cell safely (catches errors)
 */
async function generateCell(appDescription, row, col) {
  const complexity = COMPLEXITY_LEVELS[col];
  const style = STYLE_LEVELS[row];
  try {
    const html = await generateApp(appDescription, complexity, style);
    return { html, complexity, style, generation: 0, fitness: 1.0, timestamp: Date.now() };
  } catch (err) {
    console.error(`Failed [${row},${col}] (${style} × ${complexity}):`, err.message);
    return {
      html: errorHTML(complexity, style, err.message),
      complexity, style, generation: 0, fitness: 0, error: true, timestamp: Date.now(),
    };
  }
}

/**
 * Generate initial population — 3 cells in parallel per batch
 */
export async function illuminateArchive(appDescription, onCellFilled) {
  const archive = createArchive();
  const BATCH_SIZE = 3;

  // Build list of all cells
  const cells = [];
  for (let row = 0; row < GRID_SIZE.rows; row++) {
    for (let col = 0; col < GRID_SIZE.cols; col++) {
      cells.push({ row, col });
    }
  }

  // Process in batches of 3
  for (let i = 0; i < cells.length; i += BATCH_SIZE) {
    const batch = cells.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(
      batch.map(({ row, col }) => generateCell(appDescription, row, col))
    );

    results.forEach((entry, idx) => {
      const { row, col } = batch[idx];
      archive[row][col] = entry;
      if (onCellFilled) onCellFilled(row, col, entry);
    });

    // Small delay between batches
    if (i + BATCH_SIZE < cells.length) {
      await new Promise(r => setTimeout(r, 500));
    }
  }

  return archive;
}

/**
 * Evolve from a selected favorite — 3 mutations in parallel
 */
export async function evolveFromFavorite(archive, selectedRow, selectedCol, appDescription, onCellUpdated) {
  const parent = archive[selectedRow][selectedCol];
  if (!parent || !parent.html) return archive;

  const newArchive = archive.map(row => [...row]);
  const generation = (parent.generation || 0) + 1;
  const BATCH_SIZE = 3;

  // Collect cells to mutate (skip parent)
  const cells = [];
  for (let row = 0; row < GRID_SIZE.rows; row++) {
    for (let col = 0; col < GRID_SIZE.cols; col++) {
      if (row === selectedRow && col === selectedCol) continue;
      cells.push({ row, col });
    }
  }

  for (let i = 0; i < cells.length; i += BATCH_SIZE) {
    const batch = cells.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(
      batch.map(async ({ row, col }) => {
        const targetComplexity = COMPLEXITY_LEVELS[col];
        const targetStyle = STYLE_LEVELS[row];
        const dist = Math.abs(row - selectedRow) + Math.abs(col - selectedCol);
        const strength = dist <= 1 ? 'subtle' : 'significant';
        const dir = `${targetStyle} × ${targetComplexity}. ${strength} changes from parent.`;

        try {
          const html = await mutateApp(parent.html, appDescription, dir);
          return {
            row, col,
            entry: { html, complexity: targetComplexity, style: targetStyle, generation, fitness: 1.0, parentCell: { row: selectedRow, col: selectedCol }, timestamp: Date.now() },
          };
        } catch (err) {
          console.error(`Mutation [${row},${col}] failed:`, err.message);
          return { row, col, entry: null };
        }
      })
    );

    results.forEach(({ row, col, entry }) => {
      if (entry) {
        newArchive[row][col] = entry;
        if (onCellUpdated) onCellUpdated(row, col, entry);
      }
    });

    if (i + BATCH_SIZE < cells.length) {
      await new Promise(r => setTimeout(r, 500));
    }
  }

  return newArchive;
}

/**
 * Regenerate a single cell
 */
export async function regenerateCell(archive, row, col, appDescription, onCellUpdated) {
  const entry = await generateCell(appDescription, row, col);
  entry.generation = archive[row][col] ? (archive[row][col].generation || 0) + 1 : 0;
  archive[row][col] = entry;
  if (onCellUpdated) onCellUpdated(row, col, entry);
  return entry;
}

/**
 * Crossover — combine two selected cells into new variants
 * Takes design from cellA, features from cellB, fills remaining cells
 */
export async function crossoverFromPair(archive, cellA, cellB, appDescription, onCellUpdated) {
  const parentA = archive[cellA.row][cellA.col];
  const parentB = archive[cellB.row][cellB.col];
  if (!parentA?.html || !parentB?.html) return archive;

  const newArchive = archive.map(row => [...row]);
  const generation = Math.max(parentA.generation || 0, parentB.generation || 0) + 1;
  const BATCH_SIZE = 3;

  // All cells except the two parents get crossover children
  const cells = [];
  for (let row = 0; row < GRID_SIZE.rows; row++) {
    for (let col = 0; col < GRID_SIZE.cols; col++) {
      if (row === cellA.row && col === cellA.col) continue;
      if (row === cellB.row && col === cellB.col) continue;
      cells.push({ row, col });
    }
  }

  for (let i = 0; i < cells.length; i += BATCH_SIZE) {
    const batch = cells.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(
      batch.map(async ({ row, col }) => {
        const targetComplexity = COMPLEXITY_LEVELS[col];
        const targetStyle = STYLE_LEVELS[row];
        try {
          const html = await crossoverApps(parentA.html, parentB.html, appDescription, targetComplexity, targetStyle);
          return {
            row, col,
            entry: { html, complexity: targetComplexity, style: targetStyle, generation, fitness: 1.0, parentCell: { cellA, cellB, type: 'crossover' }, timestamp: Date.now() },
          };
        } catch (err) {
          console.error(`Crossover [${row},${col}] failed:`, err.message);
          return { row, col, entry: null };
        }
      })
    );

    results.forEach(({ row, col, entry }) => {
      if (entry) {
        newArchive[row][col] = entry;
        if (onCellUpdated) onCellUpdated(row, col, entry);
      }
    });

    if (i + BATCH_SIZE < cells.length) {
      await new Promise(r => setTimeout(r, 500));
    }
  }

  return newArchive;
}

function errorHTML(complexity, style, msg) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{display:flex;align-items:center;justify-content:center;min-height:100vh;font-family:system-ui;background:#1a1a2e;color:#eee;text-align:center;padding:24px}</style></head><body><div><h3 style="font-size:16px">Failed</h3><p style="font-size:12px;color:#999;margin-top:8px">${style} × ${complexity}</p><p style="font-size:11px;color:#666;margin-top:4px">${msg||'Error'}</p><p style="color:#00ff87;margin-top:12px;font-size:13px">Click to retry</p></div></body></html>`;
}
