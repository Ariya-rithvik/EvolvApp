import React, { useState, useRef, useCallback } from 'react';

export default function AppPreview({ entry, cellLabel, onClose, onEvolve }) {
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const iframeRef = useRef(null);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(entry.html).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [entry.html]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([entry.html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `evolvapp-${cellLabel.complexity}-${cellLabel.style}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [entry.html, cellLabel]);

  const handleNewTab = useCallback(() => {
    const blob = new Blob([entry.html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  }, [entry.html]);

  return (
    <div className="preview-overlay" onClick={onClose}>
      <div className="preview-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="preview-header">
          <div className="preview-meta">
            <span className="preview-niche">
              {cellLabel.style} × {cellLabel.complexity}
            </span>
            {entry.generation > 0 && (
              <span className="preview-gen">Generation {entry.generation}</span>
            )}
          </div>

          <div className="preview-actions">
            <button className="action-btn" onClick={() => setShowCode(!showCode)}>
              {showCode ? '👁 Preview' : '</> Code'}
            </button>
            <button className="action-btn" onClick={handleCopy}>
              {copied ? '✓ Copied' : '📋 Copy'}
            </button>
            <button className="action-btn" onClick={handleDownload}>
              ⬇ Download
            </button>
            <button className="action-btn" onClick={handleNewTab}>
              ↗ New Tab
            </button>
            <button className="action-btn evolve-action" onClick={onEvolve}>
              ⚡ Evolve from this
            </button>
            <button className="close-btn" onClick={onClose}>✕</button>
          </div>
        </div>

        {/* Content */}
        <div className="preview-content">
          {showCode ? (
            <pre className="code-view">
              <code>{entry.html}</code>
            </pre>
          ) : (
            <iframe
              ref={iframeRef}
              srcDoc={entry.html}
              sandbox="allow-scripts allow-forms allow-popups"
              title="App Preview"
              className="preview-iframe"
            />
          )}
        </div>
      </div>

      <style>{`
        .preview-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: rgba(0, 0, 0, 0.8);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-lg);
          animation: fadeIn 0.2s ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .preview-modal {
          width: 100%;
          max-width: 1100px;
          height: 90vh;
          background: var(--bg-secondary);
          border: 1px solid #222;
          border-radius: var(--radius-lg);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          animation: slideUp 0.3s ease-out;
        }

        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        .preview-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-md) var(--space-lg);
          border-bottom: var(--border-subtle);
          background: var(--bg-card);
          flex-wrap: wrap;
          gap: var(--space-sm);
        }

        .preview-meta {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
        }

        .preview-niche {
          font-family: var(--font-mono);
          font-size: 13px;
          color: var(--text-primary);
          padding: 4px 10px;
          background: var(--bg-tertiary);
          border-radius: 4px;
        }

        .preview-gen {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--accent-green);
          padding: 3px 8px;
          border: 1px solid var(--accent-green);
          border-radius: 4px;
        }

        .preview-actions {
          display: flex;
          align-items: center;
          gap: var(--space-xs);
          flex-wrap: wrap;
        }

        .action-btn {
          padding: 6px 12px;
          background: var(--bg-tertiary);
          border: 1px solid #222;
          border-radius: 6px;
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 11px;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
        }

        .action-btn:hover {
          background: var(--bg-elevated);
          color: var(--text-primary);
          border-color: #444;
        }

        .evolve-action {
          background: rgba(0, 255, 135, 0.1);
          border-color: rgba(0, 255, 135, 0.3);
          color: var(--accent-green);
        }

        .evolve-action:hover {
          background: rgba(0, 255, 135, 0.2);
          border-color: var(--accent-green);
        }

        .close-btn {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-tertiary);
          border: 1px solid #222;
          border-radius: 6px;
          color: var(--text-secondary);
          font-size: 16px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .close-btn:hover {
          background: #ff2d9533;
          border-color: var(--accent-pink);
          color: var(--accent-pink);
        }

        .preview-content {
          flex: 1;
          overflow: hidden;
          position: relative;
        }

        .preview-iframe {
          width: 100%;
          height: 100%;
          border: none;
          background: #fff;
        }

        .code-view {
          width: 100%;
          height: 100%;
          overflow: auto;
          padding: var(--space-lg);
          margin: 0;
          background: var(--bg-primary);
          font-family: var(--font-mono);
          font-size: 12px;
          line-height: 1.6;
          color: var(--text-secondary);
          white-space: pre-wrap;
          word-break: break-all;
        }

        @media (max-width: 768px) {
          .preview-overlay {
            padding: 0;
          }
          .preview-modal {
            height: 100vh;
            border-radius: 0;
          }
          .action-btn:not(.evolve-action) {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
