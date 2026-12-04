import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Copy, RefreshCw } from 'lucide-react';
import type { StrengthMode } from '../utils/passwordEngine';

interface BatchOutputCardProps {
  passwords: string[];
  batchCount: number;
  batchStrength: StrengthMode;
  activeRuleSummaries: string[];
  onCountChange: (count: number) => void;
  onStrengthChange: (strength: StrengthMode) => void;
  onRegenerate: () => void;
  onCopy: (value: string) => Promise<boolean>;
}

const COUNT_PRESETS = [3, 5, 10, 15];
const STRENGTH_OPTIONS: { id: StrengthMode; label: string }[] = [
  { id: 'simple', label: 'Simple' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'complex', label: 'Complex' },
];

export function BatchOutputCard({
  passwords,
  batchCount,
  batchStrength,
  activeRuleSummaries,
  onCountChange,
  onStrengthChange,
  onRegenerate,
  onCopy,
}: BatchOutputCardProps) {
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [spinCount, setSpinCount] = useState(0);

  const commaSeparatedString = passwords.join(', ');

  const handleCopyAll = async () => {
    const ok = await onCopy(commaSeparatedString);
    if (ok) {
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 1800);
    }
  };

  const handleCopySingle = async (pwd: string, index: number) => {
    const ok = await onCopy(pwd);
    if (ok) {
      setCopiedIndex(index);
      window.setTimeout(() => {
        setCopiedIndex((prev) => (prev === index ? null : prev));
      }, 1500);
    }
  };

  const handleRegenerate = () => {
    setSpinCount((c) => c + 1);
    onRegenerate();
  };

  return (
    <div className="space-y-5">
      {/* Batch settings row: Count & Strength Level */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-slate-600">
            Quantity
          </span>
          <div className="glass-track inline-flex items-center gap-1 rounded-xl p-1">
            {COUNT_PRESETS.map((count) => {
              const active = batchCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => onCountChange(count)}
                  className={`min-h-[38px] min-w-[44px] cursor-pointer rounded-lg px-3 text-xs font-semibold tabular-nums transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {count}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-slate-600">
            Strength Level
          </span>
          <div className="glass-track inline-flex items-center gap-1 rounded-xl p-1">
            {STRENGTH_OPTIONS.map((opt) => {
              const active = batchStrength === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onStrengthChange(opt.id)}
                  className={`min-h-[38px] cursor-pointer rounded-lg px-3 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Prominent Comma-Separated Output */}
      <div className="rounded-2xl bg-white/60 p-5 ring-1 ring-slate-900/[0.06] backdrop-blur-md sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-700">
            Comma-Separated List · {passwords.length} passwords
          </span>
          {activeRuleSummaries.length > 0 && (
            <span className="truncate text-slate-500">
              Tailored: {activeRuleSummaries.join(' · ')}
            </span>
          )}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={commaSeparatedString}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="max-h-44 overflow-y-auto rounded-xl bg-slate-900/[0.03] px-4 py-3.5 font-mono text-sm leading-relaxed text-slate-900 break-all select-all sm:text-[15px]"
            aria-live="polite"
            aria-label="Generated comma-separated password list"
          >
            {commaSeparatedString}
          </motion.div>
        </AnimatePresence>

        {/* Action buttons */}
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleRegenerate}
            className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/85 px-4 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-900/[0.08] shadow-xs transition-colors duration-150 hover:bg-white hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] whitespace-nowrap shrink-0"
          >
            <motion.span
              animate={{ rotate: spinCount * 180 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className="inline-flex"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </motion.span>
            Regenerate List
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleCopyAll}
            className={`flex min-h-[44px] min-w-[132px] cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2 whitespace-nowrap shrink-0 ${
              copiedAll
                ? 'bg-emerald-600 hover:bg-emerald-600'
                : 'bg-[#0071E3] hover:bg-[#0062C8]'
            }`}
          >
            {copiedAll ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                Copied All
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy All
              </>
            )}
          </motion.button>
        </div>
      </div>

      {/* Individual quick-copy rows separated cleanly by hairline dividers */}
      <div className="divide-y divide-slate-900/[0.06] border-t border-slate-900/[0.06] pt-1">
        {passwords.map((pwd, idx) => {
          const isItemCopied = copiedIndex === idx;
          return (
            <div
              key={`${idx}-${pwd}`}
              className="flex items-center justify-between gap-3 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="w-5 shrink-0 font-mono text-xs text-slate-400 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="truncate font-mono text-sm text-slate-800 select-all">
                  {pwd}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopySingle(pwd, idx)}
                className="flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-white/75 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] whitespace-nowrap"
              >
                {isItemCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
