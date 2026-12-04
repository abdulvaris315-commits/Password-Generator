import type {
  GeneratorOptions,
  ParsedNeeds,
  SimpleStyle,
  StrengthMode,
  WordSeparator,
} from '../utils/passwordEngine';

interface GeneratorControlsProps {
  mode: StrengthMode;
  options: GeneratorOptions;
  parsedNeeds: ParsedNeeds;
  onUpdateOptions: (patch: Partial<GeneratorOptions>) => void;
}

interface ToggleItem {
  key: keyof GeneratorOptions;
  label: string;
  sample: string;
  checked: boolean;
  disabledReason?: string;
}

export function GeneratorControls({
  mode,
  options,
  parsedNeeds,
  onUpdateOptions,
}: GeneratorControlsProps) {
  const isSimple = mode === 'simple';
  const isIntermediate = mode === 'intermediate';

  const currentLength = isSimple
    ? options.simpleLength
    : isIntermediate
      ? options.intermediateLength
      : options.complexLength;

  const minLength = isSimple ? 8 : isIntermediate ? 8 : 12;
  const maxLength = isSimple ? 24 : isIntermediate ? 32 : 64;
  const effectiveLength = parsedNeeds.lengthOverride ?? currentLength;

  const handleLengthChange = (val: number) => {
    if (isSimple) {
      onUpdateOptions({ simpleLength: val });
    } else if (isIntermediate) {
      onUpdateOptions({ intermediateLength: val });
    } else {
      onUpdateOptions({ complexLength: val });
    }
  };

  const toggleItems: ToggleItem[] = isSimple
    ? []
    : isIntermediate
      ? [
          {
            key: 'intermediateUppercase',
            label: 'Uppercase',
            sample: 'A–Z',
            checked: parsedNeeds.lowercaseOnly ? false : options.intermediateUppercase,
            disabledReason: parsedNeeds.pinStyle
              ? 'Overridden by PIN-style'
              : parsedNeeds.lowercaseOnly
                ? 'Overridden by lowercase only'
                : undefined,
          },
          {
            key: 'intermediateLowercase',
            label: 'Lowercase',
            sample: 'a–z',
            checked: parsedNeeds.uppercaseOnly ? false : options.intermediateLowercase,
            disabledReason: parsedNeeds.pinStyle
              ? 'Overridden by PIN-style'
              : parsedNeeds.uppercaseOnly
                ? 'Overridden by uppercase only'
                : undefined,
          },
          {
            key: 'intermediateNumbers',
            label: 'Numbers',
            sample: '0–9',
            checked: parsedNeeds.pinStyle ? true : options.intermediateNumbers,
            disabledReason: parsedNeeds.pinStyle ? 'Required for PIN-style' : undefined,
          },
          {
            key: 'intermediateSymbols',
            label: 'Common Symbols',
            sample: '!@#$%&*',
            checked:
              parsedNeeds.noSymbols || parsedNeeds.pinStyle
                ? false
                : options.intermediateSymbols,
            disabledReason: parsedNeeds.noSymbols
              ? 'Disabled by custom need'
              : parsedNeeds.pinStyle
                ? 'Overridden by PIN-style'
                : undefined,
          },
        ]
      : [
          {
            key: 'complexUppercase',
            label: 'Uppercase',
            sample: 'A–Z',
            checked: parsedNeeds.lowercaseOnly ? false : options.complexUppercase,
            disabledReason: parsedNeeds.pinStyle
              ? 'Overridden by PIN-style'
              : parsedNeeds.lowercaseOnly
                ? 'Overridden by lowercase only'
                : undefined,
          },
          {
            key: 'complexLowercase',
            label: 'Lowercase',
            sample: 'a–z',
            checked: parsedNeeds.uppercaseOnly ? false : options.complexLowercase,
            disabledReason: parsedNeeds.pinStyle
              ? 'Overridden by PIN-style'
              : parsedNeeds.uppercaseOnly
                ? 'Overridden by uppercase only'
                : undefined,
          },
          {
            key: 'complexNumbers',
            label: 'Numbers',
            sample: '0–9',
            checked: parsedNeeds.pinStyle ? true : options.complexNumbers,
            disabledReason: parsedNeeds.pinStyle ? 'Required for PIN-style' : undefined,
          },
          {
            key: 'complexSymbols',
            label: 'Full Symbols',
            sample: '!@#$%^*+=~?',
            checked:
              parsedNeeds.noSymbols || parsedNeeds.pinStyle
                ? false
                : options.complexSymbols,
            disabledReason: parsedNeeds.noSymbols
              ? 'Disabled by custom need'
              : parsedNeeds.pinStyle
                ? 'Overridden by PIN-style'
                : undefined,
          },
        ];

  const handleCharacterToggle = (item: ToggleItem) => {
    if (item.disabledReason) return;
    const currentlyActiveCount = toggleItems.filter((t) => t.checked).length;
    if (item.checked && currentlyActiveCount <= 1) {
      return; // Always keep at least one character set enabled
    }
    onUpdateOptions({ [item.key]: !item.checked } as Partial<GeneratorOptions>);
  };

  return (
    <div className="space-y-5 border-t border-slate-900/[0.06] pt-5">
      {/* Length slider */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="password-length-slider"
            className="text-sm font-medium text-slate-800"
          >
            {isSimple && options.simpleStyle === 'words' && !parsedNeeds.pinStyle
              ? 'Target Length'
              : 'Password Length'}
          </label>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            {parsedNeeds.lengthOverride !== null && (
              <span>Custom prompt override</span>
            )}
            <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {effectiveLength}
            </span>
          </div>
        </div>

        <input
          id="password-length-slider"
          type="range"
          min={minLength}
          max={maxLength}
          value={Math.min(Math.max(effectiveLength, minLength), maxLength)}
          disabled={parsedNeeds.lengthOverride !== null}
          onChange={(e) => handleLengthChange(Number(e.target.value))}
          className="ios-slider w-full disabled:cursor-not-allowed disabled:opacity-50"
        />

        <div className="flex justify-between font-mono text-[11px] text-slate-400 tabular-nums">
          <span>{minLength}</span>
          <span>{Math.round((minLength + maxLength) / 2)}</span>
          <span>{maxLength}</span>
        </div>
      </div>

      {/* Mode-specific options */}
      {isSimple ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-600">
              Simple Format
            </span>
            <div className="glass-track grid grid-cols-2 gap-1 rounded-xl p-1">
              {(
                [
                  { id: 'words', label: 'Words + Digits' },
                  { id: 'alphanumeric', label: 'Letters + Digits' },
                ] as { id: SimpleStyle; label: string }[]
              ).map((style) => {
                const active = options.simpleStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => onUpdateOptions({ simpleStyle: style.id })}
                    className={`min-h-[38px] cursor-pointer rounded-lg px-2.5 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] whitespace-nowrap ${
                      active
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {style.label}
                  </button>
                );
              })}
            </div>
          </div>

          {options.simpleStyle === 'words' && !parsedNeeds.pinStyle && (
            <div className="space-y-2">
              <span className="block text-xs font-medium text-slate-600">
                Word Separator
              </span>
              <div className="glass-track grid grid-cols-3 gap-1 rounded-xl p-1">
                {(
                  [
                    { id: '-', label: 'Hyphen (-)' },
                    { id: '.', label: 'Dot (.)' },
                    { id: '', label: 'None' },
                  ] as { id: WordSeparator; label: string }[]
                ).map((sep) => {
                  const active = options.simpleSeparator === sep.id;
                  return (
                    <button
                      key={sep.label}
                      type="button"
                      onClick={() => onUpdateOptions({ simpleSeparator: sep.id })}
                      className={`min-h-[38px] cursor-pointer rounded-lg px-2 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] whitespace-nowrap ${
                        active
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {sep.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {toggleItems.map((item) => {
            const disabled = Boolean(item.disabledReason);
            return (
              <button
                key={item.key}
                type="button"
                role="switch"
                aria-checked={item.checked}
                disabled={disabled}
                onClick={() => handleCharacterToggle(item)}
                title={item.disabledReason}
                className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                  disabled
                    ? 'cursor-not-allowed bg-slate-900/[0.03] opacity-55'
                    : 'bg-white/55 ring-1 ring-slate-900/[0.05] hover:bg-white/80'
                }`}
              >
                <div className="min-w-0">
                  <span className="block text-sm font-medium text-slate-800">
                    {item.label}
                  </span>
                  <span className="block truncate font-mono text-[11px] text-slate-500">
                    {item.disabledReason ?? item.sample}
                  </span>
                </div>

                {/* iOS-inspired tactile toggle switch */}
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
                    item.checked ? 'bg-[#0071E3]' : 'bg-slate-900/15'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ease-out ${
                      item.checked ? 'translate-x-[22px]' : 'translate-x-[2px]'
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
