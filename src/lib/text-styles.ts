/**
 * Unicode italic text style engine.
 *
 * Every style maps A-Z / a-z to italic or cursive codepoints in the
 * Mathematical Alphanumeric Symbols block (U+1D400-U+1D7FF). Those
 * characters are real Unicode text (not fonts/CSS) so they survive
 * copy/paste into plain-text contexts (bios, chat apps, etc). Unicode does
 * not define italic variants for CJK characters, digits, or punctuation.
 * Those characters simply pass through unchanged, same limitation every
 * Unicode text-style generator has.
 *
 * Two style collections are exported:
 *  - `TEXT_STYLES` — 16 pure italic variants (4 base × 4 decoration combos)
 *  - `CREATIVE_TEXT_STYLES` — 16 creative italic variants (script/cursive,
 *    slash overlay, decorated with symbols, alternating italic)
 *
 * Combining marks (underline, strikethrough, double underline, overline,
 * slash) are layered on top of compatible Latin/math characters. CJK, Kana,
 * and Hangul characters intentionally skip those marks because many fonts
 * render them as tofu boxes or misplaced glyphs.
 */

interface LetterMap {
  [char: string]: string;
}

function sequentialLetters(base: number): LetterMap {
  const map: LetterMap = {};
  for (let i = 0; i < 26; i++) {
    map[String.fromCharCode(65 + i)] = String.fromCodePoint(base + i);
    map[String.fromCharCode(97 + i)] = String.fromCodePoint(base + 26 + i);
  }
  return map;
}

function withExceptions(map: LetterMap, exceptions: LetterMap): LetterMap {
  return { ...map, ...exceptions };
}

function sequentialDigits(base: number): LetterMap {
  const map: LetterMap = {};
  for (let i = 0; i < 10; i++) {
    map[String(i)] = String.fromCodePoint(base + i);
  }
  return map;
}

function cp(hex: string): number {
  return parseInt(hex, 16);
}

const CJK_KANA_HANGUL_RE =
  /[\u1100-\u11FF\u2E80-\u2EFF\u2F00-\u2FDF\u3000-\u303F\u3040-\u30FF\u3130-\u318F\u31C0-\u31EF\u31F0-\u31FF\u3400-\u4DBF\u4E00-\u9FFF\uA960-\uA97F\uAC00-\uD7AF\uF900-\uFAFF]/u;

function canApplyCombiningMark(ch: string): boolean {
  return ch.trim().length > 0 && !CJK_KANA_HANGUL_RE.test(ch);
}

/** Shared substitution logic for both `applyStyle` and the gallery sample strings below.
 *  Letter/digit substitution and combining marks can be applied simultaneously,
 *  so e.g. "italic + underline" first maps Latin letters to their Mathematical
 *  Italic codepoints, then appends the underline combining mark to characters
 *  that render combining marks reliably.
 *  When `alternate` is true, only every other alphabetic character is styled
 *  (skipping spaces/punctuation), producing a "ransom-note" alternating effect.
 */
function transform(
  text: string,
  letters: LetterMap,
  digits?: LetterMap,
  combiningMark?: string,
  alternate?: boolean
): string {
  let alphaIndex = 0;
  return Array.from(text)
    .map((ch) => {
      if (ch === '\n') return ch;
      const isAlpha = (ch >= 'A' && ch <= 'Z') || (ch >= 'a' && ch <= 'z');
      if (alternate) {
        if (!isAlpha) return ch;
        if (alphaIndex % 2 !== 0) {
          alphaIndex++;
          return ch;
        }
        alphaIndex++;
      }
      let result = ch;
      if (digits && ch in digits) result = digits[ch];
      else if (ch in letters) result = letters[ch];
      if (combiningMark && canApplyCombiningMark(ch)) result += combiningMark;
      return result;
    })
    .join('');
}

// Legacy "Letterlike Symbols" holes that the regular-weight Script, Fraktur,
// and Double-Struck blocks reuse instead of dedicating fresh codepoints to.
const SCRIPT_EXCEPTIONS: LetterMap = {
  B: '\u212C',
  E: '\u2130',
  F: '\u2131',
  H: '\u210B',
  I: '\u2110',
  L: '\u2112',
  M: '\u2133',
  R: '\u211B',
  e: '\u212F',
  g: '\u210A',
  o: '\u2134',
};

const FRAKTUR_EXCEPTIONS: LetterMap = {
  C: '\u212D',
  H: '\u210C',
  I: '\u2111',
  R: '\u211C',
  Z: '\u2128',
};

