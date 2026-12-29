import { SplitStat, SprintResult, TestDuration, TestMode, getPresetKey, getPresetLabel } from '../models/tapforge.model';

export const PASSAGES: Record<'sprint' | 'quotes' | 'code', string[]> = {
  sprint: [
    'swift fingers glide across crisp mechanical keys while every clean word builds momentum and locks in your daily streak.',
    'rhythm beats raw haste when accuracy stays sharp, turning steady keystrokes into effortless speed on the leaderboard.',
    'focus on the next word ahead of the caret and let muscle memory carry your hands through each timed blitz.',
    'calm wrists and light taps unlock faster cadence as clean transitions connect one word smoothly into the next.',
    'clean flow grows when your eyes read ahead of your hands and every spacebar tap lands in a steady beat.',
    'precision feels slow at first until repetition turns hesitation into crisp automatic finger patterns.',
    'smooth pacing across an entire sprint always beats starting frantic and fading halfway through the timer.',
    'stay relaxed through tricky clusters and reset your breath whenever a typo breaks your forward momentum.',
  ],
  quotes: [
    'Simplicity is about subtracting the obvious and adding the meaningful to every interaction.',
    'Precision comes from deliberate practice, calm breathing, and trusting the cadence of your own hands.',
    'Small consistent improvements compound faster than bursts of speed that sacrifice control.',
    'Good craft hides the effort behind effortless motion, letting clarity speak before decoration ever does.',
    'First solve the problem calmly, then refine every detail until nothing extra remains in the way.',
    'Speed is simply accuracy performed with relaxed focus and zero wasted movement between keys.',
    'Every expert was once someone who refused to rush past the fundamentals when learning felt slow.',
    'Discipline turns brief bursts of energy into steady momentum you can rely on every single day.',
  ],
  code: [
    'const wpm = Math.round((correct / 5) / (seconds / 60)); return Math.max(0, wpm);',
    'export function clamp(val: number, min: number, max: number): number { return Math.min(max, Math.max(min, val)); }',
    'const items = scores.filter((n) => n >= target).sort((a, b) => b - a).slice(0, 5);',
    'readonly streak = computed(() => this.runs().filter((r) => r.accuracyPercent >= 95).length);',
    'for (const key of Object.keys(counts)) { total += counts[key] ?? 0; }',
    'interface UserStats { netWpm: number; accuracy: number; bestStreak: number; }',
    'def average_pace(samples): return round(sum(samples) / max(1, len(samples)), 1)',
    'const unique = Array.from(new Set(words.map((w) => w.trim().toLowerCase())));',
  ],
};

