export type PasswordMode = 'simple' | 'intermediate' | 'complex' | 'batch';
export type StrengthMode = 'simple' | 'intermediate' | 'complex';
export type SimpleStyle = 'words' | 'alphanumeric';
export type WordSeparator = '-' | '.' | '';

export type SuggestionChipId =
  | 'pronounceable'
  | 'no-ambiguous'
  | 'start-letter'
  | 'include-word-year'
  | 'pin-style'
  | 'no-symbols';

export interface SuggestionChipDef {
  id: SuggestionChipId;
  label: string;
  description: string;
}

export const SUGGESTION_CHIPS: SuggestionChipDef[] = [
  {
    id: 'pronounceable',
    label: 'Easy to pronounce',
    description: 'Uses alternating phonetic syllables or readable words',
  },
  {
    id: 'no-ambiguous',
    label: 'No ambiguous (0/O/l/1)',
    description: 'Removes visually similar characters like 0, O, o, 1, l, I',
  },
  {
    id: 'start-letter',
    label: 'Must start with a letter',
    description: 'Ensures the first character is always alphabetic',
  },
  {
    id: 'include-word-year',
    label: 'Include word or year',
    description: 'Weaves a custom word or 4-digit year into the password',
  },
  {
    id: 'pin-style',
    label: 'PIN-style',
    description: 'Generates numeric-only passcode digits',
  },
  {
    id: 'no-symbols',
    label: 'No symbols',
    description: 'Keeps passwords alphanumeric without punctuation',
  },
];

export interface GeneratorOptions {
  simpleLength: number;
  simpleStyle: SimpleStyle;
  simpleSeparator: WordSeparator;
  intermediateLength: number;
  intermediateUppercase: boolean;
  intermediateLowercase: boolean;
  intermediateNumbers: boolean;
  intermediateSymbols: boolean;
  complexLength: number;
  complexUppercase: boolean;
  complexLowercase: boolean;
  complexNumbers: boolean;
  complexSymbols: boolean;
  batchCount: number;
  batchStrength: StrengthMode;
}

export const DEFAULT_OPTIONS: GeneratorOptions = {
  simpleLength: 14,
  simpleStyle: 'words',
  simpleSeparator: '-',
  intermediateLength: 14,
  intermediateUppercase: true,
  intermediateLowercase: true,
  intermediateNumbers: true,
  intermediateSymbols: true,
  complexLength: 22,
  complexUppercase: true,
  complexLowercase: true,
  complexNumbers: true,
  complexSymbols: true,
  batchCount: 5,
  batchStrength: 'intermediate',
};

export interface ParsedNeeds {
  pronounceable: boolean;
  noAmbiguous: boolean;
  startWithLetter: boolean;
  pinStyle: boolean;
  noSymbols: boolean;
  urlSafe: boolean;
  uppercaseOnly: boolean;
  lowercaseOnly: boolean;
  lengthOverride: number | null;
  includeWord: string | null;
  includeYear: string | null;
  activeSummaries: string[];
}

export interface PasswordAnalysis {
  length: number;
  uppercase: number;
  lowercase: number;
  numbers: number;
  symbols: number;
  entropyBits: number;
  level: 'Weak' | 'Fair' | 'Good' | 'Strong' | 'Very Strong';
  score: 1 | 2 | 3 | 4 | 5;
  crackEstimate: string;
}

export interface HistoryEntry {
  id: string;
  value: string;
  mode: PasswordMode;
  strengthMode: StrengthMode;
  isBatch: boolean;
  batchCount?: number;
  createdAt: number;
  appliedRules: string[];
}

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const COMMON_SYMBOLS = '!@#$%&*?-_';
const FULL_SYMBOLS = '!@#$%^&*()-_=+[]{};:,.<>?/~';
const URL_SAFE_SYMBOLS = '-_';
const AMBIGUOUS_CHARS = new Set(['0', 'O', 'o', '1', 'l', 'I', '|']);