const DOUBLE_STRUCK_EXCEPTIONS: LetterMap = {
  C: '\u2102',
  H: '\u210D',
  N: '\u2115',
  P: '\u2119',
  Q: '\u211A',
  R: '\u211D',
  Z: '\u2124',
};

const ITALIC_EXCEPTIONS: LetterMap = { h: '\u210E' };

export interface TextStyle {
  id: string;
  name: string;
  /** One-line description shown under the style name in the gallery. */
  description: string;
  /** Rendered sample used in the style gallery header. */
  sample: string;
  letters: LetterMap;
  digits?: LetterMap;
  /** Combining-mark decorations (underline/strikethrough/overline/etc.) applied on top of the letter substitution. */
  combiningMark?: string;
  /** Decorative symbol prepended to the output (e.g. "☆ "). */
  prefix?: string;
  /** Decorative symbol appended to the output (e.g. " ☆"). */
  suffix?: string;
  /** When true, only every other alphabetic character is styled. */
  alternate?: boolean;
}

const ITALIC_LETTERS = withExceptions(
  sequentialLetters(cp('1D434')),
  ITALIC_EXCEPTIONS
);
const BOLD_ITALIC_LETTERS = sequentialLetters(cp('1D468'));
const SCRIPT_LETTERS = withExceptions(
  sequentialLetters(cp('1D49C')),
  SCRIPT_EXCEPTIONS
);
const BOLD_SCRIPT_LETTERS = sequentialLetters(cp('1D4D0'));
const FRAKTUR_LETTERS = withExceptions(
  sequentialLetters(cp('1D504')),
  FRAKTUR_EXCEPTIONS
);
const BOLD_FRAKTUR_LETTERS = sequentialLetters(cp('1D56C'));
const SANS_SERIF_ITALIC_LETTERS = sequentialLetters(cp('1D608'));
const SANS_SERIF_BOLD_ITALIC_LETTERS = sequentialLetters(cp('1D63C'));

// Non-italic (upright) letter maps for the reverse converter gallery.
const BOLD_LETTERS = sequentialLetters(cp('1D400'));
const SANS_SERIF_LETTERS = sequentialLetters(cp('1D5A0'));
const SANS_SERIF_BOLD_LETTERS = sequentialLetters(cp('1D5D4'));
const MONOSPACE_LETTERS = sequentialLetters(cp('1D670'));
const DOUBLE_STRUCK_LETTERS = withExceptions(
  sequentialLetters(cp('1D538')),
  DOUBLE_STRUCK_EXCEPTIONS
);

// "Asian Block" / "Square Essence" style — maps Latin letters to visually
// similar CJK / halfwidth-katakana characters. Case-insensitive (both A and
// a map to the same glyph). Not part of the Mathematical Alphanumeric block,
// so these won't be reversed by toNormalText — that's expected for a creative
// decorative style.
const ASIAN_BLOCK_LETTERS: LetterMap = {
  A: '\uFF91',
  a: '\uFF91', // ﾑ
  B: '\u4E43',
  b: '\u4E43', // 乃
  C: '\u4E06',
  c: '\u4E06', // 丆
  D: '\u5200',
  d: '\u5200', // 刀
  E: '\u4E07',
  e: '\u4E07', // 乇
  F: '\uFF77',
  f: '\uFF77', // ｷ
  G: '\u30E0',
  g: '\u30E0', // ム
  H: '\u3093',
  h: '\u3093', // ん
  I: '\uFF89',
  i: '\uFF89', // ﾉ
  J: '\uFF8C',
  j: '\uFF8C', // ﾌ
  K: '\uFF7D',
  k: '\uFF7D', // ｽ
  L: '\uFF9A',
  l: '\uFF9A', // ﾚ
  M: '\uFF76',
  m: '\uFF76', // ﾶ
  N: '\u5200',
  n: '\u5200', // 刀
  O: '\u306E',
  o: '\u306E', // の
  P: '\uFF71',
  p: '\uFF71', // ｱ
  Q: '\u3044',
  q: '\u3044', // い
  R: '\u5C3A',
  r: '\u5C3A', // 尺
  S: '\u4E02',
  s: '\u4E02', // 丂
  T: '\uFF72',
  t: '\uFF72', // ｲ
  U: '\u51F5',
  u: '\u51F5', // 凵
  V: '\u2228',
  v: '\u2228', // ∨
  W: '\u30FD',
  w: '\u30FD', // ヽ
  X: '\u30E1',
  x: '\u30E1', // メ
  Y: '\uFF98',
  y: '\uFF98', // ﾘ
  Z: '\u4E59',
  z: '\u4E59', // 乙
};
const UNDERLINE_MARK = '\u0332';
const DOUBLE_UNDERLINE_MARK = '\u0333';
const STRIKETHROUGH_MARK = '\u0336';
const OVERLINE_MARK = '\u0305';
const SLASH_MARK = '\u0338';

