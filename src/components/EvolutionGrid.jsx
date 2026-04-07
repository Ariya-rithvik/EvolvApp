import React from 'react';
import { COMPLEXITY_LEVELS, STYLE_LEVELS, getCellLabel } from '../engine/qd-engine.js';

export default function EvolutionGrid({ archive, selectedCell, crossoverMode, crossoverCells, phase, onPreview, onEvolve, onRegenerate, onCrossoverSelect }) {
  const isInteractive = phase === 'exploring';

  return (
    <div className="grid-container">
      {/* Y-axis label */}
      <div className="axis-label axis-y-label">
        <span>Style</span>
        <div className="axis-ticks">
          {STYLE_LEVELS.map((s, i) => (
            <span key={s} className="tick-label">{s}</span>
          ))}
        </div>
      </div>

      {/* Main grid */}
      <div className="grid-wrapper">
        {/* X-axis label */}
        <div className="axis-label axis-x-label">
          <div className="axis-ticks">
            {COMPLEXITY_LEVELS.map((c, i) => (
              <span key={c} className="tick-label">{c}</span>
            ))}
          </div>
          <span>Complexity</span>
        </div>

        <div className="evolution-grid">
          {archive.map((row, rowIdx) =>
            row.map((cell, colIdx) => {
              const label = getCellLabel(rowIdx, colIdx);
              const isSelected = selectedCell?.row === rowIdx && selectedCell?.col === colIdx;
              const isCrossoverSelected = crossoverCells?.some(c => c.row === rowIdx && c.col === colIdx);
              const isLoading = !cell && (phase === 'generating' || phase === 'evolving');
              const hasError = cell?.error;

              return (
                <div
                  key={`${rowIdx}-${colIdx}`}
                  className={`grid-cell ${cell ? 'filled' : ''} ${isSelected ? 'selected' : ''} ${isCrossoverSelected ? 'crossover-selected' : ''} ${crossoverMode ? 'crossover-mode' : ''} ${isLoading ? 'loading' : ''} ${hasError ? 'error' : ''}`}
                  onClick={() => {
                    if (crossoverMode && cell) {
                      onCrossoverSelect(rowIdx, colIdx);
                    } else if (cell && isInteractive) {
                      onPreview(rowIdx, colIdx);
                    }
                  }}
                  style={{ animationDelay: `${(rowIdx * 3 + colIdx) * 0.08}s` }}
                >
                  {/* Cell content */}
                  {cell && !hasError ? (
                    <div className="cell-preview">
                      <iframe
                        srcDoc={cell.html}
                        sandbox="allow-scripts"
                        title={label.shortLabel}
                        className="cell-iframe"
                        loading="lazy"
                      />
                      <div className="cell-overlay">
                        <span className="cell-label">{label.shortLabel}</span>
                        {cell.generation > 0 && (
                          <span className="cell-gen">Gen {cell.generation}</span>
                        )}
                      </div>
                      {isInteractive && (
                        <div className="cell-actions">
                          <button
                            className="cell-action-btn preview-btn"
                            onClick={(e) => { e.stopPropagation(); onPreview(rowIdx, colIdx); }}
                            title="Preview"
                          >
                            👁
                          </button>
                          <button
                            className="cell-action-btn evolve-btn"
                            onClick={(e) => { e.stopPropagation(); onEvolve(rowIdx, colIdx); }}
                            title="Evolve from this"
                          >
                            ⚡
                          </button>
                          <button
                            className="cell-action-btn regen-btn"
                            onClick={(e) => { e.stopPropagation(); onRegenerate(rowIdx, colIdx); }}
                            title="Regenerate"
                          >
                            🔄
                          </button>
                        </div>
                      )}
                    </div>
                  ) : isLoading ? (
                    <div className="cell-loading">
                      <div className="loading-spinner" />
                      <span className="loading-label">{label.shortLabel}</span>
                    </div>
                  ) : hasError ? (
                    <div className="cell-error" onClick={() => isInteractive && onRegenerate(rowIdx, colIdx)}>
                      <span>⚠️</span>
                      <span className="error-label">Click to retry</span>
                    </div>
                  ) : (
                    <div className="cell-empty">
                      <span className="empty-label">{label.shortLabel}</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <style>{`
        .grid-container {
          flex: 1;
          display: flex;
          padding: var(--space-lg);
          gap: var(--space-md);
          overflow: auto;
        }

        .axis-label {
          font-family: var(--font-mono);
          font-size: 10px;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 2px;
          display: flex;
          align-items: center;
        }

        .axis-y-label {
          flex-direction: column;
          gap: var(--space-sm);
          writing-mode: vertical-lr;
          transform: rotate(180deg);
          padding-right: var(--space-sm);
        }

        .axis-y-label .axis-ticks {
          display: flex;
          flex-direction: column-reverse;
          justify-content: space-around;
          flex: 1;
          gap: 0;
        }

        .axis-x-label {
          flex-direction: column;
          gap: var(--space-xs);
        }

        .axis-x-label .axis-ticks {
          display: flex;
          justify-content: space-around;
          width: 100%;
        }

        .tick-label {
          font-size: 10px;
          color: var(--text-muted);
          writing-mode: horizontal-tb;
          transform: none;
          text-align: center;
        }

        .axis-y-label .tick-label {
          writing-mode: horizontal-tb;
          transform: rotate(180deg);
        }

        .grid-wrapper {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: var(--space-md);
          min-width: 0;
        }

        .evolution-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          grid-template-rows: repeat(3, 1fr);
          gap: var(--space-sm);
          flex: 1;
          min-height: 0;
          aspect-ratio: 1;
          max-height: calc(100vh - 180px);
          margin: 0 auto;
          width: 100%;
          max-width: calc(100vh - 180px);
        }

        .grid-cell {
          position: relative;
          border: 1px solid #1a1a1a;
          border-radius: var(--radius-md);
          overflow: hidden;
          background: var(--bg-card);
          transition: all 0.3s;
          animation: cellAppear 0.5s ease-out both;
        }

        @keyframes cellAppear {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }

        .grid-cell.filled {
          cursor: pointer;
        }

        .grid-cell.filled:hover {
          border-color: var(--accent-green);
          box-shadow: var(--shadow-glow);
          z-index: 2;
        }

        .grid-cell.selected {
          border-color: var(--accent-green);
          box-shadow: var(--shadow-glow-strong);
        }

        .grid-cell.crossover-selected {
          border: 2px solid var(--accent-purple);
          box-shadow: 0 0 30px rgba(185, 103, 255, 0.3);
        }

        .grid-cell.crossover-mode.filled {
          cursor: crosshair;
        }

        .grid-cell.crossover-mode.filled:hover {
          border-color: var(--accent-purple);
          box-shadow: 0 0 20px rgba(185, 103, 255, 0.2);
        }

        .grid-cell.loading {
          border-color: #1f1f1f;
        }

        .cell-preview {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
        }

        .cell-iframe {
          width: 100%;
          height: 100%;
          border: none;
          pointer-events: none;
          background: #fff;
          transform-origin: 0 0;
        }

        .cell-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 6px 10px;
          background: linear-gradient(transparent, rgba(0,0,0,0.85));
          display: flex;
          align-items: center;
          justify-content: space-between;
          opacity: 0;
          transition: opacity 0.2s;
        }

        .grid-cell:hover .cell-overlay {
          opacity: 1;
        }

        .cell-label {
          font-family: var(--font-mono);
          font-size: 9px;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .cell-gen {
          font-family: var(--font-mono);
          font-size: 9px;
          color: var(--accent-green);
        }

        .cell-actions {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          display: flex;
          gap: var(--space-sm);
          opacity: 0;
          transition: opacity 0.2s;
          z-index: 5;
        }

        .grid-cell:hover .cell-actions {
          opacity: 1;
        }

        .cell-action-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          cursor: pointer;
          transition: transform 0.2s, background 0.2s;
          backdrop-filter: blur(8px);
        }

        .preview-btn {
          background: rgba(96, 239, 255, 0.2);
          border: 1px solid rgba(96, 239, 255, 0.4);
        }

        .evolve-btn {
          background: rgba(0, 255, 135, 0.2);
          border: 1px solid rgba(0, 255, 135, 0.4);
        }

        .regen-btn {
          background: rgba(255, 107, 53, 0.2);
          border: 1px solid rgba(255, 107, 53, 0.4);
        }

        .cell-action-btn:hover {
          transform: scale(1.15);
        }

        /* Loading state */
        .cell-loading {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: var(--space-sm);
        }

        .loading-spinner {
          width: 24px;
          height: 24px;
          border: 2px solid var(--bg-elevated);
          border-top-color: var(--accent-green);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .loading-label {
          font-family: var(--font-mono);
          font-size: 9px;
          color: var(--text-muted);
          text-transform: uppercase;
        }

        /* Error state */
        .cell-error {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: var(--space-xs);
          cursor: pointer;
        }

        .error-label {
          font-family: var(--font-mono);
          font-size: 10px;
          color: var(--text-muted);
        }

        /* Empty state */
        .cell-empty {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .empty-label {
          font-family: var(--font-mono);
          font-size: 9px;
          color: var(--text-muted);
          opacity: 0.5;
        }

        @media (max-width: 768px) {
          .grid-container {
            padding: var(--space-sm);
          }
          .axis-y-label {
            display: none;
          }
          .evolution-grid {
            max-height: none;
            max-width: 100%;
            aspect-ratio: auto;
            grid-template-rows: repeat(3, minmax(180px, 1fr));
          }
        }
      `}</style>
    </div>
  );
}