// Curated clear, vivid, easy-to-type English words (4-6 letters)
const READABLE_WORDS = [
  'amber', 'aspen', 'atlas', 'birch', 'brook', 'cedar', 'cider', 'cloud',
  'coral', 'crane', 'crest', 'delta', 'drift', 'dune', 'ember', 'fable',
  'fern', 'field', 'finch', 'fjord', 'flame', 'flint', 'flora', 'frost',
  'glade', 'gleam', 'grain', 'grove', 'harbor', 'haven', 'hazel', 'heath',
  'heron', 'ivory', 'jade', 'juniper', 'kelp', 'kestrel', 'knoll', 'larch',
  'lark', 'laurel', 'ledge', 'linen', 'lotus', 'lunar', 'maple', 'marsh',
  'meadow', 'mesa', 'mint', 'mist', 'moss', 'nectar', 'north', 'nova',
  'oak', 'ochre', 'olive', 'onyx', 'orbit', 'otter', 'palm', 'pearl',
  'pebble', 'petal', 'pine', 'plume', 'pond', 'prism', 'quartz', 'quill',
  'rain', 'rapid', 'reed', 'ridge', 'river', 'robin', 'sable', 'sage',
  'satin', 'scale', 'sedge', 'shade', 'shell', 'shore', 'sierra', 'silk',
  'slate', 'slope', 'snow', 'solar', 'spark', 'spire', 'spruce', 'star',
  'stone', 'stork', 'stream', 'summit', 'sunlit', 'swift', 'taper', 'thistle',
  'tide', 'timber', 'topaz', 'trail', 'tulip', 'umber', 'vale', 'vapor',
  'velvet', 'verge', 'vista', 'wave', 'willow', 'wind', 'wren', 'zephyr',
];

const CONSONANTS = 'bcdfghjkmnpqrstvwxyz';
const VOWELS = 'aeiou';
const VOWELS_NO_AMBIGUOUS = 'aeu'; // excludes 'i' (can resemble 1/l in some contexts? no, i is fine, 'o' is ambiguous with 0)
const VOWELS_SAFE = 'aeiu';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'for', 'with', 'without', 'word', 'year',
  'specific', 'custom', 'number', 'numbers', 'digit', 'digits', 'letter',
  'letters', 'symbol', 'symbols', 'special', 'character', 'characters',
  'char', 'chars', 'length', 'long', 'short', 'pin', 'style', 'easy',
  'pronounce', 'pronounceable', 'memorable', 'readable', 'start', 'starts',
  'begin', 'begins', 'ambiguous', 'similar', 'safe', 'url', 'password',
  'passwords', 'strong', 'simple', 'complex', 'intermediate', 'must',
  'should', 'make', 'generate', 'please', 'need', 'want', 'my', 'like',
  'no', 'not', 'only', 'using', 'use', 'add', 'include', 'including',
  'contains', 'contain', 'put', 'insert', 'at', 'least', 'around', 'about',
  'exact', 'exactly', 'in', 'it', 'to', 'be', 'of', 'from', 'that', 'this',
]);

/**
 * Cryptographically strong unbiased random integer in [0, max).
 * Uses Web Crypto API with rejection sampling to avoid modulo bias.
 */
export function secureRandomInt(max: number): number {
  if (max <= 1) return 0;
  const array = new Uint32Array(1);
  const maxUint32 = 0xffffffff;
  const limit = maxUint32 - ((maxUint32 + 1) % max);

  let value = 0;
  do {
    crypto.getRandomValues(array);
    value = array[0];
  } while (value > limit);

  return value % max;
}

export function securePick<T>(items: readonly T[] | string): T {
  const index = secureRandomInt(items.length);
  return items[index] as T;
}

export function secureShuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

function stripAmbiguous(chars: string): string {
  return [...chars].filter((ch) => !AMBIGUOUS_CHARS.has(ch)).join('');
}

function hasAmbiguous(str: string): boolean {
  for (const ch of str) {
    if (AMBIGUOUS_CHARS.has(ch)) return true;
  }
  return false;
}

/**
 * Parses natural-language custom needs text + toggled quick-tap chips
 * into structured generation constraints.
 */