// Unicode has no italic digits, so we use the closest matching mathematical
// digit variants as approximations. These are real Unicode characters that
// survive copy/paste to social media (TikTok, Twitter, YouTube) — the digits
// won't be truly "italic" but will look styled (bold / sans-serif) instead of
// plain, matching the visual weight of each italic base.
const BOLD_DIGITS = sequentialDigits(cp('1D7CE')); // 𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗
const SANS_SERIF_DIGITS = sequentialDigits(cp('1D7E2')); // 𝟢𝟣𝟤𝟥𝟦𝟧𝟨𝟩𝟪𝟫
const SANS_SERIF_BOLD_DIGITS = sequentialDigits(cp('1D7EC')); // 𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵
const DOUBLE_STRUCK_DIGITS = sequentialDigits(cp('1D7D8')); // 𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡
const MONOSPACE_DIGITS = sequentialDigits(cp('1D7F6')); // 𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿

/** Maps each letter-map to its closest matching digit-map. */
const DIGIT_MAP_BY_LETTERS = new Map<LetterMap, LetterMap>([
  [ITALIC_LETTERS, SANS_SERIF_DIGITS],
  [BOLD_ITALIC_LETTERS, BOLD_DIGITS],
  [SANS_SERIF_ITALIC_LETTERS, SANS_SERIF_DIGITS],
  [SANS_SERIF_BOLD_ITALIC_LETTERS, SANS_SERIF_BOLD_DIGITS],
  [SCRIPT_LETTERS, SANS_SERIF_DIGITS],
  [BOLD_SCRIPT_LETTERS, BOLD_DIGITS],
  [FRAKTUR_LETTERS, SANS_SERIF_DIGITS],
  [BOLD_FRAKTUR_LETTERS, BOLD_DIGITS],
  [BOLD_LETTERS, BOLD_DIGITS],
  [SANS_SERIF_LETTERS, SANS_SERIF_DIGITS],
  [SANS_SERIF_BOLD_LETTERS, SANS_SERIF_BOLD_DIGITS],
  [MONOSPACE_LETTERS, MONOSPACE_DIGITS],
  [DOUBLE_STRUCK_LETTERS, DOUBLE_STRUCK_DIGITS],
  // ASIAN_BLOCK_LETTERS intentionally excluded — different character set.
]);

