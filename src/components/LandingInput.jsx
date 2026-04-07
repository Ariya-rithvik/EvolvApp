import React, { useState, useRef, useEffect } from 'react';

const EXAMPLE_PROMPTS = [
  'A pomodoro timer with ambient sounds and streak tracking',
  'A personal mood journal with emotion color visualization',
  'A recipe scaler that converts between metric and imperial',
  'A flashcard app with spaced repetition for language learning',
  'A habit tracker with a garden that grows as you complete habits',
  'A budget calculator that visualizes spending as a treemap',
  'A typing speed test with custom text and history graphs',
  'A color palette generator inspired by uploaded photos',
];

export default function LandingInput({ onGenerate, onSwitchToPaper }) {
  const [input, setInput] = useState('');
  const [placeholder, setPlaceholder] = useState('');
  const [exampleIdx, setExampleIdx] = useState(0);
  const inputRef = useRef(null);

  // Typewriter effect for placeholder
  useEffect(() => {
    let charIdx = 0;
    let deleting = false;
    const example = EXAMPLE_PROMPTS[exampleIdx];
    let timeout;

    function tick() {
      if (!deleting) {
        charIdx++;
        setPlaceholder(example.substring(0, charIdx));
        if (charIdx >= example.length) {
          timeout = setTimeout(() => { deleting = true; tick(); }, 2500);
          return;
        }
        timeout = setTimeout(tick, 40 + Math.random() * 30);
      } else {
        charIdx--;
        setPlaceholder(example.substring(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          setExampleIdx(i => (i + 1) % EXAMPLE_PROMPTS.length);
          return;
        }
        timeout = setTimeout(tick, 20);
      }
    }

    timeout = setTimeout(tick, 500);
    return () => clearTimeout(timeout);
  }, [exampleIdx]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    const desc = input.trim();
    if (desc.length < 3) return;
    onGenerate(desc);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleExampleClick = (prompt) => {
    setInput(prompt);
    inputRef.current?.focus();
  };

  return (
    <div className="landing">
      {/* Background grid animation */}
      <div className="landing-bg">
        <div className="grid-lines" />
        <div className="glow-orb orb-1" />
        <div className="glow-orb orb-2" />
        <div className="glow-orb orb-3" />
      </div>

      <div className="landing-content">
        <div className="landing-hero">
          <h1 className="hero-title">
            <span className="hero-line-1">Don't generate one app.</span>
            <span className="hero-line-2">
              Explore the <span className="hero-gradient">entire space.</span>
            </span>
          </h1>
          <p className="hero-sub">
            Describe your idea. GLM 5.1 + MAP-Elites evolutionary search will generate
            a diverse grid of app variants — different styles, different complexity levels —
            all from a single prompt.
          </p>
        </div>

        <div className="input-section">
          <div className="input-wrapper">
            <textarea
              ref={inputRef}
              className="main-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder || 'Describe your app idea...'}
              rows={2}
              maxLength={500}
            />
            <button
              className="generate-btn"
              onClick={handleSubmit}
              disabled={input.trim().length < 3}
            >
              <span className="btn-icon">◆</span>
              <span>Evolve</span>
            </button>
          </div>
          <span className="input-hint">
            Press Enter to start • 9 unique variants will be generated
          </span>
        </div>

        <div className="examples-section">
          <span className="examples-label">Try an example:</span>
          <div className="examples-grid">
            {EXAMPLE_PROMPTS.slice(0, 6).map((prompt, i) => (
              <button
                key={i}
                className="example-chip"
                onClick={() => handleExampleClick(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="landing-diagram">
          <button className="paper-mode-btn" onClick={onSwitchToPaper}>
            📄 Have a research paper? Evolve implementations from it →
          </button>
          <div className="diagram-label">MAP-Elites Grid</div>
          <div className="mini-grid">
            {Array.from({ length: 9 }, (_, i) => (
              <div
                key={i}
                className="mini-cell"
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
          <div className="diagram-axes">
            <span className="axis-x">Complexity →</span>
            <span className="axis-y">Style →</span>
          </div>
        </div>
      </div>

      <style>{`
        .landing {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          min-height: calc(100vh - 56px);
        }

        .landing-bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }

        .grid-lines {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
          background-size: 60px 60px;
        }

        .glow-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.15;
        }

        .orb-1 {
          width: 400px;
          height: 400px;
          background: var(--accent-green);
          top: 10%;
          left: 20%;
          animation: float 12s ease-in-out infinite;
        }

        .orb-2 {
          width: 300px;
          height: 300px;
          background: var(--accent-cyan);
          bottom: 20%;
          right: 15%;
          animation: float 15s ease-in-out infinite reverse;
        }

        .orb-3 {
          width: 200px;
          height: 200px;
          background: var(--accent-purple);
          top: 50%;
          left: 60%;
          animation: float 10s ease-in-out infinite 3s;
        }

        @keyframes float {
          0%, 100% { transform: translate(0, 0); }
          33% { transform: translate(30px, -20px); }
          66% { transform: translate(-20px, 15px); }
        }

        .landing-content {
          position: relative;
          z-index: 1;
          max-width: 720px;
          width: 100%;
          padding: var(--space-xl);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-2xl);
        }

        .landing-hero {
          text-align: center;
        }

        .hero-title {
          font-family: var(--font-display);
          font-weight: 900;
          line-height: 1.1;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .hero-line-1 {
          font-size: clamp(24px, 4vw, 36px);
          color: var(--text-secondary);
          letter-spacing: -0.5px;
        }

        .hero-line-2 {
          font-size: clamp(32px, 5.5vw, 52px);
          color: var(--text-primary);
          letter-spacing: -1.5px;
        }

        .hero-gradient {
          background: var(--gradient-main);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero-sub {
          margin-top: var(--space-md);
          font-size: 15px;
          color: var(--text-secondary);
          line-height: 1.6;
          max-width: 520px;
          margin-left: auto;
          margin-right: auto;
        }

        .input-section {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-sm);
        }

        .input-wrapper {
          width: 100%;
          display: flex;
          gap: var(--space-sm);
          background: var(--bg-card);
          border: 1px solid #222;
          border-radius: var(--radius-lg);
          padding: var(--space-sm);
          transition: border-color 0.3s, box-shadow 0.3s;
        }

        .input-wrapper:focus-within {
          border-color: var(--accent-green);
          box-shadow: var(--shadow-glow);
        }

        .main-input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          color: var(--text-primary);
          font-family: var(--font-body);
          font-size: 16px;
          padding: var(--space-md);
          resize: none;
          line-height: 1.5;
        }

        .main-input::placeholder {
          color: var(--text-muted);
        }

        .generate-btn {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          padding: var(--space-md) var(--space-xl);
          background: var(--gradient-main);
          color: var(--bg-primary);
          border: none;
          border-radius: var(--radius-md);
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 15px;
          cursor: pointer;
          transition: transform 0.2s, opacity 0.2s;
          white-space: nowrap;
          align-self: flex-end;
        }

        .generate-btn:hover:not(:disabled) {
          transform: scale(1.03);
        }

        .generate-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .btn-icon {
          font-size: 14px;
          animation: spin 3s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .input-hint {
          font-size: 12px;
          color: var(--text-muted);
          font-family: var(--font-mono);
        }

        .examples-section {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-md);
        }

        .examples-label {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .examples-grid {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-sm);
          justify-content: center;
        }

        .example-chip {
          padding: 6px 14px;
          background: var(--bg-tertiary);
          border: 1px solid #1a1a1a;
          border-radius: 20px;
          color: var(--text-secondary);
          font-size: 12px;
          font-family: var(--font-body);
          cursor: pointer;
          transition: all 0.2s;
          max-width: 300px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .example-chip:hover {
          background: var(--bg-elevated);
          border-color: var(--accent-green);
          color: var(--text-primary);
        }

        .landing-diagram {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-sm);
          opacity: 0.5;
          margin-top: var(--space-md);
        }

        .paper-mode-btn {
          background: none;
          border: 1px dashed #333;
          border-radius: var(--radius-md);
          padding: 10px 20px;
          color: var(--text-muted);
          font-family: var(--font-mono);
          font-size: 12px;
          cursor: pointer;
          transition: all 0.3s;
          opacity: 1;
          margin-bottom: var(--space-lg);
        }

        .paper-mode-btn:hover {
          border-color: var(--accent-cyan);
          color: var(--accent-cyan);
          background: rgba(96, 239, 255, 0.05);
        }

        .diagram-label {
          font-family: var(--font-mono);
          font-size: 10px;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 2px;
        }

        .mini-grid {
          display: grid;
          grid-template-columns: repeat(3, 28px);
          grid-template-rows: repeat(3, 28px);
          gap: 4px;
        }

        .mini-cell {
          background: var(--bg-tertiary);
          border: 1px solid #222;
          border-radius: 4px;
          animation: cellPulse 3s ease-in-out infinite;
        }

        @keyframes cellPulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.7; background: #0d2a1a; border-color: #00ff8733; }
        }

        .diagram-axes {
          display: flex;
          gap: var(--space-lg);
          font-family: var(--font-mono);
          font-size: 9px;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        @media (max-width: 640px) {
          .landing-content {
            padding: var(--space-md);
          }
          .generate-btn span:not(.btn-icon) {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