export function parseCustomNeeds(
  rawPrompt: string,
  activeChips: SuggestionChipId[]
): ParsedNeeds {
  const text = rawPrompt.trim();
  const lower = text.toLowerCase();
  const chipSet = new Set(activeChips);

  const pronounceable =
    chipSet.has('pronounceable') ||
    /\b(pronounce|pronounceable|easy to say|easy to read|syllable|readable|memorable|phonetic)\b/i.test(
      lower
    );

  const noAmbiguous =
    chipSet.has('no-ambiguous') ||
    /\b(no ambiguous|without ambiguous|avoid ambiguous|exclude ambiguous|no similar|no confusing|0\/o|l\/1|o\/0|1\/l)\b/i.test(
      lower
    );

  const startWithLetter =
    chipSet.has('start-letter') ||
    /\b(start(?:s|ing)? with (?:a )?letter|begin(?:s|ning)? with (?:a )?letter|letter first|first (?:char|character) (?:is )?(?:a )?letter)\b/i.test(
      lower
    );

  const pinStyle =
    chipSet.has('pin-style') ||
    /\b(pin-?style|pin code|\bpin\b|digits? only|numbers? only|numeric only|passcode)\b/i.test(
      lower
    );

  const noSymbols =
    chipSet.has('no-symbols') ||
    /\b(no symbols?|without symbols?|no special|without special|alphanumeric|letters and numbers only)\b/i.test(
      lower
    );

  const urlSafe = /\b(url-?safe|web-?safe)\b/i.test(lower);
  const uppercaseOnly = /\b(uppercase only|all caps|all uppercase)\b/i.test(lower);
  const lowercaseOnly = /\b(lowercase only|all lowercase)\b/i.test(lower);

  // Extract explicit length like "16 chars", "length 20", "8 digits", "18-character", "at least 15"
  let lengthOverride: number | null = null;
  const lengthPatterns = [
    /\b(?:length(?:\s+of)?|at least|minimum|min|around|exact(?:ly)?)\s+(\d{1,2})\b/i,
    /\b(\d{1,2})\s*[-]?\s*(?:chars?|characters?|digits?|letters?)\b/i,
  ];
  for (const regex of lengthPatterns) {
    const match = text.match(regex);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (parsed >= 4 && parsed <= 64) {
        lengthOverride = parsed;
        break;
      }
    }
  }

  // Extract 4-digit year (1900-2099)
  let includeYear: string | null = null;
  const yearMatch = text.match(/\b((?:19|20)\d{2})\b/);
  if (yearMatch) {
    includeYear = yearMatch[1];
  }

  // Extract custom word from quotes or explicit "include/with/contains/word" phrasing
  let includeWord: string | null = null;
  const quotedMatch = text.match(/["'“”]([^"'“”]{2,20})["'“”]/);
  if (quotedMatch) {
    const candidate = quotedMatch[1].trim().replace(/\s+/g, '');
    if (candidate.length >= 2 && !/^(?:19|20)\d{2}$/.test(candidate)) {
      includeWord = candidate;
    }
  }

  if (!includeWord) {
    const keywordRegex =
      /\b(?:include(?:\s+the)?(?:\s+word)?|with(?:\s+the)?(?:\s+word)?|contains?(?:\s+the)?(?:\s+word)?|add(?:\s+the)?(?:\s+word)?|word\s*[:=]?)\s+([a-zA-Z][a-zA-Z0-9_-]{1,18})\b/gi;
    let m: RegExpExecArray | null;
    while ((m = keywordRegex.exec(text)) !== null) {
      const candidate = m[1];
      if (
        candidate &&
        !STOP_WORDS.has(candidate.toLowerCase()) &&
        !/^(?:19|20)\d{2}$/.test(candidate)
      ) {
        includeWord = candidate;
        break;
      }
    }
  }

  // If the "Include word or year" chip is active but user didn't type one yet, pick a clean default year
  if (chipSet.has('include-word-year') && !includeWord && !includeYear) {
    includeYear = String(new Date().getFullYear());
  }

  const activeSummaries: string[] = [];
  if (pinStyle) activeSummaries.push('PIN digits only');
  if (pronounceable && !pinStyle) activeSummaries.push('Pronounceable flow');
  if (noAmbiguous) activeSummaries.push('No 0/O/l/1');
  if (startWithLetter && !pinStyle) activeSummaries.push('Starts with letter');
  if (noSymbols && !pinStyle) activeSummaries.push('No symbols');
  if (urlSafe && !pinStyle && !noSymbols) activeSummaries.push('URL-safe symbols');
  if (uppercaseOnly && !pinStyle) activeSummaries.push('Uppercase only');
  if (lowercaseOnly && !pinStyle) activeSummaries.push('Lowercase only');
  if (lengthOverride !== null) activeSummaries.push(`${lengthOverride} chars`);
  if (includeWord) activeSummaries.push(`Includes "${includeWord}"`);
  if (includeYear) activeSummaries.push(`Includes ${includeYear}`);

  return {
    pronounceable,
    noAmbiguous,
    startWithLetter,
    pinStyle,
    noSymbols,
    urlSafe,
    uppercaseOnly,
    lowercaseOnly,
    lengthOverride,
    includeWord,
    includeYear,
    activeSummaries,
  };
}