export const TEXT_STYLES: TextStyle[] = [
  // ── Base italic styles ──────────────────────────────────────────────
  {
    id: 'italic',
    name: 'Italic',
    description: 'Classic mathematical italic',
    sample: transform('Italic', ITALIC_LETTERS),
    letters: ITALIC_LETTERS,
  },
  {
    id: 'bold-italic',
    name: 'Bold Italic',
    description: 'Bold with a slant',
    sample: transform('Bold Italic', BOLD_ITALIC_LETTERS),
    letters: BOLD_ITALIC_LETTERS,
  },
  {
    id: 'sans-serif-italic',
    name: 'Sans-Serif Italic',
    description: 'Modern slanted sans-serif',
    sample: transform('Sans Italic', SANS_SERIF_ITALIC_LETTERS),
    letters: SANS_SERIF_ITALIC_LETTERS,
  },
  {
    id: 'sans-serif-bold-italic',
    name: 'Sans-Serif Bold Italic',
    description: 'Modern bold slanted sans-serif',
    sample: transform('Sans Bold Italic', SANS_SERIF_BOLD_ITALIC_LETTERS),
    letters: SANS_SERIF_BOLD_ITALIC_LETTERS,
  },
  // ── Italic + combining marks ────────────────────────────────────────
  {
    id: 'italic-underline',
    name: 'Italic Underline',
    description: 'Italic with an underline',
    sample: transform(
      'Italic Under',
      ITALIC_LETTERS,
      undefined,
      UNDERLINE_MARK
    ),
    letters: ITALIC_LETTERS,
    combiningMark: UNDERLINE_MARK,
  },
  {
    id: 'italic-strikethrough',
    name: 'Italic Strikethrough',
    description: 'Italic crossed out',
    sample: transform(
      'Italic Strike',
      ITALIC_LETTERS,
      undefined,
      STRIKETHROUGH_MARK
    ),
    letters: ITALIC_LETTERS,
    combiningMark: STRIKETHROUGH_MARK,
  },
  {
    id: 'italic-double-underline',
    name: 'Italic Double Underline',
    description: 'Italic with a double underline',
    sample: transform(
      'Italic Dbl',
      ITALIC_LETTERS,
      undefined,
      DOUBLE_UNDERLINE_MARK
    ),
    letters: ITALIC_LETTERS,
    combiningMark: DOUBLE_UNDERLINE_MARK,
  },
  {
    id: 'italic-overline',
    name: 'Italic Overline',
    description: 'Italic with a line on top',
    sample: transform('Italic Over', ITALIC_LETTERS, undefined, OVERLINE_MARK),
    letters: ITALIC_LETTERS,
    combiningMark: OVERLINE_MARK,
  },
  // ── Bold italic + combining marks ───────────────────────────────────
  {
    id: 'bold-italic-underline',
    name: 'Bold Italic Underline',
    description: 'Bold italic with an underline',
    sample: transform(
      'Bold Italic Under',
      BOLD_ITALIC_LETTERS,
      undefined,
      UNDERLINE_MARK
    ),
    letters: BOLD_ITALIC_LETTERS,
    combiningMark: UNDERLINE_MARK,
  },
  {
    id: 'bold-italic-strikethrough',
    name: 'Bold Italic Strikethrough',
    description: 'Bold italic crossed out',
    sample: transform(
      'Bold Italic Strike',
      BOLD_ITALIC_LETTERS,
      undefined,
      STRIKETHROUGH_MARK
    ),
    letters: BOLD_ITALIC_LETTERS,
    combiningMark: STRIKETHROUGH_MARK,
  },
  {
    id: 'bold-italic-overline',
    name: 'Bold Italic Overline',
    description: 'Bold italic with a line on top',
    sample: transform(
      'Bold Italic Over',
      BOLD_ITALIC_LETTERS,
      undefined,
      OVERLINE_MARK
    ),
    letters: BOLD_ITALIC_LETTERS,
    combiningMark: OVERLINE_MARK,
  },
  // ── Sans-serif italic + combining marks ─────────────────────────────
  {
    id: 'sans-serif-italic-underline',
    name: 'Sans Italic Underline',
    description: 'Sans-serif italic with an underline',
    sample: transform(
      'Sans Italic Under',
      SANS_SERIF_ITALIC_LETTERS,
      undefined,
      UNDERLINE_MARK
    ),
    letters: SANS_SERIF_ITALIC_LETTERS,
    combiningMark: UNDERLINE_MARK,
  },
  {
    id: 'sans-serif-italic-strikethrough',
    name: 'Sans Italic Strikethrough',
    description: 'Sans-serif italic crossed out',
    sample: transform(
      'Sans Italic Strike',
      SANS_SERIF_ITALIC_LETTERS,
      undefined,
      STRIKETHROUGH_MARK
    ),
    letters: SANS_SERIF_ITALIC_LETTERS,
    combiningMark: STRIKETHROUGH_MARK,
  },
  {
    id: 'sans-serif-italic-overline',
    name: 'Sans Italic Overline',
    description: 'Sans-serif italic with a line on top',
    sample: transform(
      'Sans Italic Over',
      SANS_SERIF_ITALIC_LETTERS,
      undefined,
      OVERLINE_MARK
    ),
    letters: SANS_SERIF_ITALIC_LETTERS,
    combiningMark: OVERLINE_MARK,
  },
  // ── Sans-serif bold italic + combining marks ────────────────────────
  {
    id: 'sans-serif-bold-italic-underline',
    name: 'Sans Bold Italic Underline',
    description: 'Bold sans-serif italic with an underline',
    sample: transform(
      'Sans Bold Italic Under',
      SANS_SERIF_BOLD_ITALIC_LETTERS,
      undefined,
      UNDERLINE_MARK
    ),
    letters: SANS_SERIF_BOLD_ITALIC_LETTERS,
    combiningMark: UNDERLINE_MARK,
  },
  {
    id: 'sans-serif-bold-italic-strikethrough',
    name: 'Sans Bold Italic Strikethrough',
    description: 'Bold sans-serif italic crossed out',
    sample: transform(
      'Sans Bold Italic Strike',
      SANS_SERIF_BOLD_ITALIC_LETTERS,
      undefined,
      STRIKETHROUGH_MARK
    ),
    letters: SANS_SERIF_BOLD_ITALIC_LETTERS,
    combiningMark: STRIKETHROUGH_MARK,
  },
  {
    id: 'sans-serif-bold-italic-overline',
    name: 'Sans Bold Italic Overline',
    description: 'Bold sans-serif italic with a line on top',
    sample: transform(
      'Sans Bold Italic Over',
      SANS_SERIF_BOLD_ITALIC_LETTERS,
      undefined,
      OVERLINE_MARK
    ),
    letters: SANS_SERIF_BOLD_ITALIC_LETTERS,
    combiningMark: OVERLINE_MARK,
  },
];

