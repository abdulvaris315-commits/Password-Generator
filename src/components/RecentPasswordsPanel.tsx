import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Copy, History, Trash2 } from 'lucide-react';
import type { HistoryEntry, PasswordMode } from '../utils/passwordEngine';

interface RecentPasswordsPanelProps {
  entries: HistoryEntry[];
  onCopy: (value: string) => Promise<boolean>;
  onClearHistory: () => void;
}

const MODE_DISPLAY: Record<PasswordMode, string> = {
  simple: 'Simple',
  intermediate: 'Intermediate',
  complex: 'Complex',
  batch: 'Comma-Separated',
};

function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 10) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  return `${diffHr}h ago`;
}

export function RecentPasswordsPanel({
  entries,
  onCopy,
  onClearHistory,
}: RecentPasswordsPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (entry: HistoryEntry) => {
    const ok = await onCopy(entry.value);
    if (ok) {
      setCopiedId(entry.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === entry.id ? null : current));
      }, 1600);
    }
  };

  return (
    <aside
      aria-labelledby="recent-passwords-heading"
      className="glass-panel flex flex-col rounded-3xl p-5 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <h2
            id="recent-passwords-heading"
            className="text-base font-semibold tracking-[-0.015em] text-slate-900"
          >
            Recent Passwords
          </h2>
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-500 transition-colors hover:bg-white/75 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="rounded-2xl bg-white/40 px-4 py-8 text-center text-xs text-slate-500 ring-1 ring-slate-900/[0.04]">
          Passwords generated during this session appear here so you never lose
          a previous copy.
        </div>
      ) : (
        <div className="max-h-[460px] divide-y divide-slate-900/[0.06] overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {entries.map((entry) => {
              const isCopied = copiedId === entry.id;
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate font-mono text-sm font-medium text-slate-900"
                      title={entry.value}
                    >
                      {entry.value}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-500 tabular-nums">
                      <span>{MODE_DISPLAY[entry.mode]}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {entry.isBatch
                          ? `${entry.batchCount ?? 0} items`
                          : `${entry.value.length} chars`}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatRelativeTime(entry.createdAt)}</span>
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleCopy(entry)}
                    aria-label={`Copy ${entry.isBatch ? 'password list' : 'password'}`}
                    className={`flex min-h-[38px] min-w-[74px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] whitespace-nowrap ${
                      isCopied
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white/75 text-slate-700 ring-1 ring-slate-900/[0.07] hover:bg-white hover:text-slate-950'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </motion.button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <p className="mt-4 border-t border-slate-900/[0.06] pt-3 text-[11px] leading-relaxed text-slate-500">
        Stored locally in this browser session only. Nothing is sent over the
        network.
      </p>
    </aside>
  );
}