function generatePronounceableChunk(
  targetLength: number,
  noAmbiguous: boolean,
  capitalizeFirst: boolean,
  uppercaseOnly: boolean
): string {
  const vowels = noAmbiguous ? VOWELS_SAFE : VOWELS;
  const consonants = noAmbiguous ? stripAmbiguous(CONSONANTS) : CONSONANTS;
  let result = '';
  let useConsonant = true;

  while (result.length < targetLength) {
    const ch = useConsonant ? securePick<string>(consonants) : securePick<string>(vowels);
    result += ch;
    useConsonant = !useConsonant;
  }

  if (uppercaseOnly) return result.toUpperCase();
  if (capitalizeFirst && result.length > 0) {
    return result[0].toUpperCase() + result.slice(1);
  }
  return result;
}

function getWordPool(noAmbiguous: boolean): string[] {
  if (!noAmbiguous) return READABLE_WORDS;
  const filtered = READABLE_WORDS.filter((w) => !hasAmbiguous(w));
  return filtered.length > 0 ? filtered : READABLE_WORDS;
}

function buildTokenSuffix(
  needs: ParsedNeeds,
  digitsPool: string,
  symbolPool: string,
  strength: StrengthMode
): string {
  const parts: string[] = [];
  if (needs.includeYear) {
    parts.push(needs.includeYear);
  } else {
    const digitCount = strength === 'complex' ? 3 : 2;
    let digits = '';
    for (let i = 0; i < digitCount; i++) {
      digits += securePick<string>(digitsPool);
    }
    parts.push(digits);
  }
  if (symbolPool.length > 0 && strength !== 'simple') {
    parts.push(securePick<string>(symbolPool));
  }
  return parts.join('');
}

function generatePinPassword(length: number, needs: ParsedNeeds): string {
  const digits = needs.noAmbiguous ? stripAmbiguous(NUMBERS) : NUMBERS;
  const targetLen = needs.lengthOverride ?? Math.min(Math.max(length, 4), 12);

  if (needs.includeYear) {
    const year = needs.includeYear;
    const finalLen = Math.max(targetLen, year.length);
    const remaining = finalLen - year.length;
    let extra = '';
    for (let i = 0; i < remaining; i++) {
      extra += securePick<string>(digits);
    }
    const insertAt = secureRandomInt(extra.length + 1);
    return extra.slice(0, insertAt) + year + extra.slice(insertAt);
  }

  let pin = '';
  for (let i = 0; i < targetLen; i++) {
    pin += securePick<string>(digits);
  }
  return pin;
}

