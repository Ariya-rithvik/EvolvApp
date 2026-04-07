import React, { useState } from 'react';
import { callGLM } from '../engine/glm-client.js';

export default function PaperInput({ onGenerate, onBack }) {
  const [paperText, setPaperText] = useState('');
  const [arxivUrl, setArxivUrl] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedConcept, setExtractedConcept] = useState('');

  const handleExtractAndGenerate = async () => {
    const text = paperText.trim();
    if (text.length < 50) return;

    setIsExtracting(true);

    try {
      const concept = await callGLM(
        'You extract implementable app concepts from research papers. Respond with ONLY a single sentence describing the app to build. No explanation.',
        `Read this research paper text and extract ONE specific, implementable concept that could be turned into an interactive web application or tool.

Paper text:
${text.substring(0, 6000)}

Respond with ONLY a single sentence. Example format:
"An interactive visualization of [method name] that lets users [action] and see [result]"

Be specific and practical. The app must be buildable as a single HTML file.`,
        { temperature: 0.7 }
      );

      const cleaned = concept.replace(/^["']|["']$/g, '').trim();
      setExtractedConcept(cleaned);
      setIsExtracting(false);
      onGenerate(cleaned);
    } catch (err) {
      console.error('Paper extraction failed:', err);
      setIsExtracting(false);
    }
  };

  const handleFetchArxiv = async () => {
    if (!arxivUrl.trim()) return;
    setIsExtracting(true);

    try {
      const match = arxivUrl.match(/(\d{4}\.\d{4,5})/);
      if (!match) {
        alert('Please enter a valid arxiv URL (e.g., https://arxiv.org/abs/2401.12345)');
        setIsExtracting(false);
        return;
      }

      const concept = await callGLM(
        'You extract implementable app concepts from research papers. Respond with ONLY a single sentence describing the app to build. No explanation.',
        `The user wants to build an interactive web app based on arxiv paper ${arxivUrl} (ID: ${match[1]}).

Suggest ONE specific implementable concept that could be turned into an interactive web application. Think about what visualization, tool, or demo would represent common ML/AI paper concepts.

Respond with ONLY a single sentence. Example:
"An interactive visualization of attention mechanisms that lets users see how different heads focus on different parts of input text"`,
        { temperature: 0.7 }
      );

      const cleaned = concept.replace(/^["']|["']$/g, '').trim();
      setExtractedConcept(cleaned);
      setPaperText(`[From arxiv: ${arxivUrl}]\n\nExtracted concept: ${cleaned}`);
      setIsExtracting(false);
      onGenerate(cleaned);
    } catch (err) {
      console.error('Arxiv extraction failed:', err);
      setIsExtracting(false);
    }
  };

  return (
    <div className="paper-input">
      <div className="paper-content">
        <button className="back-btn" onClick={onBack}>← Back to text input</button>

        <h2 className="paper-title">
          <span className="paper-icon">📄</span>
          Paper → Evolved Implementations
        </h2>
        <p className="paper-desc">
          Paste a paper abstract or full text. GLM 5.1 extracts the core concept
          and evolves 9 diverse implementations as working apps.
        </p>

        {/* Arxiv URL input */}
        <div className="arxiv-section">
          <label className="section-label">Option 1: Arxiv URL</label>
          <div className="arxiv-row">
            <input
              type="text"
              className="arxiv-input"
              value={arxivUrl}
              onChange={e => setArxivUrl(e.target.value)}
              placeholder="https://arxiv.org/abs/2401.12345"
            />
            <button
              className="fetch-btn"
              onClick={handleFetchArxiv}
              disabled={!arxivUrl.trim() || isExtracting}
            >
              {isExtracting ? '...' : 'Extract & Evolve'}
            </button>
          </div>
        </div>

        <div className="divider">
          <span>or</span>
        </div>

        {/* Paper text input */}
        <div className="text-section">
          <label className="section-label">Option 2: Paste paper text</label>
          <textarea
            className="paper-textarea"
            value={paperText}
            onChange={e => setPaperText(e.target.value)}
            placeholder="Paste the paper abstract, introduction, or method section here...&#10;&#10;The more context you provide, the better the extracted concept will be."
            rows={8}
          />
          <button
            className="extract-btn"
            onClick={handleExtractAndGenerate}
            disabled={paperText.trim().length < 50 || isExtracting}
          >
            {isExtracting ? (
              <>
                <span className="spinner" /> Extracting concept...
              </>
            ) : (
              <>
                <span>◆</span> Extract & Evolve
              </>
            )}
          </button>
        </div>

        {extractedConcept && (
          <div className="extracted-box">
            <span className="extracted-label">Extracted concept:</span>
            <span className="extracted-text">{extractedConcept}</span>
          </div>
        )}
      </div>

      <style>{`
        .paper-input {
          flex: 1;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: var(--space-2xl) var(--space-xl);
          min-height: calc(100vh - 56px);
        }

        .paper-content {
          max-width: 620px;
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: var(--space-lg);
        }

        .back-btn {
          align-self: flex-start;
          background: none;
          border: none;
          color: var(--text-muted);
          font-family: var(--font-mono);
          font-size: 12px;
          cursor: pointer;
          padding: 4px 0;
          transition: color 0.2s;
        }

        .back-btn:hover {
          color: var(--text-primary);
        }

        .paper-title {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 28px;
          color: var(--text-primary);
          display: flex;
          align-items: center;
          gap: var(--space-sm);
        }

        .paper-icon {
          font-size: 24px;
        }

        .paper-desc {
          color: var(--text-secondary);
          font-size: 14px;
          line-height: 1.6;
        }

        .section-label {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: var(--space-xs);
          display: block;
        }

        .arxiv-section, .text-section {
          display: flex;
          flex-direction: column;
          gap: var(--space-sm);
        }

        .arxiv-row {
          display: flex;
          gap: var(--space-sm);
        }

        .arxiv-input {
          flex: 1;
          padding: var(--space-md);
          background: var(--bg-card);
          border: 1px solid #222;
          border-radius: var(--radius-md);
          color: var(--text-primary);
          font-family: var(--font-mono);
          font-size: 13px;
          outline: none;
          transition: border-color 0.3s;
        }

        .arxiv-input:focus {
          border-color: var(--accent-cyan);
        }

        .fetch-btn {
          padding: var(--space-md) var(--space-lg);
          background: var(--gradient-cool);
          color: var(--bg-primary);
          border: none;
          border-radius: var(--radius-md);
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 13px;
          cursor: pointer;
          white-space: nowrap;
          transition: transform 0.2s;
        }

        .fetch-btn:hover:not(:disabled) {
          transform: scale(1.03);
        }

        .fetch-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .divider {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          color: var(--text-muted);
          font-family: var(--font-mono);
          font-size: 11px;
        }

        .divider::before, .divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #222;
        }

        .paper-textarea {
          width: 100%;
          padding: var(--space-md);
          background: var(--bg-card);
          border: 1px solid #222;
          border-radius: var(--radius-md);
          color: var(--text-primary);
          font-family: var(--font-body);
          font-size: 14px;
          line-height: 1.6;
          outline: none;
          resize: vertical;
          transition: border-color 0.3s;
        }

        .paper-textarea:focus {
          border-color: var(--accent-green);
        }

        .paper-textarea::placeholder {
          color: var(--text-muted);
        }

        .extract-btn {
          align-self: flex-end;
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
          font-size: 14px;
          cursor: pointer;
          transition: transform 0.2s;
        }

        .extract-btn:hover:not(:disabled) {
          transform: scale(1.03);
        }

        .extract-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(0,0,0,0.2);
          border-top-color: var(--bg-primary);
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          display: inline-block;
        }

        .extracted-box {
          padding: var(--space-md);
          background: rgba(0, 255, 135, 0.05);
          border: 1px solid rgba(0, 255, 135, 0.2);
          border-radius: var(--radius-md);
          display: flex;
          flex-direction: column;
          gap: var(--space-xs);
        }

        .extracted-label {
          font-family: var(--font-mono);
          font-size: 10px;
          color: var(--accent-green);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .extracted-text {
          font-size: 14px;
          color: var(--text-primary);
          line-height: 1.5;
        }
      `}</style>
    </div>
  );
}