/** Styles that carry a genuine Unicode mapping for Latin letters (used to build the primary preview). */
export const PRIMARY_STYLE = TEXT_STYLES[0];

/** Every codepoint used as a substitution target across all styles + their legacy exception aliases, used by the reverse converter. */
const MATH_ALPHANUMERIC_START = 0x1d400;
const MATH_ALPHANUMERIC_END = 0x1d7ff;
const LEGACY_ALIASES = new Set<number>(
  [
    SCRIPT_EXCEPTIONS,
    FRAKTUR_EXCEPTIONS,
    DOUBLE_STRUCK_EXCEPTIONS,
    ITALIC_EXCEPTIONS,
  ].flatMap((map) => Object.values(map).map((ch) => ch.codePointAt(0)!))
);

function isStyledAlphanumeric(codePoint: number): boolean {
  return (
    (codePoint >= MATH_ALPHANUMERIC_START &&
      codePoint <= MATH_ALPHANUMERIC_END) ||
    LEGACY_ALIASES.has(codePoint)
  );
}

const COMBINING_MARKS = new Set(
  TEXT_STYLES.filter((s) => s.combiningMark).map((s) => s.combiningMark!)
);

/** Apply a style to arbitrary text. Characters without a mapping pass through unchanged. */
export function applyStyle(text: string, style: TextStyle): string {
  const transformed = transform(
    text,
    style.letters,
    style.digits,
    style.combiningMark,
    style.alternate
  );
  if (style.prefix || style.suffix) {
    return `${style.prefix ?? ''}${transformed}${style.suffix ?? ''}`;
  }
  return transformed;
}

// ────────────────────────────────────────────────────────────────────────
// Creative italic styles — script/cursive, slashed, decorated, alternating
// ────────────────────────────────────────────────────────────────────────

/** Helper to build a decorated sample (prefix + styled text + suffix). */
function dec(
  text: string,
  prefix: string,
  suffix: string,
  letters: LetterMap,
  mark?: string
): string {
  return `${prefix}${transform(text, letters, undefined, mark)}${suffix}`;
}