function generateSimplePassword(
  options: GeneratorOptions,
  needs: ParsedNeeds
): string {
  const digitsPool = needs.noAmbiguous ? stripAmbiguous(NUMBERS) : NUMBERS;
  const lowerPool = needs.noAmbiguous ? stripAmbiguous(LOWERCASE) : LOWERCASE;
  const upperPool = needs.noAmbiguous ? stripAmbiguous(UPPERCASE) : UPPERCASE;
  const targetLength = needs.lengthOverride ?? options.simpleLength;

  if (needs.pinStyle) {
    const pinDefault = needs.lengthOverride ?? 6;
    return generatePinPassword(pinDefault, needs);
  }

  // Readable words + numbers mode (or pronounceable request in Simple)
  if (options.simpleStyle === 'words' || needs.pronounceable) {
    const sep = options.simpleSeparator;
    const wordPool = getWordPool(needs.noAmbiguous);
    const formatWord = (w: string) => {
      if (needs.uppercaseOnly) return w.toUpperCase();
      if (needs.lowercaseOnly) return w.toLowerCase();
      return w.toLowerCase();
    };

    const segments: string[] = [];
    if (needs.includeWord) {
      segments.push(formatWord(needs.includeWord));
    }

    const numberPart =
      needs.includeYear ??
      `${securePick<string>(digitsPool)}${securePick<string>(digitsPool)}`;

    // Add readable words until we reach or approach targetLength
    const currentLen = () =>
      segments.join(sep).length + (segments.length > 0 ? sep.length : 0) + numberPart.length;

    let guard = 0;
    while ((segments.length < 2 || currentLen() < targetLength - 2) && guard < 6) {
      const nextWord = formatWord(securePick<string>(wordPool));
      if (!segments.includes(nextWord)) {
        segments.push(nextWord);
      }
      guard++;
      if (currentLen() >= targetLength) break;
    }

    // If user specified an explicit short length and we overshot with 2 words, trim to 1 word + digits
    if (needs.lengthOverride && segments.length > 1 && currentLen() > needs.lengthOverride + 2) {
      while (segments.length > 1 && currentLen() > needs.lengthOverride) {
        segments.pop();
      }
    }

    // Ensure starting with a letter is guaranteed when words come first
    const combined = [...segments, numberPart].join(sep);
    if (needs.startWithLetter && !/^[a-zA-Z]/.test(combined)) {
      const leadLetter = needs.uppercaseOnly
        ? securePick<string>(upperPool)
        : securePick<string>(lowerPool);
      return leadLetter + combined;
    }
    return combined;
  }

  // Alphanumeric simple mode (lowercase letters + numbers)
  const letterPool = needs.uppercaseOnly ? upperPool : lowerPool;
  const fullPool = letterPool + digitsPool;

  const fixedTokens: string[] = [];
  if (needs.includeWord) {
    fixedTokens.push(
      needs.uppercaseOnly
        ? needs.includeWord.toUpperCase()
        : needs.lowercaseOnly
          ? needs.includeWord.toLowerCase()
          : needs.includeWord.toLowerCase()
    );
  }
  if (needs.includeYear) {
    fixedTokens.push(needs.includeYear);
  }

  const fixedLen = fixedTokens.reduce((sum, t) => sum + t.length, 0);
  const finalLength = Math.max(targetLength, fixedLen + (needs.startWithLetter ? 1 : 0));
  const remaining = Math.max(0, finalLength - fixedLen);

  const randomChars: string[] = [];
  // Ensure at least one letter and one digit if space allows
  if (remaining >= 2 && !needs.includeYear) {
    randomChars.push(securePick<string>(letterPool));
    randomChars.push(securePick<string>(digitsPool));
  }
  while (randomChars.length < remaining) {
    randomChars.push(securePick<string>(fullPool));
  }

  const parts = secureShuffle([...fixedTokens, ...randomChars]);
  let result = parts.join('');

  if (needs.startWithLetter && !/^[a-zA-Z]/.test(result)) {
    // Move or replace first char so it starts with a letter without losing fixed tokens
    const firstLetterIdx = parts.findIndex((p) => /^[a-zA-Z]/.test(p));
    if (firstLetterIdx > 0) {
      const [item] = parts.splice(firstLetterIdx, 1);
      parts.unshift(item);
      result = parts.join('');
    } else {
      result = securePick<string>(letterPool) + result.slice(1);
    }
  }

  return result;
}

