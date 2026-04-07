import React, { useState, useCallback, useRef, useEffect } from 'react';
import Header from './components/Header.jsx';
import LandingInput from './components/LandingInput.jsx';
import PaperInput from './components/PaperInput.jsx';
import EvolutionGrid from './components/EvolutionGrid.jsx';
import AppPreview from './components/AppPreview.jsx';
import { setConfig, getConfig, loadSavedConfig } from './engine/glm-client.js';
import {
  createArchive,
  illuminateArchive,
  evolveFromFavorite,
  regenerateCell,
  crossoverFromPair,
  GRID_SIZE,
  getCellLabel,
} from './engine/qd-engine.js';
import './App.css';

export default function App() {
  const [phase, setPhase] = useState('setup'); // 'setup' | 'landing' | 'paper' | 'generating' | 'exploring' | 'evolving'
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [selectedBackend, setSelectedBackend] = useState('openrouter');
  const [appDescription, setAppDescription] = useState('');
  const [archive, setArchive] = useState(createArchive);
  const [filledCount, setFilledCount] = useState(0);
  const [selectedCell, setSelectedCell] = useState(null);
  const [previewCell, setPreviewCell] = useState(null);
  const [crossoverMode, setCrossoverMode] = useState(false);
  const [crossoverCells, setCrossoverCells] = useState([]); // [{row,col}, {row,col}]
  const [generation, setGeneration] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const archiveRef = useRef(createArchive());

  // Load saved config on mount
  useEffect(() => {
    const hasSaved = loadSavedConfig();
    if (hasSaved && getConfig().backend !== 'none') {
      setPhase('landing');
    }
  }, []);

  const handleSaveConfig = useCallback(() => {
    if (selectedBackend === 'puter') {
      setConfig('puter', '');
    } else if (apiKeyInput.trim()) {
      setConfig(selectedBackend, apiKeyInput.trim());
    } else {
      return; // need a key for openrouter/zai
    }
    setPhase('landing');
    setShowSettings(false);
  }, [selectedBackend, apiKeyInput]);

  // Start generating the initial population
  const handleGenerate = useCallback(async (description) => {
    setAppDescription(description);
    setPhase('generating');
    setFilledCount(0);
    setGeneration(0);
    setSelectedCell(null);
    setPreviewCell(null);
    setStatusMsg('Seeding the design space...');
    archiveRef.current = createArchive();
    setArchive(createArchive());

    const messages = [
      'Exploring minimal × playful...',
      'Crafting professional variants...',
      'Pushing experimental boundaries...',
      'Filling the archive...',
      'Discovering diverse solutions...',
      'Evolving the population...',
      'Mapping the design space...',
      'Almost there...',
      'Polishing the last variant...',
    ];

    let count = 0;
    const onCellFilled = (row, col, entry) => {
      count++;
      archiveRef.current[row][col] = entry;
      setArchive(prev => {
        const next = prev.map(r => [...r]);
        next[row][col] = entry;
        return next;
      });
      setFilledCount(count);
      setStatusMsg(messages[Math.min(count - 1, messages.length - 1)]);
    };

    try {
      const result = await illuminateArchive(description, onCellFilled);
      archiveRef.current = result;
      setArchive(result);
      setPhase('exploring');
      setStatusMsg('');
    } catch (err) {
      console.error('Illumination failed:', err);
      setPhase('exploring');
      setStatusMsg('Some variants failed to generate. Click cells to regenerate.');
    }
  }, []);

  // Evolve from a selected favorite
  const handleEvolve = useCallback(async (row, col) => {
    setPhase('evolving');
    setSelectedCell({ row, col });
    const label = getCellLabel(row, col);
    setStatusMsg(`Evolving from ${label.shortLabel}...`);

    let count = 0;
    const onCellUpdated = (r, c, entry) => {
      count++;
      archiveRef.current[r][c] = entry;
      setArchive(prev => {
        const next = prev.map(row => [...row]);
        next[r][c] = entry;
        return next;
      });
      setStatusMsg(`Mutating variants... (${count}/8)`);
    };

    try {
      const result = await evolveFromFavorite(
        archiveRef.current, row, col, appDescription, onCellUpdated
      );
      archiveRef.current = result;
      setArchive(result);
      setGeneration(g => g + 1);
      setPhase('exploring');
      setStatusMsg('');
    } catch (err) {
      console.error('Evolution failed:', err);
      setPhase('exploring');
      setStatusMsg('Evolution encountered errors. Some cells may not have updated.');
    }
  }, [appDescription]);

  // Regenerate a single cell
  const handleRegenerate = useCallback(async (row, col) => {
    setStatusMsg(`Regenerating ${getCellLabel(row, col).shortLabel}...`);
    const onUpdate = (r, c, entry) => {
      archiveRef.current[r][c] = entry;
      setArchive(prev => {
        const next = prev.map(row => [...row]);
        next[r][c] = entry;
        return next;
      });
    };
    await regenerateCell(archiveRef.current, row, col, appDescription, onUpdate);
    setStatusMsg('');
  }, [appDescription]);

  // Crossover mode — select two cells to combine
  const handleStartCrossover = useCallback(() => {
    setCrossoverMode(true);
    setCrossoverCells([]);
    setStatusMsg('🧬 Crossover mode: click TWO cells to combine (design from 1st, features from 2nd)');
  }, []);

  const handleCrossoverSelect = useCallback(async (row, col) => {
    if (!crossoverMode) return;

    const newSelection = [...crossoverCells, { row, col }];
    setCrossoverCells(newSelection);

    if (newSelection.length === 1) {
      const label = getCellLabel(row, col);
      setStatusMsg(`🧬 Design donor: ${label.shortLabel} — now click the FEATURE donor`);
    } else if (newSelection.length === 2) {
      const labelA = getCellLabel(newSelection[0].row, newSelection[0].col);
      const labelB = getCellLabel(newSelection[1].row, newSelection[1].col);
      setCrossoverMode(false);
      setPhase('evolving');
      setStatusMsg(`🧬 Crossing ${labelA.shortLabel} (design) × ${labelB.shortLabel} (features)...`);

      let count = 0;
      const onCellUpdated = (r, c, entry) => {
        count++;
        archiveRef.current[r][c] = entry;
        setArchive(prev => {
          const next = prev.map(row => [...row]);
          next[r][c] = entry;
          return next;
        });
        setStatusMsg(`🧬 Crossover children: ${count}/7 generated...`);
      };

      try {
        const result = await crossoverFromPair(
          archiveRef.current, newSelection[0], newSelection[1], appDescription, onCellUpdated
        );
        archiveRef.current = result;
        setArchive(result);
        setGeneration(g => g + 1);
        setPhase('exploring');
        setStatusMsg('');
      } catch (err) {
        console.error('Crossover failed:', err);
        setPhase('exploring');
        setStatusMsg('Crossover encountered errors.');
      }
      setCrossoverCells([]);
    }
  }, [crossoverMode, crossoverCells, appDescription]);

  const handleCancelCrossover = useCallback(() => {
    setCrossoverMode(false);
    setCrossoverCells([]);
    setStatusMsg('');
  }, []);

  // Open preview
  const handlePreview = useCallback((row, col) => {
    setPreviewCell({ row, col });
  }, []);

  // Close preview
  const handleClosePreview = useCallback(() => {
    setPreviewCell(null);
  }, []);

  // Go back to landing
  const handleReset = useCallback(() => {
    setPhase('landing');
    setAppDescription('');
    setArchive(createArchive());
    setFilledCount(0);
    setSelectedCell(null);
    setPreviewCell(null);
    setGeneration(0);
    setStatusMsg('');
    archiveRef.current = createArchive();
  }, []);

  const totalCells = GRID_SIZE.rows * GRID_SIZE.cols;

  return (
    <div className="app-container">
      <Header
        phase={phase}
        appDescription={appDescription}
        generation={generation}
        onReset={handleReset}
        onSettings={() => setShowSettings(!showSettings)}
      />

      {/* API Settings Panel */}
      {(phase === 'setup' || showSettings) && (
        <div className="settings-panel">
          <div className="settings-inner">
            <p className="settings-title">{phase === 'setup' ? 'Welcome to EvolvApp — set up your API' : 'API Settings'}</p>
            <p className="settings-desc">
              Choose how EvolvApp connects to GLM. OpenRouter is recommended (works globally, free credits on signup).
            </p>

            <div className="backend-options">
              <label className={`backend-opt ${selectedBackend === 'openrouter' ? 'active' : ''}`}>
                <input type="radio" name="backend" value="openrouter" checked={selectedBackend === 'openrouter'} onChange={e => setSelectedBackend(e.target.value)} />
                <div>
                  <strong>OpenRouter</strong> — recommended
                  <span>Free credits on signup. Has GLM-4-Plus. Global.</span>
                  <span><a href="https://openrouter.ai/keys" target="_blank" rel="noopener">Get free key →</a></span>
                </div>
              </label>
              <label className={`backend-opt ${selectedBackend === 'zai' ? 'active' : ''}`}>
                <input type="radio" name="backend" value="zai" checked={selectedBackend === 'zai'} onChange={e => setSelectedBackend(e.target.value)} />
                <div>
                  <strong>Z.ai Direct</strong>
                  <span>BigModel API. Free credits on signup.</span>
                  <span><a href="https://open.bigmodel.cn" target="_blank" rel="noopener">Get free key →</a></span>
                </div>
              </label>
              <label className={`backend-opt ${selectedBackend === 'puter' ? 'active' : ''}`}>
                <input type="radio" name="backend" value="puter" checked={selectedBackend === 'puter'} onChange={e => setSelectedBackend(e.target.value)} />
                <div>
                  <strong>Puter.js</strong> — no key needed
                  <span>Free but unreliable. May require Puter login.</span>
                </div>
              </label>
            </div>

            {selectedBackend !== 'puter' && (
              <div className="settings-row">
                <input
                  type="password"
                  className="settings-input"
                  placeholder={selectedBackend === 'openrouter' ? 'sk-or-v1-...' : 'your-bigmodel-api-key'}
                  value={apiKeyInput}
                  onChange={e => setApiKeyInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSaveConfig()}
                />
              </div>
            )}

            <button
              className="settings-btn"
              onClick={handleSaveConfig}
              disabled={selectedBackend !== 'puter' && !apiKeyInput.trim()}
              style={{marginTop: '12px'}}
            >
              {phase === 'setup' ? 'Start Building' : 'Save & Close'}
            </button>
          </div>
        </div>
      )}

      {phase === 'landing' && (
        <LandingInput
          onGenerate={handleGenerate}
          onSwitchToPaper={() => setPhase('paper')}
        />
      )}

      {phase === 'paper' && (
        <PaperInput
          onGenerate={handleGenerate}
          onBack={() => setPhase('landing')}
        />
      )}

      {(phase === 'generating' || phase === 'exploring' || phase === 'evolving') && (
        <>
          <div className="status-bar">
            {phase === 'generating' && (
              <div className="progress-section">
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${(filledCount / totalCells) * 100}%` }}
                  />
                </div>
                <span className="progress-text">
                  {filledCount}/{totalCells} niches filled
                </span>
              </div>
            )}
            {statusMsg && <span className="status-message">{statusMsg}</span>}
            {phase === 'exploring' && !crossoverMode && (
              <span className="status-hint">
                Click to preview • ⚡ Evolve • 🧬 Crossover
                <button className="crossover-btn" onClick={handleStartCrossover}>
                  🧬 Crossover
                </button>
              </span>
            )}
            {crossoverMode && (
              <span className="status-hint">
                <button className="crossover-cancel" onClick={handleCancelCrossover}>
                  Cancel crossover
                </button>
              </span>
            )}
          </div>

          <EvolutionGrid
            archive={archive}
            selectedCell={selectedCell}
            crossoverMode={crossoverMode}
            crossoverCells={crossoverCells}
            phase={phase}
            onPreview={crossoverMode ? handleCrossoverSelect : handlePreview}
            onEvolve={handleEvolve}
            onRegenerate={handleRegenerate}
            onCrossoverSelect={handleCrossoverSelect}
          />
        </>
      )}

      {previewCell && archive[previewCell.row]?.[previewCell.col] && (
        <AppPreview
          entry={archive[previewCell.row][previewCell.col]}
          cellLabel={getCellLabel(previewCell.row, previewCell.col)}
          onClose={handleClosePreview}
          onEvolve={() => {
            handleClosePreview();
            handleEvolve(previewCell.row, previewCell.col);
          }}
        />
      )}
    </div>
  );
}
