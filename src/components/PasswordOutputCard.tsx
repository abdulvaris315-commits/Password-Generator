import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Copy, RefreshCw, ShieldCheck, ShieldAlert, Shield } from 'lucide-react';
import type { PasswordAnalysis, StrengthMode } from '../utils/passwordEngine';

interface PasswordOutputCardProps {
  password: string;
  mode: StrengthMode;
  analysis: PasswordAnalysis;
  activeRuleSummaries: string[];
  onRegenerate: () => void;
  onCopy: (value: string) => Promise<boolean>;
}

function renderTintedPassword(password: string) {
  return [...password].map((ch, idx) => {
    let colorClass = 'text-slate-900';
    if (ch >= '0' && ch <= '9') {
      colorClass = 'text-[#0060C7]';
    } else if (!((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z'))) {
      colorClass = 'text-[#5B47D6]';
    }
    return (
      <span key={`${idx}-${ch}`} className={colorClass}>
        {ch}
      </span>
    );
  });
}

const STRENGTH_STYLES: Record<
  PasswordAnalysis['score'],
  { barClass: string; textClass: string }
> = {
  1: { barClass: 'bg-rose-500', textClass: 'text-rose-700' },
  2: { barClass: 'bg-amber-500', textClass: 'text-amber-700' },
  3: { barClass: 'bg-sky-500', textClass: 'text-sky-700' },
  4: { barClass: 'bg-emerald-500', textClass: 'text-emerald-700' },
  5: { barClass: 'bg-[#0071E3]', textClass: 'text-[#005BB5]' },
};

const MODE_LABELS: Record<StrengthMode, string> = {
  simple: 'Simple & Memorable',
  intermediate: 'Intermediate Balance',
  complex: 'Complex High-Entropy',
};

export function PasswordOutputCard({
  password,
  mode,
  analysis,
  activeRuleSummaries,
  onRegenerate,
  onCopy,
}: PasswordOutputCardProps) {
  const [copied, setCopied] = useState(false);
  const [spinCount, setSpinCount] = useState(0);

  const handleCopy = async () => {
    const ok = await onCopy(password);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleRegenerate = () => {
    setSpinCount((c) => c + 1);
    onRegenerate();
  };

  const strengthStyle = STRENGTH_STYLES[analysis.score];

  return (
    <div className="space-y-5">
      {/* Top quiet header row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span className="font-medium text-slate-600">{MODE_LABELS[mode]}</span>
        {activeRuleSummaries.length > 0 ? (
          <span className="truncate text-slate-500">
            Tailored: {activeRuleSummaries.join(' · ')}
          </span>
        ) : (
          <span>Web Crypto CSPRNG</span>
        )}
      </div>

      {/* Prominent password display surface */}
      <div className="rounded-2xl bg-white/60 px-5 py-6 ring-1 ring-slate-900/[0.06] backdrop-blur-md sm:px-6 sm:py-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={password}
                initial={{ opacity: 0, y: 4, filter: 'blur(3px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -4, filter: 'blur(3px)' }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="font-mono text-2xl font-medium leading-snug tracking-[-0.02em] break-all select-all sm:text-[28px]"
                aria-live="polite"
                aria-label="Generated password"
              >
                {renderTintedPassword(password)}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Primary action buttons */}
          <div className="flex shrink-0 items-center gap-2.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={handleRegenerate}
              aria-label="Regenerate password"
              title="Regenerate password"
              className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/85 px-3.5 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-900/[0.08] shadow-xs transition-colors duration-150 hover:bg-white hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] whitespace-nowrap shrink-0"
            >
              <motion.span
                animate={{ rotate: spinCount * 180 }}
                transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                className="inline-flex"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              </motion.span>
              <span className="hidden sm:inline">Regenerate</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleCopy}
              className={`flex min-h-[44px] min-w-[112px] cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-2 whitespace-nowrap shrink-0 ${
                copied
                  ? 'bg-emerald-600 hover:bg-emerald-600'
                  : 'bg-[#0071E3] hover:bg-[#0062C8]'
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.span
                    key="copied"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.14 }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Copied
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.14 }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Strength meter & character composition indicator */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold">
            {analysis.score >= 4 ? (
              <ShieldCheck
                className={`h-4 w-4 ${strengthStyle.textClass}`}
                aria-hidden="true"
              />
            ) : analysis.score >= 3 ? (
              <Shield
                className={`h-4 w-4 ${strengthStyle.textClass}`}
                aria-hidden="true"
              />
            ) : (
              <ShieldAlert
                className={`h-4 w-4 ${strengthStyle.textClass}`}
                aria-hidden="true"
              />
            )}
            <span className={strengthStyle.textClass}>{analysis.level}</span>
            <span className="font-normal text-slate-400" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
              ~{analysis.entropyBits} bits
            </span>
            <span className="hidden font-normal text-slate-400 sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="hidden text-xs font-normal text-slate-500 sm:inline">
              Est. crack time: {analysis.crackEstimate}
            </span>
          </div>

          <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
            {analysis.length} chars
          </span>
        </div>

        {/* 5-segment iOS-style strength meter */}
        <div
          className="grid grid-cols-5 gap-1.5"
          role="progressbar"
          aria-label={`Password strength: ${analysis.level}`}
          aria-valuenow={analysis.score}
          aria-valuemin={1}
          aria-valuemax={5}
        >
          {[1, 2, 3, 4, 5].map((step) => {
            const filled = step <= analysis.score;
            return (
              <div
                key={step}
                className="h-1.5 overflow-hidden rounded-full bg-slate-900/[0.08]"
              >
                <motion.div
                  initial={false}
                  animate={{
                    scaleX: filled ? 1 : 0,
                    opacity: filled ? 1 : 0,
                  }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  style={{ originX: 0 }}
                  className={`h-full w-full rounded-full ${strengthStyle.barClass}`}
                />
              </div>
            );
          })}
        </div>

        {/* Clean unboxed composition breakdown (tabular numerals, typographic separators) */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-xs text-slate-500 tabular-nums">
          <span>
            <strong className="font-mono font-medium text-slate-800">
              {analysis.uppercase}
            </strong>{' '}
            uppercase
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-mono font-medium text-slate-800">
              {analysis.lowercase}
            </strong>{' '}
            lowercase
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-mono font-medium text-[#0060C7]">
              {analysis.numbers}
            </strong>{' '}
            numbers
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-mono font-medium text-[#5B47D6]">
              {analysis.symbols}
            </strong>{' '}
            symbols
          </span>
        </div>
      </div>
    </div>
  );
}