function generateStructuredPassword(
  strength: 'intermediate' | 'complex',
  options: GeneratorOptions,
  needs: ParsedNeeds
): string {
  const defaultLen =
    strength === 'intermediate' ? options.intermediateLength : options.complexLength;
  const targetLength = needs.lengthOverride ?? defaultLen;

  if (needs.pinStyle) {
    const pinLen = needs.lengthOverride ?? (strength === 'complex' ? 8 : 6);
    return generatePinPassword(pinLen, needs);
  }

  let useUpper =
    strength === 'intermediate' ? options.intermediateUppercase : options.complexUppercase;
  let useLower =
    strength === 'intermediate' ? options.intermediateLowercase : options.complexLowercase;
  const useNumbers =
    strength === 'intermediate' ? options.intermediateNumbers : options.complexNumbers;
  let useSymbols =
    strength === 'intermediate' ? options.intermediateSymbols : options.complexSymbols;

  if (needs.noSymbols) useSymbols = false;
  if (needs.uppercaseOnly) {
    useUpper = true;
    useLower = false;
  } else if (needs.lowercaseOnly) {
    useLower = true;
    useUpper = false;
  }

  // Fallback if all toggles were turned off
  if (!useUpper && !useLower && !useNumbers && !useSymbols) {
    useLower = true;
    useUpper = true;
  }

  const upperPool = useUpper
    ? needs.noAmbiguous
      ? stripAmbiguous(UPPERCASE)
      : UPPERCASE
    : '';
  const lowerPool = useLower
    ? needs.noAmbiguous
      ? stripAmbiguous(LOWERCASE)
      : LOWERCASE
    : '';
  const numberPool = useNumbers
    ? needs.noAmbiguous
      ? stripAmbiguous(NUMBERS)
      : NUMBERS
    : '';
  const rawSymbols = needs.urlSafe
    ? URL_SAFE_SYMBOLS
    : strength === 'complex'
      ? FULL_SYMBOLS
      : COMMON_SYMBOLS;
  const symbolPool = useSymbols
    ? needs.noAmbiguous
      ? stripAmbiguous(rawSymbols)
      : rawSymbols
    : '';

  // Pronounceable flow for Intermediate or Complex
  if (needs.pronounceable) {
    const sep = symbolPool.length > 0 ? securePick<string>(symbolPool) : '-';
    const chunks: string[] = [];

    if (needs.includeWord) {
      const w = needs.uppercaseOnly
        ? needs.includeWord.toUpperCase()
        : needs.lowercaseOnly
          ? needs.includeWord.toLowerCase()
          : useUpper
            ? needs.includeWord[0].toUpperCase() + needs.includeWord.slice(1)
            : needs.includeWord.toLowerCase();
      chunks.push(w);
    }

    const suffix = buildTokenSuffix(
      needs,
      numberPool || (needs.noAmbiguous ? stripAmbiguous(NUMBERS) : NUMBERS),
      symbolPool,
      strength
    );

    const chunkLen = strength === 'complex' ? 5 : 4;
    let safety = 0;
    while (
      chunks.join(sep).length + sep.length + suffix.length < targetLength &&
      safety < 8
    ) {
      const remainingNeeded =
        targetLength - (chunks.join(sep).length + sep.length + suffix.length);
      const nextSize = Math.max(3, Math.min(chunkLen, remainingNeeded));
      const syllable = generatePronounceableChunk(
        nextSize,
        needs.noAmbiguous,
        useUpper && !needs.lowercaseOnly,
        needs.uppercaseOnly
      );
      chunks.push(syllable);
      safety++;
    }

    const built = [...chunks, suffix].join(sep);
    if (needs.startWithLetter && !/^[a-zA-Z]/.test(built)) {
      const letterFallback = upperPool || lowerPool || LOWERCASE;
      return securePick<string>(letterFallback) + built;
    }
    return built;
  }

  // Standard cryptographically strong random character generation
  const activePools = [upperPool, lowerPool, numberPool, symbolPool].filter(
    (p) => p.length > 0
  );
  const combinedPool = activePools.join('');

  const fixedTokens: string[] = [];
  if (needs.includeWord) {
    const wordVal = needs.uppercaseOnly
      ? needs.includeWord.toUpperCase()
      : needs.lowercaseOnly
        ? needs.includeWord.toLowerCase()
        : needs.includeWord;
    fixedTokens.push(wordVal);
  }
  if (needs.includeYear) {
    fixedTokens.push(needs.includeYear);
  }

  const fixedLen = fixedTokens.reduce((acc, item) => acc + item.length, 0);
  const finalLength = Math.max(targetLength, fixedLen + activePools.length);
  const remainingCount = Math.max(0, finalLength - fixedLen);

  // Guarantee at least one character from each enabled character pool
  const randomChars: string[] = [];
  for (const pool of activePools) {
    if (randomChars.length < remainingCount) {
      randomChars.push(securePick<string>(pool));
    }
  }
  // In complex mode, guarantee extra symbols & numbers for rich entropy feel
  if (strength === 'complex') {
    if (symbolPool && randomChars.length < remainingCount) {
      randomChars.push(securePick<string>(symbolPool));
    }
    if (numberPool && randomChars.length < remainingCount) {
      randomChars.push(securePick<string>(numberPool));
    }
  }

  while (randomChars.length < remainingCount) {
    randomChars.push(securePick<string>(combinedPool));
  }

  const units = secureShuffle([...fixedTokens, ...randomChars]);

  if (needs.startWithLetter) {
    const letterPool = (upperPool + lowerPool) || (needs.noAmbiguous ? stripAmbiguous(LOWERCASE) : LOWERCASE);
    const letterUnitIdx = units.findIndex((u) => /^[a-zA-Z]/.test(u));
    if (letterUnitIdx > 0) {
      const [letterUnit] = units.splice(letterUnitIdx, 1);
      units.unshift(letterUnit);
    } else if (letterUnitIdx === -1) {
      units.unshift(securePick<string>(letterPool));
      if (units.length > finalLength && units[units.length - 1].length === 1) {
        units.pop();
      }
    }
  }

  return units.join('');
}