export const WORD_BANK: string[] = [
  'about', 'above', 'across', 'action', 'active', 'after', 'again', 'ahead', 'alert', 'align',
  'almost', 'always', 'anchor', 'angle', 'answer', 'around', 'balance', 'beacon', 'before', 'begin',
  'behind', 'better', 'beyond', 'blink', 'block', 'branch', 'breath', 'bridge', 'bright', 'build',
  'burst', 'cadence', 'calm', 'carbon', 'carry', 'center', 'chance', 'change', 'chart', 'check',
  'chord', 'circle', 'clarity', 'clean', 'clear', 'click', 'climb', 'clock', 'close', 'cloud',
  'cluster', 'coast', 'coffee', 'column', 'combo', 'common', 'compact', 'control', 'corner', 'count',
  'course', 'craft', 'crisp', 'curve', 'cycle', 'daily', 'dance', 'dash', 'delta', 'depth',
  'design', 'detail', 'direct', 'double', 'draft', 'drift', 'drive', 'early', 'earth', 'edge',
  'effort', 'energy', 'engine', 'enough', 'equal', 'every', 'exact', 'extra', 'factor', 'faster',
  'field', 'figure', 'filter', 'finger', 'finish', 'first', 'flash', 'flight', 'float', 'flow',
  'focus', 'follow', 'force', 'forge', 'format', 'forward', 'frame', 'fresh', 'front', 'future',
  'gauge', 'gentle', 'glide', 'global', 'golden', 'grace', 'grain', 'graph', 'green', 'ground',
  'group', 'growth', 'guide', 'habit', 'hands', 'harbor', 'heavy', 'height', 'honor', 'horizon',
  'index', 'input', 'inside', 'instant', 'intent', 'island', 'journey', 'judge', 'keeper', 'kernel',
  'key', 'kind', 'kinetic', 'known', 'launch', 'layer', 'learn', 'level', 'light', 'limit',
  'linear', 'listen', 'local', 'logic', 'longer', 'lower', 'maker', 'margin', 'marker', 'master',
  'match', 'matrix', 'matter', 'measure', 'memory', 'mental', 'merge', 'method', 'metric', 'middle',
  'minor', 'minute', 'mirror', 'mode', 'modern', 'moment', 'motion', 'mount', 'muscle', 'narrow',
  'native', 'nature', 'nearby', 'needle', 'nested', 'never', 'night', 'normal', 'north', 'notch',
  'notes', 'notice', 'number', 'object', 'offset', 'online', 'option', 'orbit', 'order', 'outer',
  'output', 'pacing', 'packet', 'panel', 'paper', 'parent', 'parts', 'pattern', 'pause', 'peaks',
  'pencil', 'people', 'perfect', 'period', 'phase', 'pilot', 'pixel', 'place', 'plain', 'plane',
  'planet', 'plant', 'plate', 'player', 'point', 'polish', 'portal', 'power', 'press', 'prime',
  'print', 'prism', 'pulse', 'pure', 'quick', 'quiet', 'quilt', 'quote', 'radar', 'radius',
  'random', 'range', 'rapid', 'ratio', 'reach', 'ready', 'reason', 'record', 'refine', 'region',
  'relax', 'repeat', 'reset', 'result', 'return', 'rhythm', 'ridge', 'right', 'ripple', 'river',
  'rocket', 'route', 'round', 'runner', 'sample', 'scale', 'scene', 'scope', 'score', 'screen',
  'script', 'search', 'second', 'sector', 'select', 'sense', 'series', 'shadow', 'shape', 'sharp',
  'sheet', 'shift', 'shine', 'short', 'signal', 'silent', 'silver', 'simple', 'single', 'skill',
  'slate', 'slice', 'slide', 'slope', 'smart', 'smooth', 'solid', 'sound', 'source', 'space',
  'spark', 'speed', 'spell', 'sphere', 'split', 'spring', 'sprint', 'square', 'stable', 'stack',
  'stage', 'stamp', 'stand', 'start', 'state', 'steady', 'steel', 'steps', 'still', 'stone',
  'store', 'stream', 'streak', 'street', 'strict', 'stride', 'strike', 'string', 'stroke', 'strong',
  'studio', 'style', 'subtle', 'sudden', 'summer', 'summit', 'supply', 'switch', 'symbol', 'system',
  'table', 'tactile', 'target', 'tempo', 'theme', 'thick', 'thing', 'think', 'thread', 'thrive',
  'throw', 'thumb', 'ticket', 'tight', 'timber', 'timer', 'timing', 'title', 'today', 'token',
  'topic', 'total', 'touch', 'tower', 'trace', 'track', 'trade', 'trail', 'train', 'travel',
  'trend', 'trial', 'trick', 'triple', 'trust', 'truth', 'tunnel', 'turn', 'types', 'typing',
  'under', 'union', 'unique', 'unity', 'update', 'upper', 'usage', 'useful', 'valid', 'value',
  'vector', 'velvet', 'verify', 'verse', 'video', 'visual', 'voice', 'volume', 'watch', 'water',
  'waves', 'weight', 'wheel', 'where', 'while', 'whole', 'window', 'winter', 'wisdom', 'within',
  'words', 'world', 'worth', 'wrist', 'write', 'yellow', 'yield', 'young', 'zenith', 'zero',
];

const PUNCTUATION_MARKS = [',', '.', ';', '!', '?'];

