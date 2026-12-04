import { motion } from 'motion/react';
import type { PasswordMode } from '../utils/passwordEngine';

interface ModeTabsProps {
  activeMode: PasswordMode;
  onChange: (mode: PasswordMode) => void;
}

const TABS: { id: PasswordMode; label: string; shortLabel: string }[] = [
  { id: 'simple', label: 'Simple', shortLabel: 'Simple' },
  { id: 'intermediate', label: 'Intermediate', shortLabel: 'Balanced' },
  { id: 'complex', label: 'Complex', shortLabel: 'Complex' },
  { id: 'batch', label: 'Comma-Separated', shortLabel: 'List' },
];

export function ModeTabs({ activeMode, onChange }: ModeTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Password generation mode"
      className="glass-track grid grid-cols-4 gap-1 rounded-2xl p-1.5"
    >
      {TABS.map((tab) => {
        const isActive = activeMode === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative min-h-[44px] cursor-pointer rounded-xl px-2.5 py-2 text-center text-[13px] font-semibold tracking-[-0.01em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-1 sm:px-3.5 sm:text-sm ${
              isActive
                ? 'text-slate-950'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="active-mode-indicator"
                transition={{
                  type: 'spring',
                  stiffness: 440,
                  damping: 34,
                }}
                className="glass-thumb-pill absolute inset-0 rounded-xl"
              />
            )}
            <span className="relative z-10 block truncate whitespace-nowrap">
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