export function generateSinglePassword(
  strength: StrengthMode,
  options: GeneratorOptions,
  needs: ParsedNeeds
): string {
  if (strength === 'simple') {
    return generateSimplePassword(options, needs);
  }
  return generateStructuredPassword(strength, options, needs);
}

export function generateBatchPasswords(
  count: number,
  strength: StrengthMode,
  options: GeneratorOptions,
  needs: ParsedNeeds
): string[] {
  const safeCount = Math.min(Math.max(count, 1), 30);
  const results: string[] = [];
  const seen = new Set<string>();
  let attempts = 0;

  while (results.length < safeCount && attempts < safeCount * 8) {
    const candidate = generateSinglePassword(strength, options, needs);
    if (!seen.has(candidate)) {
      seen.add(candidate);
      results.push(candidate);
    }
    attempts++;
  }

  return results;
}

export function analyzePassword(
  password: string,
  options?: { isWordStyle?: boolean; isPin?: boolean }
): PasswordAnalysis {
  let uppercase = 0;
  let lowercase = 0;
  let numbers = 0;
  let symbols = 0;

  for (const ch of password) {
    if (ch >= 'A' && ch <= 'Z') uppercase++;
    else if (ch >= 'a' && ch <= 'z') lowercase++;
    else if (ch >= '0' && ch <= '9') numbers++;
    else symbols++;
  }

  const length = password.length;
  let poolSize = 0;
  if (uppercase > 0) poolSize += 26;
  if (lowercase > 0) poolSize += 26;
  if (numbers > 0) poolSize += 10;
  if (symbols > 0) poolSize += 28;
  if (poolSize === 0) poolSize = 1;

  // Estimate realistic entropy in bits
  let entropyBits = Math.round(length * Math.log2(poolSize));

  // If it's a readable word-number password, temper entropy realistically
  if (options?.isWordStyle && !options?.isPin) {
    entropyBits = Math.round(entropyBits * 0.68);
  }

  // Penalize repeated identical characters
  const uniqueChars = new Set(password).size;
  if (length > 0 && uniqueChars / length < 0.5) {
    entropyBits = Math.round(entropyBits * 0.72);
  }

  let level: PasswordAnalysis['level'];
  let score: PasswordAnalysis['score'];
  let crackEstimate: string;

  if (entropyBits < 32) {
    level = 'Weak';
    score = 1;
    crackEstimate = 'Seconds to minutes';
  } else if (entropyBits < 52) {
    level = 'Fair';
    score = 2;
    crackEstimate = 'Days to weeks';
  } else if (entropyBits < 72) {
    level = 'Good';
    score = 3;
    crackEstimate = 'Years';
  } else if (entropyBits < 96) {
    level = 'Strong';
    score = 4;
    crackEstimate = 'Centuries';
  } else {
    level = 'Very Strong';
    score = 5;
    crackEstimate = 'Millennia+';
  }

  return {
    length,
    uppercase,
    lowercase,
    numbers,
    symbols,
    entropyBits,
    level,
    score,
    crackEstimate,
  };
}