export const CREATIVE_TEXT_STYLES: TextStyle[] = [
  // ── Script / cursive italic ──────────────────────────────────────────
  {
    id: 'script',
    name: 'Script Italic',
    description: 'Elegant cursive handwriting',
    sample: transform('Script', SCRIPT_LETTERS),
    letters: SCRIPT_LETTERS,
  },
  {
    id: 'bold-script',
    name: 'Bold Script Italic',
    description: 'Bold cursive flourish',
    sample: transform('Bold Script', BOLD_SCRIPT_LETTERS),
    letters: BOLD_SCRIPT_LETTERS,
  },
  {
    id: 'script-underline',
    name: 'Script Underline',
    description: 'Cursive with an underline',
    sample: transform(
      'Script Under',
      SCRIPT_LETTERS,
      undefined,
      UNDERLINE_MARK
    ),
    letters: SCRIPT_LETTERS,
    combiningMark: UNDERLINE_MARK,
  },
  {
    id: 'bold-script-strikethrough',
    name: 'Bold Script Strike',
    description: 'Bold cursive crossed out',
    sample: transform(
      'Bold Script',
      BOLD_SCRIPT_LETTERS,
      undefined,
      STRIKETHROUGH_MARK
    ),
    letters: BOLD_SCRIPT_LETTERS,
    combiningMark: STRIKETHROUGH_MARK,
  },
  // ── Italic with slash overlay ────────────────────────────────────────
  {
    id: 'italic-slash',
    name: 'Italic Slash',
    description: 'Italic with a slash through',
    sample: transform('Italic Slash', ITALIC_LETTERS, undefined, SLASH_MARK),
    letters: ITALIC_LETTERS,
    combiningMark: SLASH_MARK,
  },
  {
    id: 'bold-italic-slash',
    name: 'Bold Italic Slash',
    description: 'Bold italic slashed',
    sample: transform('Bold Slash', BOLD_ITALIC_LETTERS, undefined, SLASH_MARK),
    letters: BOLD_ITALIC_LETTERS,
    combiningMark: SLASH_MARK,
  },
  {
    id: 'sans-italic-slash',
    name: 'Sans Italic Slash',
    description: 'Sans italic slashed',
    sample: transform(
      'Sans Slash',
      SANS_SERIF_ITALIC_LETTERS,
      undefined,
      SLASH_MARK
    ),
    letters: SANS_SERIF_ITALIC_LETTERS,
    combiningMark: SLASH_MARK,
  },
  {
    id: 'sans-bold-italic-slash',
    name: 'Sans Bold Italic Slash',
    description: 'Bold sans italic slashed',
    sample: transform(
      'Sans Bold Slash',
      SANS_SERIF_BOLD_ITALIC_LETTERS,
      undefined,
      SLASH_MARK
    ),
    letters: SANS_SERIF_BOLD_ITALIC_LETTERS,
    combiningMark: SLASH_MARK,
  },
  // ── Decorated italic ─────────────────────────────────────────────────
  {
    id: 'italic-stars',
    name: 'Italic Stars',
    description: 'Italic framed by stars',
    sample: dec('Stars', '☆ ', ' ☆', ITALIC_LETTERS),
    letters: ITALIC_LETTERS,
    prefix: '☆ ',
    suffix: ' ☆',
  },
  {
    id: 'italic-sparkles',
    name: 'Italic Sparkles',
    description: 'Italic with sparkles',
    sample: dec('Sparkle', '✨ ', ' ✨', ITALIC_LETTERS),
    letters: ITALIC_LETTERS,
    prefix: '✨ ',
    suffix: ' ✨',
  },
  {
    id: 'italic-quotes',
    name: 'Italic Quotes',
    description: 'Italic in quote marks',
    sample: dec('Quote', '❝ ', ' ❞', ITALIC_LETTERS),
    letters: ITALIC_LETTERS,
    prefix: '❝ ',
    suffix: ' ❞',
  },
  {
    id: 'italic-brackets',
    name: 'Italic Brackets',
    description: 'Italic in lenticular brackets',
    sample: dec('Bracket', '【 ', ' 】', ITALIC_LETTERS),
    letters: ITALIC_LETTERS,
    prefix: '【 ',
    suffix: ' 】',
  },
  {
    id: 'italic-flowers',
    name: 'Italic Flowers',
    description: 'Italic framed by flowers',
    sample: dec('Flower', '❀ ', ' ❀', ITALIC_LETTERS),
    letters: ITALIC_LETTERS,
    prefix: '❀ ',
    suffix: ' ❀',
  },
  {
    id: 'italic-arrow',
    name: 'Italic Arrow',
    description: 'Italic with arrow markers',
    sample: dec('Arrow', '➜ ', ' ➜', ITALIC_LETTERS),
    letters: ITALIC_LETTERS,
    prefix: '➜ ',
    suffix: ' ➜',
  },
  // ── Alternating italic ───────────────────────────────────────────────
  {
    id: 'alternating-italic',
    name: 'Alternating Italic',
    description: 'Every other letter italicized',
    sample: transform(
      'Alternating',
      ITALIC_LETTERS,
      undefined,
      undefined,
      true
    ),
    letters: ITALIC_LETTERS,
    alternate: true,
  },
  {
    id: 'alternating-bold-italic',
    name: 'Alternating Bold Italic',
    description: 'Every other letter bold italic',
    sample: transform(
      'Alt Bold',
      BOLD_ITALIC_LETTERS,
      undefined,
      undefined,
      true
    ),
    letters: BOLD_ITALIC_LETTERS,
    alternate: true,
  },
  // ── Gothic / blackletter (from Creative Fabrica) ────────────────────
  {
    id: 'gothic-reverie',
    name: 'Gothic Reverie',
    description: 'Medieval blackletter elegance',
    sample: transform('Gothic', FRAKTUR_LETTERS),
    letters: FRAKTUR_LETTERS,
  },
  {
    id: 'gothic-intrigue',
    name: 'Gothic Intrigue',
    description: 'Bold gothic blackletter',
    sample: transform('Bold Gothic', BOLD_FRAKTUR_LETTERS),
    letters: BOLD_FRAKTUR_LETTERS,
  },
  // ── Asian block (from Creative Fabrica "Square Essence") ────────────
  {
    id: 'square-essence',
    name: 'Square Essence',
    description: 'Asian block letter style',
    sample: transform('Square', ASIAN_BLOCK_LETTERS),
    letters: ASIAN_BLOCK_LETTERS,
  },
  // ── Emoji-decorated script (from Creative Fabrica) ──────────────────
  {
    id: 'harmonious-vibes',
    name: 'Harmonious Vibes',
    description: 'Bold script with peace signs',
    sample: dec('Harmony', '✌', '✌', BOLD_SCRIPT_LETTERS),
    letters: BOLD_SCRIPT_LETTERS,
    prefix: '✌',
    suffix: '✌',
  },
  {
    id: 'gastronomic-fusion',
    name: 'Gastronomic Fusion',
    description: 'Bold script with food emojis',
    sample: dec('Food', '🍕🍟🥪 ', ' 🥙🥡🍖', BOLD_SCRIPT_LETTERS),
    letters: BOLD_SCRIPT_LETTERS,
    prefix: '🍕🍟🥪 ',
    suffix: ' 🥙🥡🍖',
  },
];