export function generateWordPassage(
  wordCount: number,
  options: { punctuation: boolean; numbers: boolean }
): string {
  const words: string[] = [];
  let capitalizeNext = options.punctuation;

  for (let i = 0; i < wordCount; i++) {
    if (options.numbers && i > 0 && Math.random() < 0.14) {
      const num =
        Math.random() < 0.5
          ? String(Math.floor(10 + Math.random() * 90))
          : String(Math.floor(100 + Math.random() * 900));
      words.push(num);
      capitalizeNext = false;
      continue;
    }

    let word = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
    if (options.punctuation && capitalizeNext) {
      word = word[0].toUpperCase() + word.slice(1);
      capitalizeNext = false;
    }

    if (options.punctuation && i < wordCount - 1 && Math.random() < 0.2) {
      const mark = PUNCTUATION_MARKS[Math.floor(Math.random() * PUNCTUATION_MARKS.length)];
      word += mark;
      capitalizeNext = mark === '.' || mark === '!' || mark === '?';
    } else if (options.punctuation && i === wordCount - 1) {
      word += '.';
    }

    words.push(word);
  }

  return words.join(' ');
}

export function generateWeakKeyDrillPassage(weakKeys: string[], wordCount = 26): string {
  const cleanKeys = weakKeys
    .map((k) => k.toLowerCase())
    .filter((k) => k.length === 1 && /[a-z0-9]/.test(k));

  if (cleanKeys.length === 0) {
    return generateWordPassage(wordCount, { punctuation: false, numbers: false });
  }

  const matched = WORD_BANK.filter((word) => cleanKeys.some((k) => word.includes(k)));
  const pool = matched.length >= 6 ? matched : WORD_BANK;
  const output: string[] = [];

  for (let i = 0; i < wordCount; i++) {
    output.push(pool[Math.floor(Math.random() * pool.length)]);
  }

  return output.join(' ');
}

export function computeSplits(samples: number[], durationSec: number): SplitStat[] {
  if (!samples || samples.length < 2) {
    const val = samples?.[0] ?? 0;
    return [
      { label: `0–${Math.round(durationSec / 3)}s`, wpm: val },
      { label: `${Math.round(durationSec / 3)}–${Math.round((durationSec * 2) / 3)}s`, wpm: val },
      { label: `${Math.round((durationSec * 2) / 3)}–${durationSec}s`, wpm: val },
    ];
  }

  const chunkCount = 3;
  const chunkSize = Math.ceil(samples.length / chunkCount);
  const splits: SplitStat[] = [];
  for (let c = 0; c < chunkCount; c++) {
    const slice = samples.slice(c * chunkSize, (c + 1) * chunkSize);
    if (slice.length === 0) continue;
    const avg = Math.round(slice.reduce((a, b) => a + b, 0) / slice.length);
    const startSec = Math.round((c / chunkCount) * durationSec);
    const endSec = Math.round(((c + 1) / chunkCount) * durationSec);
    splits.push({
      label: `${startSec}–${endSec}s`,
      wpm: avg,
    });
  }
  return splits;
}

