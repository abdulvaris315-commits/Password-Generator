import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { KeyRound } from 'lucide-react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { ModeTabs } from './components/ModeTabs';
import { PasswordOutputCard } from './components/PasswordOutputCard';
import { BatchOutputCard } from './components/BatchOutputCard';
import { GeneratorControls } from './components/GeneratorControls';
import { SmartNeedsPanel } from './components/SmartNeedsPanel';
import { RecentPasswordsPanel } from './components/RecentPasswordsPanel';
import {
  DEFAULT_OPTIONS,
  analyzePassword,
  generateBatchPasswords,
  generateSinglePassword,
  parseCustomNeeds,
  type GeneratorOptions,
  type HistoryEntry,
  type PasswordMode,
  type StrengthMode,
  type SuggestionChipId,
} from './utils/passwordEngine';

const SESSION_HISTORY_KEY = 'glasskey_session_history_v1';
const MAX_HISTORY_ITEMS = 12;

function loadSessionHistory(): HistoryEntry[] {
  try {
    const raw = window.sessionStorage.getItem(SESSION_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY_ITEMS) : [];
  } catch {
    return [];
  }
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function App() {
  const [activeMode, setActiveMode] = useState<PasswordMode>('intermediate');
  const [options, setOptions] = useState<GeneratorOptions>(DEFAULT_OPTIONS);
  const [customPrompt, setCustomPrompt] = useState('');
  const [activeChips, setActiveChips] = useState<SuggestionChipId[]>([]);

  const parsedNeeds = useMemo(
    () => parseCustomNeeds(customPrompt, activeChips),
    [customPrompt, activeChips]
  );

  // Initial passwords generated immediately with zero latency
  const [singlePassword, setSinglePassword] = useState<string>(() =>
    generateSinglePassword('intermediate', DEFAULT_OPTIONS, parseCustomNeeds('', []))
  );
  const [batchPasswords, setBatchPasswords] = useState<string[]>(() =>
    generateBatchPasswords(
      DEFAULT_OPTIONS.batchCount,
      DEFAULT_OPTIONS.batchStrength,
      DEFAULT_OPTIONS,
      parseCustomNeeds('', [])
    )
  );

  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    const saved = loadSessionHistory();
    return saved;
  });

  // Track initial mount so we seed session history with the very first generated password if empty
  const seededRef = useRef(false);

  const pushHistory = useCallback((entry: Omit<HistoryEntry, 'id' | 'createdAt'>) => {
    setHistory((prev) => {
      // Avoid duplicating identical consecutive entries
      if (prev.length > 0 && prev[0].value === entry.value) {
        return prev;
      }
      const next: HistoryEntry = {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: Date.now(),
      };
      return [next, ...prev].slice(0, MAX_HISTORY_ITEMS);
    });
  }, []);

  useEffect(() => {
    if (!seededRef.current) {
      seededRef.current = true;
      if (history.length === 0 && singlePassword) {
        pushHistory({
          value: singlePassword,
          mode: 'intermediate',
          strengthMode: 'intermediate',
          isBatch: false,
          appliedRules: [],
        });
      }
    }
  }, [history.length, pushHistory, singlePassword]);

  // Persist history to sessionStorage
  useEffect(() => {
    try {
      window.sessionStorage.setItem(SESSION_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota issues
    }
  }, [history]);

  const runGeneration = useCallback(
    (
      mode: PasswordMode,
      nextOptions: GeneratorOptions,
      nextNeeds: ReturnType<typeof parseCustomNeeds>,
      recordHistory = true
    ) => {
      if (mode === 'batch') {
        const list = generateBatchPasswords(
          nextOptions.batchCount,
          nextOptions.batchStrength,
          nextOptions,
          nextNeeds
        );
        setBatchPasswords(list);
        if (recordHistory) {
          pushHistory({
            value: list.join(', '),
            mode: 'batch',
            strengthMode: nextOptions.batchStrength,
            isBatch: true,
            batchCount: list.length,
            appliedRules: nextNeeds.activeSummaries,
          });
        }
      } else {
        const pwd = generateSinglePassword(mode, nextOptions, nextNeeds);
        setSinglePassword(pwd);
        if (recordHistory) {
          pushHistory({
            value: pwd,
            mode,
            strengthMode: mode,
            isBatch: false,
            appliedRules: nextNeeds.activeSummaries,
          });
        }
      }
    },
    [pushHistory]
  );

  const handleModeChange = (nextMode: PasswordMode) => {
    setActiveMode(nextMode);
    runGeneration(nextMode, options, parsedNeeds, true);
  };

  const handleUpdateOptions = (patch: Partial<GeneratorOptions>) => {
    const nextOptions = { ...options, ...patch };
    setOptions(nextOptions);
    runGeneration(activeMode, nextOptions, parsedNeeds, true);
  };

  const handleToggleChip = (chipId: SuggestionChipId) => {
    const nextChips = activeChips.includes(chipId)
      ? activeChips.filter((id) => id !== chipId)
      : [...activeChips, chipId];
    setActiveChips(nextChips);

    // Immediately regenerate with updated chip preferences
    const nextPrompt =
      chipId === 'include-word-year' &&
      !activeChips.includes(chipId) &&
      !customPrompt.trim()
        ? 'include "nova" and 2026'
        : customPrompt;

    const nextNeeds = parseCustomNeeds(nextPrompt, nextChips);
    runGeneration(activeMode, options, nextNeeds, true);
  };

  const handleSmartGenerate = () => {
    const freshNeeds = parseCustomNeeds(customPrompt, activeChips);
    runGeneration(activeMode, options, freshNeeds, true);
  };

  const handleClearNeeds = () => {
    setCustomPrompt('');
    setActiveChips([]);
    const clearedNeeds = parseCustomNeeds('', []);
    runGeneration(activeMode, options, clearedNeeds, true);
  };

  const handleRegenerate = () => {
    runGeneration(activeMode, options, parsedNeeds, true);
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      window.sessionStorage.removeItem(SESSION_HISTORY_KEY);
    } catch {
      // Ignore
    }
  };

  const activeStrengthMode: StrengthMode =
    activeMode === 'batch' ? options.batchStrength : activeMode;

  const analysis = useMemo(
    () =>
      analyzePassword(singlePassword, {
        isWordStyle:
          activeMode === 'simple' &&
          options.simpleStyle === 'words' &&
          !parsedNeeds.pinStyle,
        isPin: parsedNeeds.pinStyle,
      }),
    [singlePassword, activeMode, options.simpleStyle, parsedNeeds.pinStyle]
  );

  return (
    <div className="relative min-h-screen text-slate-900">
      <AmbientBackdrop />

      {/* Clean single-row header */}
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 pt-6 pb-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <span className="glass-thumb-pill flex h-9 w-9 items-center justify-center rounded-xl text-[#0071E3]">
            <KeyRound className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-[-0.025em] text-slate-950">
            GlassKey
          </span>
        </div>

        <nav
          aria-label="Quick mode jump"
          className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex"
        >
          {(
            [
              { id: 'simple', label: 'Simple' },
              { id: 'intermediate', label: 'Intermediate' },
              { id: 'complex', label: 'Complex' },
              { id: 'batch', label: 'Comma-Separated' },
            ] as { id: PasswordMode; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleModeChange(item.id)}
              className={`cursor-pointer border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                activeMode === item.id
                  ? 'border-[#0071E3] text-slate-950'
                  : 'border-transparent hover:text-slate-950'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={handleRegenerate}
          className="min-h-[40px] cursor-pointer rounded-xl bg-white/80 px-4 py-2 text-xs font-semibold text-slate-900 ring-1 ring-slate-900/[0.08] shadow-xs backdrop-blur-md transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] whitespace-nowrap shrink-0"
        >
          New Password
        </motion.button>
      </header>

      {/* Main responsive 2-column desktop / stacked mobile workspace */}
      <main className="mx-auto max-w-6xl px-4 pt-3 pb-16 sm:px-6 lg:px-8">
        <div className="mb-7 max-w-2xl">
          <h1
            className="text-3xl font-bold tracking-[-0.03em] text-slate-950 sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Cryptographic passwords tailored to how you actually use them.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
            Switch effortlessly between memorable phrases, balanced keys,
            high-entropy strings, or comma-separated batches—shaped by your
            custom rules.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Primary Generator Workspace (8 columns on desktop) */}
          <div className="space-y-6 lg:col-span-8">
            <section
              aria-label="Password generator workspace"
              className="glass-panel rounded-3xl p-5 sm:p-7"
            >
              <ModeTabs activeMode={activeMode} onChange={handleModeChange} />

              <div className="mt-6">
                <AnimatePresence mode="wait" initial={false}>
                  {activeMode === 'batch' ? (
                    <motion.div
                      key="batch-view"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <BatchOutputCard
                        passwords={batchPasswords}
                        batchCount={options.batchCount}
                        batchStrength={options.batchStrength}
                        activeRuleSummaries={parsedNeeds.activeSummaries}
                        onCountChange={(batchCount) =>
                          handleUpdateOptions({ batchCount })
                        }
                        onStrengthChange={(batchStrength) =>
                          handleUpdateOptions({ batchStrength })
                        }
                        onRegenerate={handleRegenerate}
                        onCopy={copyTextToClipboard}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key={activeMode}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-6"
                    >
                      <PasswordOutputCard
                        password={singlePassword}
                        mode={activeStrengthMode}
                        analysis={analysis}
                        activeRuleSummaries={parsedNeeds.activeSummaries}
                        onRegenerate={handleRegenerate}
                        onCopy={copyTextToClipboard}
                      />

                      <GeneratorControls
                        mode={activeStrengthMode}
                        options={options}
                        parsedNeeds={parsedNeeds}
                        onUpdateOptions={handleUpdateOptions}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </section>

            {/* Suggest Your Needs / Smart Prompt Panel */}
            <SmartNeedsPanel
              promptValue={customPrompt}
              activeChips={activeChips}
              parsedNeeds={parsedNeeds}
              onPromptChange={setCustomPrompt}
              onToggleChip={handleToggleChip}
              onSmartGenerate={handleSmartGenerate}
              onClearNeeds={handleClearNeeds}
            />
          </div>

          {/* Right Sidebar: Compact Recent Passwords History (4 columns on desktop) */}
          <div className="lg:sticky lg:top-6 lg:col-span-4">
            <RecentPasswordsPanel
              entries={history}
              onCopy={copyTextToClipboard}
              onClearHistory={handleClearHistory}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