// ────────────────────────────────────────────────────────────────────────
// Normal (upright) text styles — used in the reverse converter gallery.
// Non-italic Unicode variants: Bold, Sans-Serif, Monospace, Double-Struck,
// Script, Fraktur, etc., with optional combining-mark decorations.
// ────────────────────────────────────────────────────────────────────────

export const NORMAL_TEXT_STYLES: TextStyle[] = [
  // ── Base upright styles ─────────────────────────────────────────────
  {
    id: 'normal',
    name: 'Normal',
    description: 'Plain text, no styling',
    sample: 'Normal',
    letters: {},
  },
  {
    id: 'bold',
    name: 'Bold',
    description: 'Bold upright',
    sample: transform('Bold', BOLD_LETTERS),
    letters: BOLD_LETTERS,
  },
  {
    id: 'sans-serif',
    name: 'Sans-Serif',
    description: 'Clean sans-serif',
    sample: transform('Sans', SANS_SERIF_LETTERS),
    letters: SANS_SERIF_LETTERS,
  },
  {
    id: 'sans-serif-bold',
    name: 'Sans-Serif Bold',
    description: 'Bold sans-serif',
    sample: transform('Sans Bold', SANS_SERIF_BOLD_LETTERS),
    letters: SANS_SERIF_BOLD_LETTERS,
  },
  {
    id: 'monospace',
    name: 'Monospace',
    description: 'Fixed-width typewriter',
    sample: transform('Mono', MONOSPACE_LETTERS),
    letters: MONOSPACE_LETTERS,
  },
  {
    id: 'double-struck',
    name: 'Double-Struck',
    description: 'Hollow outline letters',
    sample: transform('Double', DOUBLE_STRUCK_LETTERS),
    letters: DOUBLE_STRUCK_LETTERS,
  },
  {
    id: 'script',
    name: 'Script',
    description: 'Elegant cursive',
    sample: transform('Script', SCRIPT_LETTERS),
    letters: SCRIPT_LETTERS,
  },
  {
    id: 'bold-script',
    name: 'Bold Script',
    description: 'Bold cursive flourish',
    sample: transform('Bold Script', BOLD_SCRIPT_LETTERS),
    letters: BOLD_SCRIPT_LETTERS,
  },
  {
    id: 'fraktur',
    name: 'Fraktur',
    description: 'Gothic blackletter',
    sample: transform('Fraktur', FRAKTUR_LETTERS),
    letters: FRAKTUR_LETTERS,
  },
  {
    id: 'bold-fraktur',
    name: 'Bold Fraktur',
    description: 'Bold gothic blackletter',
    sample: transform('Bold Fraktur', BOLD_FRAKTUR_LETTERS),
    letters: BOLD_FRAKTUR_LETTERS,
  },
  // ── Upright + combining marks ───────────────────────────────────────
  {
    id: 'bold-underline',
    name: 'Bold Underline',
    description: 'Bold with an underline',
    sample: transform('Bold Under', BOLD_LETTERS, undefined, UNDERLINE_MARK),
    letters: BOLD_LETTERS,
    combiningMark: UNDERLINE_MARK,
  },
  {
    id: 'bold-strikethrough',
    name: 'Bold Strikethrough',
    description: 'Bold crossed out',
    sample: transform(
      'Bold Strike',
      BOLD_LETTERS,
      undefined,
      STRIKETHROUGH_MARK
    ),
    letters: BOLD_LETTERS,
    combiningMark: STRIKETHROUGH_MARK,
  },
  {
    id: 'bold-overline',
    name: 'Bold Overline',
    description: 'Bold with a line on top',
    sample: transform('Bold Over', BOLD_LETTERS, undefined, OVERLINE_MARK),
    letters: BOLD_LETTERS,
    combiningMark: OVERLINE_MARK,
  },
  {
    id: 'sans-serif-bold-underline',
    name: 'Sans Bold Underline',
    description: 'Bold sans-serif with underline',
    sample: transform(
      'Sans Bold Under',
      SANS_SERIF_BOLD_LETTERS,
      undefined,
      UNDERLINE_MARK
    ),
    letters: SANS_SERIF_BOLD_LETTERS,
    combiningMark: UNDERLINE_MARK,
  },
  {
    id: 'sans-serif-bold-strikethrough',
    name: 'Sans Bold Strikethrough',
    description: 'Bold sans-serif crossed out',
    sample: transform(
      'Sans Bold Strike',
      SANS_SERIF_BOLD_LETTERS,
      undefined,
      STRIKETHROUGH_MARK
    ),
    letters: SANS_SERIF_BOLD_LETTERS,
    combiningMark: STRIKETHROUGH_MARK,
  },
  {
    id: 'monospace-underline',
    name: 'Monospace Underline',
    description: 'Typewriter with underline',
    sample: transform(
      'Mono Under',
      MONOSPACE_LETTERS,
      undefined,
      UNDERLINE_MARK
    ),
    letters: MONOSPACE_LETTERS,
    combiningMark: UNDERLINE_MARK,
  },
  {
    id: 'double-struck-underline',
    name: 'Double-Struck Underline',
    description: 'Hollow letters with underline',
    sample: transform(
      'Double Under',
      DOUBLE_STRUCK_LETTERS,
      undefined,
      UNDERLINE_MARK
    ),
    letters: DOUBLE_STRUCK_LETTERS,
    combiningMark: UNDERLINE_MARK,
  },
  {
    id: 'script-underline',
    name: 'Script Underline',
    description: 'Cursive with underline',
    sample: transform(
      'Script Under',
      SCRIPT_LETTERS,
      undefined,
      UNDERLINE_MARK
    ),
    letters: SCRIPT_LETTERS,
    combiningMark: UNDERLINE_MARK,
  },
];