export const RESULT_PRESETS: Record<string, SprintResult> = {
  '15-sprint': {
    presetKey: '15-sprint',
    label: '15s Sprint',
    duration: 15,
    mode: 'sprint',
    netWpm: 99,
    rawWpm: 105,
    peakWpm: 112,
    targetDeltaText: '+14 WPM above target',
    targetCleared: true,
    isPersonalBest: true,
    badgeText: 'Target Cleared · Fast Start',
    accuracyPercent: 97.5,
    accuracyText: '97.5%',
    correctChars: 78,
    missedChars: 2,
    totalTyped: 80,
    bestStreak: 36,
    comboText: 'Combo x3',
    isSamplePreset: true,
    wpmSamples: [76, 88, 96, 104, 112, 102, 95, 99],
    splits: [
      { label: '0–5s', wpm: 84 },
      { label: '5–10s', wpm: 104 },
      { label: '10–15s', wpm: 99 },
    ],
  },
  '30-sprint': {
    presetKey: '30-sprint',
    label: '30s Sprint',
    duration: 30,
    mode: 'sprint',
    netWpm: 94,
    rawWpm: 101,
    peakWpm: 108,
    targetDeltaText: '+9 WPM above target',
    targetCleared: true,
    isPersonalBest: true,
    badgeText: 'Target Cleared · Personal Best',
    accuracyPercent: 98.4,
    accuracyText: '98.4%',
    correctChars: 148,
    missedChars: 2,
    totalTyped: 150,
    bestStreak: 42,
    comboText: 'Combo x4',
    isSamplePreset: true,
    wpmSamples: [74, 82, 88, 86, 93, 97, 108, 101, 95, 98],
    splits: [
      { label: '0–10s', wpm: 88 },
      { label: '10–20s', wpm: 96 },
      { label: '20–30s', wpm: 98 },
    ],
  },
  '60-sprint': {
    presetKey: '60-sprint',
    label: '60s Sprint',
    duration: 60,
    mode: 'sprint',
    netWpm: 89,
    rawWpm: 94,
    peakWpm: 102,
    targetDeltaText: '+4 WPM above target',
    targetCleared: true,
    isPersonalBest: true,
    badgeText: 'Target Cleared · Steady Pace',
    accuracyPercent: 98.9,
    accuracyText: '98.9%',
    correctChars: 271,
    missedChars: 3,
    totalTyped: 274,
    bestStreak: 64,
    comboText: 'Combo x4',
    isSamplePreset: true,
    wpmSamples: [80, 86, 90, 89, 92, 95, 88, 91, 94, 89],
    splits: [
      { label: '0–20s', wpm: 86 },
      { label: '20–40s', wpm: 91 },
      { label: '40–60s', wpm: 90 },
    ],
  },
  '30-words': {
    presetKey: '30-words',
    label: '30s Words',
    duration: 30,
    mode: 'words',
    netWpm: 96,
    rawWpm: 102,
    peakWpm: 109,
    targetDeltaText: '+11 WPM above target',
    targetCleared: true,
    isPersonalBest: true,
    badgeText: 'Target Cleared · Clean Rhythm',
    accuracyPercent: 98.2,
    accuracyText: '98.2%',
    correctChars: 152,
    missedChars: 3,
    totalTyped: 155,
    bestStreak: 47,
    comboText: 'Combo x4',
    isSamplePreset: true,
    wpmSamples: [80, 89, 94, 98, 105, 109, 101, 96],
    splits: [
      { label: '0–10s', wpm: 88 },
      { label: '10–20s', wpm: 102 },
      { label: '20–30s', wpm: 98 },
    ],
  },
  '30-quotes': {
    presetKey: '30-quotes',
    label: '30s Quotes',
    duration: 30,
    mode: 'quotes',
    netWpm: 91,
    rawWpm: 96,
    peakWpm: 104,
    targetDeltaText: '+6 WPM above target',
    targetCleared: true,
    isPersonalBest: true,
    badgeText: 'Target Cleared · Clean Cadence',
    accuracyPercent: 99.1,
    accuracyText: '99.1%',
    correctChars: 141,
    missedChars: 1,
    totalTyped: 142,
    bestStreak: 58,
    comboText: 'Combo x4',
    isSamplePreset: true,
    wpmSamples: [78, 84, 90, 94, 92, 89, 95, 98, 93, 91],
    splits: [
      { label: '0–10s', wpm: 85 },
      { label: '10–20s', wpm: 92 },
      { label: '20–30s', wpm: 95 },
    ],
  },
  '30-code': {
    presetKey: '30-code',
    label: '30s Code',
    duration: 30,
    mode: 'code',
    netWpm: 74,
    rawWpm: 81,
    peakWpm: 88,
    targetDeltaText: '-11 WPM vs target',
    targetCleared: false,
    isPersonalBest: false,
    badgeText: 'Sample Preset · Code Syntax',
    accuracyPercent: 96.4,
    accuracyText: '96.4%',
    correctChars: 118,
    missedChars: 4,
    totalTyped: 122,
    bestStreak: 28,
    comboText: 'Combo x3',
    isSamplePreset: true,
    wpmSamples: [62, 70, 76, 72, 81, 88, 79, 74],
    splits: [
      { label: '0–10s', wpm: 69 },
      { label: '10–20s', wpm: 76 },
      { label: '20–30s', wpm: 77 },
    ],
  },
};

export function getDefaultPresetResult(duration: TestDuration, mode: TestMode): SprintResult {
  const exact = RESULT_PRESETS[getPresetKey(duration, mode)];
  if (exact) return exact;
  const fallback = RESULT_PRESETS[`30-${mode}`] ?? RESULT_PRESETS[`${duration}-sprint`] ?? RESULT_PRESETS['30-sprint'];
  return {
    ...fallback,
    presetKey: getPresetKey(duration, mode),
    label: getPresetLabel(duration, mode),
    duration,
    mode,
  };
}
