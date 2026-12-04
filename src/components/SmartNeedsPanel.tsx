import { useRef, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { Wand2, X } from 'lucide-react';
import {
  SUGGESTION_CHIPS,
  type ParsedNeeds,
  type SuggestionChipId,
} from '../utils/passwordEngine';

interface SmartNeedsPanelProps {
  promptValue: string;
  activeChips: SuggestionChipId[];
  parsedNeeds: ParsedNeeds;
  onPromptChange: (value: string) => void;
  onToggleChip: (chipId: SuggestionChipId) => void;
  onSmartGenerate: () => void;
  onClearNeeds: () => void;
}

export function SmartNeedsPanel({
  promptValue,
  activeChips,
  parsedNeeds,
  onPromptChange,
  onToggleChip,
  onSmartGenerate,
  onClearNeeds,
}: SmartNeedsPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSmartGenerate();
  };

  const handleChipClick = (chipId: SuggestionChipId) => {
    const isCurrentlyActive = activeChips.includes(chipId);
    onToggleChip(chipId);

    // If user clicks "Include word or year" and input has no word/year yet, focus and prefill a helpful editable example
    if (chipId === 'include-word-year' && !isCurrentlyActive) {
      if (!promptValue.trim()) {
        onPromptChange('include "nova" and 2026');
      }
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 30);
    }
  };

  const hasActiveCustomizations =
    promptValue.trim().length > 0 || activeChips.length > 0;

  return (
    <section
      aria-labelledby="smart-needs-heading"
      className="glass-panel rounded-3xl p-5 sm:p-6"
    >
      <div className="mb-3.5 flex items-baseline justify-between gap-3">
        <div>
          <h2
            id="smart-needs-heading"
            className="text-base font-semibold tracking-[-0.015em] text-slate-900"
          >
            Suggest Your Needs
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Describe custom rules in plain English or tap quick preferences to
            tailor any mode.
          </p>
        </div>

        {hasActiveCustomizations && (
          <button
            type="button"
            onClick={onClearNeeds}
            className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-slate-500 transition-colors hover:bg-white/70 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] whitespace-nowrap"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      {/* Custom prompt input + Smart Generate CTA */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={promptValue}
            onChange={(e) => onPromptChange(e.target.value)}
            placeholder='e.g. "easy to pronounce, include cedar and 2026, no ambiguous"'
            aria-label="Describe your custom password requirements"
            className="min-h-[46px] w-full rounded-xl bg-white/75 px-4 py-2.5 pr-9 text-sm text-slate-900 placeholder:text-slate-400 ring-1 ring-slate-900/[0.08] backdrop-blur-sm transition-all duration-150 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
          />
          {promptValue && (
            <button
              type="button"
              onClick={() => onPromptChange('')}
              aria-label="Clear prompt text"
              className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-900/[0.05] hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <motion.button
          type="submit"
          whileTap={{ scale: 0.96 }}
          className="flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2 whitespace-nowrap"
        >
          <Wand2 className="h-4 w-4" aria-hidden="true" />
          Smart Generate
        </motion.button>
      </form>

      {/* Interactive quick-tap suggestion controls */}
      <div
        className="mt-3.5 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Quick preference suggestions"
      >
        {SUGGESTION_CHIPS.map((chip) => {
          const isSelected = activeChips.includes(chip.id);
          return (
            <motion.button
              key={chip.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              aria-pressed={isSelected}
              title={chip.description}
              onClick={() => handleChipClick(chip.id)}
              className={`min-h-[38px] cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] whitespace-nowrap ${
                isSelected
                  ? 'bg-[#0071E3] text-white shadow-xs'
                  : 'bg-white/60 text-slate-700 ring-1 ring-slate-900/[0.07] hover:bg-white/90 hover:text-slate-950'
              }`}
            >
              {chip.label}
            </motion.button>
          );
        })}
      </div>

      {/* Quiet unboxed summary of parsed active rules */}
      {parsedNeeds.activeSummaries.length > 0 && (
        <div className="mt-4 border-t border-slate-900/[0.06] pt-3 text-xs text-slate-600">
          <span className="font-medium text-slate-800">Active rules:</span>{' '}
          <span>{parsedNeeds.activeSummaries.join(' · ')}</span>
        </div>
      )}
    </section>
  );
}