// Include creative-style and normal-style combining marks in the reverse-converter strip set.
for (const style of CREATIVE_TEXT_STYLES) {
  if (style.combiningMark) COMBINING_MARKS.add(style.combiningMark);
}
for (const style of NORMAL_TEXT_STYLES) {
  if (style.combiningMark) COMBINING_MARKS.add(style.combiningMark);
}

// Auto-assign digit maps to every style based on its letter map. Unicode has
// no italic digits, so we use the closest matching mathematical digit variant
// (bold / sans-serif / sans-serif bold) as an approximation. This makes digits
// look styled when copied to plain-text-only platforms (TikTok, Twitter, etc.).
for (const style of [
  ...TEXT_STYLES,
  ...CREATIVE_TEXT_STYLES,
  ...NORMAL_TEXT_STYLES,
]) {
  if (!style.digits) {
    const digitMap = DIGIT_MAP_BY_LETTERS.get(style.letters);
    if (digitMap) style.digits = digitMap;
  }
}

/**
 * Primary "italic" output used for the main preview box. Latin letters get a
 * real Unicode italic substitution; digits get the closest matching
 * mathematical digit variant (sans-serif). CJK characters and punctuation
 * pass through unchanged in plain text — the `<i>` tag in the HTML version
 * extends italic styling to them in rich-text targets (Word, Gmail, Docs,
 * Notion), the one thing Unicode alone can't do.
 */
export function toItalicPlain(text: string): string {
  return applyStyle(text, PRIMARY_STYLE);
}

export function toItalicHtml(text: string): string {
  const escaped = toItalicPlain(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br/>');
  return `<i style="font-style:italic;">${escaped}</i>`;
}

/**
 * Wrap already-styled plain text in an `<i>` tag for rich-text clipboard
 * copy. Unicode italic covers Latin letters; the `<i>` tag extends italic
 * styling to CJK characters, digits, and punctuation when pasted into
 * rich-text targets (Word, Gmail, Docs, Notion) — the one thing Unicode
 * alone cannot do.
 */
export function styledTextToHtml(styledText: string): string {
  const escaped = styledText
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br/>');
  return `<i style="font-style:italic;">${escaped}</i>`;
}

/**
 * Reverse converter: strips any of the Unicode style substitutions above
 * (via each character's Unicode compatibility decomposition) plus our own
 * combining marks, restoring plain text. Works on styled text from this
 * tool *or* anything else built on the same Mathematical Alphanumeric block.
 */
export function toNormalText(text: string): string {
  return Array.from(text)
    .filter((ch) => !COMBINING_MARKS.has(ch))
    .map((ch) => {
      const codePoint = ch.codePointAt(0)!;
      if (!isStyledAlphanumeric(codePoint)) return ch;
      // Mathematical Alphanumeric Symbols (and their legacy letterlike
      // aliases) declare a <font> compatibility decomposition to the plain
      // ASCII letter/digit, e.g. "𝑖".normalize('NFKD') === 'i'.
      const decomposed = ch.normalize('NFKD');
      return decomposed[0] ?? ch;
    })
    .join('');
}
