import React from 'react';

export default function Header({ phase, appDescription, generation, onReset, onSettings }) {
  return (
    <header className="header">
      <div className="header-left">
        <div className="logo" onClick={onReset} title="Back to start">
          <span className="logo-icon">◆</span>
          <span className="logo-text">EvolvApp</span>
        </div>
        {phase !== 'landing' && appDescription && (
          <div className="header-meta">
            <span className="header-prompt" title={appDescription}>
              {appDescription.length > 50
                ? appDescription.substring(0, 50) + '...'
                : appDescription}
            </span>
            {generation > 0 && (
              <span className="header-gen">Gen {generation}</span>
            )}
          </div>
        )}
      </div>

      <div className="header-right">
        {onSettings && (
          <button className="header-link" onClick={onSettings} style={{cursor:'pointer',background:'none'}}>
            Settings
          </button>
        )}
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener"
          className="header-link"
        >
          GitHub
        </a>
        <span className="header-badge">
          Powered by <strong>GLM 5.1</strong>
        </span>
      </div>

      <style>{`
        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-md) var(--space-xl);
          background: var(--bg-secondary);
          border-bottom: var(--border-subtle);
          position: sticky;
          top: 0;
          z-index: 100;
          backdrop-filter: blur(12px);
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: var(--space-lg);
          overflow: hidden;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          cursor: pointer;
          user-select: none;
          flex-shrink: 0;
        }

        .logo-icon {
          font-size: 20px;
          background: var(--gradient-main);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .logo-text {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 18px;
          letter-spacing: -0.5px;
          color: var(--text-primary);
        }

        .header-meta {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          overflow: hidden;
        }

        .header-prompt {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-secondary);
          padding: 4px 10px;
          background: var(--bg-tertiary);
          border-radius: 4px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          max-width: 350px;
        }

        .header-gen {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--accent-green);
          padding: 3px 8px;
          border: 1px solid var(--accent-green);
          border-radius: 4px;
          white-space: nowrap;
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          flex-shrink: 0;
        }

        .header-link {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--text-secondary);
          text-decoration: none;
          padding: 4px 10px;
          border-radius: 4px;
          transition: color 0.2s;
        }

        .header-link:hover {
          color: var(--text-primary);
        }

        .header-badge {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-muted);
          padding: 4px 10px;
          border: var(--border-subtle);
          border-radius: 4px;
        }

        .header-badge strong {
          color: var(--accent-cyan);
        }

        @media (max-width: 768px) {
          .header {
            padding: var(--space-sm) var(--space-md);
          }
          .header-meta, .header-link {
            display: none;
          }
        }
      `}</style>
    </header>
  );
}
