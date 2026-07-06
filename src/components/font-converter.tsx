import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Eraser,
} from 'lucide-react';
import { toast } from 'sonner';

import {
  applyStyle,
  CREATIVE_TEXT_STYLES,
  NORMAL_TEXT_STYLES,
  styledTextToHtml,
  TEXT_STYLES,
  toNormalText,
  type TextStyle,
} from '@/lib/text-styles';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

export interface FontConverterLabels {
  tabConvert: string;
  tabReverse: string;
  inputLabel: string;
  inputPlaceholder: string;
  clear: string;
  charCount: (count: number) => string;
  copyPlain: string;
  copied: string;
  copyFailed: string;
  galleryTitle: string;
  galleryHint: string;
  creativeGalleryTitle: string;
  creativeGalleryHint: string;
  reverseGalleryTitle: string;
  reverseGalleryHint: string;
  showMore: (count: number) => string;
  hide: string;
  copyStyle: string;
  exportImage: string;
  imageDownloaded: string;
  imageExportFailed: string;
  reverseInputLabel: string;
  reverseInputPlaceholder: string;
}

const DEFAULT_SAMPLE = 'Type your text here';
/** Style cards at these indexes can be selected with a number key (1-9). */
const KEYBOARD_SELECTABLE_COUNT = 9;
/** Number of cards shown before the "Show More" button. */
const VISIBLE_CARD_COUNT = 9;
type ImageFormat = 'png' | 'jpg' | 'svg';
type LineDecoration =
  | 'underline'
  | 'double-underline'
  | 'strikethrough'
  | 'overline';

const LINE_DECORATION_MARKS = new Set(['\u0332', '\u0333', '\u0336', '\u0305']);
const LINE_DECORATION_RE = /[\u0332\u0333\u0336\u0305]/gu;

function getLineDecoration(style: TextStyle): LineDecoration | undefined {
  switch (style.combiningMark) {
    case '\u0332':
      return 'underline';
    case '\u0333':
      return 'double-underline';
    case '\u0336':
      return 'strikethrough';
    case '\u0305':
      return 'overline';
    default:
      return undefined;
  }
}

function getVisualText(value: string, style: TextStyle) {
  if (!style.combiningMark || !LINE_DECORATION_MARKS.has(style.combiningMark)) {
    return value;
  }
  return value.replace(LINE_DECORATION_RE, '');
}

function getPreviewDecorationStyle(
  style: TextStyle
): CSSProperties | undefined {
  const decoration = getLineDecoration(style);
  if (!decoration) return undefined;

  return {
    textDecorationLine:
      decoration === 'strikethrough'
        ? 'line-through'
        : decoration === 'overline'
          ? 'overline'
          : 'underline',
    textDecorationStyle: decoration === 'double-underline' ? 'double' : 'solid',
    textDecorationThickness: '0.06em',
    textUnderlineOffset: '0.15em',
  };
}

function StylePreview({
  value,
  style,
  italic = true,
}: {
  value: string;
  style: TextStyle;
  italic?: boolean;
}) {
  return (
    <div
      className={cn(
        'bg-muted/40 rounded-md border px-3 py-2.5 text-xl break-words',
        italic && 'italic'
      )}
      style={getPreviewDecorationStyle(style)}
    >
      {getVisualText(value, style)}
    </div>
  );
}

function CopyIconButton({
  onCopy,
  label,
  failedLabel,
  disabled,
  className,
  variant = 'ghost',
}: {
  onCopy: () => Promise<void>;
  label: string;
  failedLabel: string;
  disabled?: boolean;
  className?: string;
  variant?: 'ghost' | 'outline' | 'default' | 'secondary';
}) {
  const [copied, setCopied] = useState(false);

  async function handleClick() {
    try {
      await onCopy();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error(failedLabel);
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      onClick={handleClick}
      disabled={disabled}
      className={cn('gap-1.5', className)}
      aria-label={label}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {label}
    </Button>
  );
}

function ImageExportButton({
  onExport,
  label,
  failedLabel,
  disabled,
}: {
  onExport: (format: ImageFormat) => Promise<void>;
  label: string;
  failedLabel: string;
  disabled?: boolean;
}) {
  const [exported, setExported] = useState(false);

  async function handleExport(format: ImageFormat) {
    try {
      await onExport(format);
      setExported(true);
      window.setTimeout(() => setExported(false), 1500);
    } catch {
      toast.error(failedLabel);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            className="gap-1.5"
            aria-label={label}
          >
            {exported ? (
              <Check className="size-3.5" />
            ) : (
              <Download className="size-3.5" />
            )}
            {label}
            <ChevronDown className="size-3.5" />
          </Button>
        }
      />
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => handleExport('png')}>
          PNG
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport('jpg')}>
          JPG
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport('svg')}>
          SVG
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

async function copyPlainText(text: string) {
  await navigator.clipboard.writeText(text);
}

/**
 * Copy both plain text (Unicode styled) and HTML (styled + `<i>` wrapper)
 * to the clipboard. Rich-text editors (Word, Gmail, Docs) pick up the HTML
 * so CJK characters and digits also appear italic via CSS. Plain-text targets
 * get the Unicode-only version. Falls back to plain text on older browsers.
 */
async function copyRichText(plainText: string, htmlText: string) {
  if (typeof ClipboardItem !== 'undefined') {
    try {
      const item = new ClipboardItem({
        'text/plain': new Blob([plainText], { type: 'text/plain' }),
        'text/html': new Blob([htmlText], { type: 'text/html' }),
      });
      await navigator.clipboard.write([item]);
      return;
    } catch {
      // fall through to plain-text fallback
    }
  }
  await navigator.clipboard.writeText(plainText);
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
) {
  const lines: string[] = [];
  const paragraphs = text.split('\n');

  for (const paragraph of paragraphs) {
    if (!paragraph) {
      lines.push('');
      continue;
    }

    let line = '';
    for (const token of paragraph.match(/\s+|\S+/gu) ?? []) {
      const candidate = `${line}${token}`;
      if (!line || ctx.measureText(candidate).width <= maxWidth) {
        line = candidate;
        continue;
      }

      if (ctx.measureText(token).width > maxWidth) {
        for (const char of Array.from(token)) {
          const charCandidate = `${line}${char}`;
          if (line && ctx.measureText(charCandidate).width > maxWidth) {
            lines.push(line.trimEnd());
            line = char;
          } else {
            line = charCandidate;
          }
        }
      } else {
        lines.push(line.trimEnd());
        line = token.trimStart();
      }
    }

    lines.push(line.trimEnd());
  }

  return lines;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: 'image/png' | 'image/jpeg',
  quality?: number
) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not export image.'));
      },
      type,
      quality
    );
  });
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeSvgText(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getImageTextSize(text: string) {
  if (text.length > 260) return 40;
  if (text.length > 140) return 52;
  return 72;
}

function getSafeStyleName(styleName: string) {
  return styleName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'style';
}

function getImageFont(textSize: number, italic = true) {
  return `${italic ? 'italic ' : ''}700 ${textSize}px Georgia, "Times New Roman", "Noto Serif CJK SC", "Noto Serif SC", serif`;
}

function getTextImageLayout(
  ctx: CanvasRenderingContext2D,
  text: string,
  textSize: number
) {
  const padding = 24;
  const maxLineWidth = 1000;
  const textLineHeight = Math.round(textSize * 1.35);
  const lines = wrapCanvasText(ctx, text, maxLineWidth);
  const contentWidth = Math.max(
    1,
    ...lines.map((line) => ctx.measureText(line).width)
  );
  return {
    lines,
    padding,
    textLineHeight,
    width: Math.ceil(contentWidth + padding * 2),
    height: Math.ceil(padding * 2 + Math.max(lines.length, 1) * textLineHeight),
  };
}

function drawCanvasLineDecoration(
  ctx: CanvasRenderingContext2D,
  line: string,
  x: number,
  y: number,
  textSize: number,
  decoration: LineDecoration
) {
  const width = ctx.measureText(line).width;
  const lineWidth = Math.max(2, textSize * 0.045);
  const positions =
    decoration === 'underline'
      ? [y + textSize * 1.02]
      : decoration === 'double-underline'
        ? [y + textSize * 1.02, y + textSize * 1.12]
        : decoration === 'strikethrough'
          ? [y + textSize * 0.58]
          : [y + textSize * 0.08];

  ctx.save();
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  for (const position of positions) {
    ctx.beginPath();
    ctx.moveTo(x, position);
    ctx.lineTo(x + width, position);
    ctx.stroke();
  }
  ctx.restore();
}

function getSvgTextDecoration(decoration?: LineDecoration) {
  if (!decoration) return '';
  const line =
    decoration === 'strikethrough'
      ? 'line-through'
      : decoration === 'overline'
        ? 'overline'
        : 'underline';
  return ` text-decoration="${line}"`;
}

async function downloadTextSvg(text: string, style: TextStyle, italic = true) {
  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');
  if (!measureCtx) throw new Error('Canvas is not supported.');

  const textSize = getImageTextSize(text);
  const visualText = getVisualText(text, style);
  const decoration = getLineDecoration(style);
  measureCtx.font = getImageFont(textSize, italic);
  const { lines, padding, textLineHeight, width, height } = getTextImageLayout(
    measureCtx,
    visualText,
    textSize
  );
  const fontFamily =
    'Georgia, "Times New Roman", "Noto Serif CJK SC", "Noto Serif SC", serif';
  const tspans = lines
    .map(
      (line, index) =>
        `<tspan x="${padding}" y="${padding + index * textLineHeight}">${escapeSvgText(line)}</tspan>`
    )
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><text fill="#111827" font-family="${escapeSvgText(fontFamily)}" font-size="${textSize}" font-style="${italic ? 'italic' : 'normal'}" font-weight="700" dominant-baseline="text-before-edge" xml:space="preserve"${getSvgTextDecoration(decoration)}>${tspans}</text></svg>`;
  downloadBlob(
    new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }),
    `italic-text-${getSafeStyleName(style.name)}.svg`
  );
}

async function downloadTextImage(
  text: string,
  style: TextStyle,
  format: ImageFormat,
  italic = true
) {
  if (format === 'svg') {
    await downloadTextSvg(text, style, italic);
    return;
  }

  const scale = Math.max(window.devicePixelRatio || 1, 1);
  const textSize = getImageTextSize(text);
  const visualText = getVisualText(text, style);
  const decoration = getLineDecoration(style);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not supported.');

  ctx.font = getImageFont(textSize, italic);
  const { lines, padding, textLineHeight, width, height } = getTextImageLayout(
    ctx,
    visualText,
    textSize
  );

  const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
  canvas.width = width * scale;
  canvas.height = height * scale;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.scale(scale, scale);

  if (format === 'jpg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }

  ctx.fillStyle = '#111827';
  ctx.font = getImageFont(textSize, italic);
  ctx.textBaseline = 'top';
  lines.forEach((line, index) => {
    const y = padding + index * textLineHeight;
    ctx.fillText(line, padding, y);
    if (decoration) {
      drawCanvasLineDecoration(ctx, line, padding, y, textSize, decoration);
    }
  });

  const blob = await canvasToBlob(
    canvas,
    mimeType,
    format === 'jpg' ? 0.92 : undefined
  );
  downloadBlob(blob, `italic-text-${getSafeStyleName(style.name)}.${format}`);
}

export function FontConverter({ labels }: { labels: FontConverterLabels }) {
  const [text, setText] = useState('');
  const [reverseText, setReverseText] = useState('');
  const [selectedStyleId, setSelectedStyleId] = useState(TEXT_STYLES[0].id);
  const [showAllStandard, setShowAllStandard] = useState(false);
  const [showAllCreative, setShowAllCreative] = useState(false);
  const [showAllNormal, setShowAllNormal] = useState(false);

  const hasText = text.trim().length > 0;
  const hasReverseText = reverseText.trim().length > 0;
  const normalized = useMemo(() => toNormalText(reverseText), [reverseText]);

  // Number keys 1-9 select the matching style card, mirroring a physical
  // keypad. Ignored while the user is typing in a text field.
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'INPUT' ||
        target?.isContentEditable
      ) {
        return;
      }
      const index = Number(e.key) - 1;
      if (
        Number.isInteger(index) &&
        index >= 0 &&
        index < Math.min(KEYBOARD_SELECTABLE_COUNT, TEXT_STYLES.length)
      ) {
        setSelectedStyleId(TEXT_STYLES[index].id);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  async function handleCopyStyleCard(value: string) {
    await copyRichText(value, styledTextToHtml(value));
    toast.success(labels.copied);
  }

  async function handleExportStyleCard(
    value: string,
    style: TextStyle,
    format: ImageFormat,
    italic = true
  ) {
    await downloadTextImage(value, style, format, italic);
    toast.success(labels.imageDownloaded);
  }

  async function handleCopyNormalCard(value: string) {
    await copyPlainText(value);
    toast.success(labels.copied);
  }

  return (
    <div id="converter" className="mx-auto max-w-6xl">
      <Tabs defaultValue="convert" className="flex-col">
        <TabsList className="mx-auto mb-8 h-11 w-fit">
          <TabsTrigger
            value="convert"
            className="flex-1 text-base sm:flex-none sm:px-6"
          >
            {labels.tabConvert}
          </TabsTrigger>
          <TabsTrigger
            value="reverse"
            className="flex-1 text-base sm:flex-none sm:px-6"
          >
            {labels.tabReverse}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="convert" className="space-y-10">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="italic-input" className="text-lg font-medium">
                {labels.inputLabel}
              </label>
              {text.length > 0 && (
                <button
                  type="button"
                  onClick={() => setText('')}
                  className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm transition-colors"
                >
                  <Eraser className="size-4" />
                  {labels.clear}
                </button>
              )}
            </div>
            <Textarea
              id="italic-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={labels.inputPlaceholder}
              className="min-h-44 text-xl"
              autoFocus
            />
            <p className="text-muted-foreground text-right text-xs">
              {labels.charCount(text.length)}
            </p>
          </div>

          <div className="space-y-4">
            <div className="text-center">
              <p className="text-lg font-medium">{labels.galleryTitle}</p>
              <p className="text-muted-foreground text-sm">
                {labels.galleryHint}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {TEXT_STYLES.slice(0, VISIBLE_CARD_COUNT).map((style, index) => {
                const value = applyStyle(
                  hasText ? text : DEFAULT_SAMPLE,
                  style
                );
                const selected = selectedStyleId === style.id;
                return (
                  <div
                    key={style.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={selected}
                    onClick={() => setSelectedStyleId(style.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedStyleId(style.id);
                      }
                    }}
                    className={cn(
                      'flex cursor-pointer flex-col gap-2 rounded-xl border p-4 text-left transition-colors',
                      selected
                        ? 'border-primary bg-primary/5 ring-primary ring-1'
                        : 'border-border bg-background hover:border-primary/40'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">
                          {style.name}
                          {index < KEYBOARD_SELECTABLE_COUNT && (
                            <sup className="text-muted-foreground ml-1 text-[10px] font-normal">
                              {index + 1}
                            </sup>
                          )}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {style.description}
                        </p>
                      </div>
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex shrink-0 flex-wrap justify-end gap-1.5"
                      >
                        <CopyIconButton
                          onCopy={() => handleCopyStyleCard(value)}
                          label={labels.copyStyle}
                          failedLabel={labels.copyFailed}
                          variant="outline"
                          disabled={!hasText}
                        />
                        <ImageExportButton
                          onExport={(format) =>
                            handleExportStyleCard(value, style, format)
                          }
                          label={labels.exportImage}
                          failedLabel={labels.imageExportFailed}
                          disabled={!hasText}
                        />
                      </div>
                    </div>
                    <StylePreview value={value} style={style} />
                  </div>
                );
              })}
            </div>
            {showAllStandard && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {TEXT_STYLES.slice(VISIBLE_CARD_COUNT).map((style) => {
                  const value = applyStyle(
                    hasText ? text : DEFAULT_SAMPLE,
                    style
                  );
                  const selected = selectedStyleId === style.id;
                  return (
                    <div
                      key={style.id}
                      role="button"
                      tabIndex={0}
                      aria-pressed={selected}
                      onClick={() => setSelectedStyleId(style.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedStyleId(style.id);
                        }
                      }}
                      className={cn(
                        'flex cursor-pointer flex-col gap-2 rounded-xl border p-4 text-left transition-colors',
                        selected
                          ? 'border-primary bg-primary/5 ring-primary ring-1'
                          : 'border-border bg-background hover:border-primary/40'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{style.name}</p>
                          <p className="text-muted-foreground text-xs">
                            {style.description}
                          </p>
                        </div>
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="flex shrink-0 flex-wrap justify-end gap-1.5"
                        >
                          <CopyIconButton
                            onCopy={() => handleCopyStyleCard(value)}
                            label={labels.copyStyle}
                            failedLabel={labels.copyFailed}
                            variant="outline"
                            disabled={!hasText}
                          />
                          <ImageExportButton
                            onExport={(format) =>
                              handleExportStyleCard(value, style, format)
                            }
                            label={labels.exportImage}
                            failedLabel={labels.imageExportFailed}
                            disabled={!hasText}
                          />
                        </div>
                      </div>
                      <StylePreview value={value} style={style} />
                    </div>
                  );
                })}
              </div>
            )}
            {TEXT_STYLES.length > VISIBLE_CARD_COUNT && (
              <div className="flex justify-center pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAllStandard((v) => !v)}
                  className="hover:bg-foreground hover:text-background gap-1.5 rounded-full px-6 transition-colors"
                >
                  {showAllStandard ? (
                    <>
                      <ChevronUp className="size-4" />
                      {labels.hide}
                    </>
                  ) : (
                    <>
                      <ChevronDown className="size-4" />
                      {labels.showMore(TEXT_STYLES.length - VISIBLE_CARD_COUNT)}
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>

          {/* ── Creative italic styles gallery ── */}
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-lg font-medium">
                {labels.creativeGalleryTitle}
              </p>
              <p className="text-muted-foreground text-sm">
                {labels.creativeGalleryHint}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CREATIVE_TEXT_STYLES.slice(0, VISIBLE_CARD_COUNT).map(
                (style) => {
                  const value = applyStyle(
                    hasText ? text : DEFAULT_SAMPLE,
                    style
                  );
                  return (
                    <div
                      key={style.id}
                      className="border-border bg-background hover:border-primary/40 flex flex-col gap-2 rounded-xl border p-4 text-left transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{style.name}</p>
                          <p className="text-muted-foreground text-xs">
                            {style.description}
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                          <CopyIconButton
                            onCopy={() => handleCopyStyleCard(value)}
                            label={labels.copyStyle}
                            failedLabel={labels.copyFailed}
                            variant="outline"
                            disabled={!hasText}
                          />
                          <ImageExportButton
                            onExport={(format) =>
                              handleExportStyleCard(value, style, format)
                            }
                            label={labels.exportImage}
                            failedLabel={labels.imageExportFailed}
                            disabled={!hasText}
                          />
                        </div>
                      </div>
                      <StylePreview value={value} style={style} />
                    </div>
                  );
                }
              )}
            </div>
            {showAllCreative && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {CREATIVE_TEXT_STYLES.slice(VISIBLE_CARD_COUNT).map((style) => {
                  const value = applyStyle(
                    hasText ? text : DEFAULT_SAMPLE,
                    style
                  );
                  return (
                    <div
                      key={style.id}
                      className="border-border bg-background hover:border-primary/40 flex flex-col gap-2 rounded-xl border p-4 text-left transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{style.name}</p>
                          <p className="text-muted-foreground text-xs">
                            {style.description}
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                          <CopyIconButton
                            onCopy={() => handleCopyStyleCard(value)}
                            label={labels.copyStyle}
                            failedLabel={labels.copyFailed}
                            variant="outline"
                            disabled={!hasText}
                          />
                          <ImageExportButton
                            onExport={(format) =>
                              handleExportStyleCard(value, style, format)
                            }
                            label={labels.exportImage}
                            failedLabel={labels.imageExportFailed}
                            disabled={!hasText}
                          />
                        </div>
                      </div>
                      <StylePreview value={value} style={style} />
                    </div>
                  );
                })}
              </div>
            )}
            {CREATIVE_TEXT_STYLES.length > VISIBLE_CARD_COUNT && (
              <div className="flex justify-center pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAllCreative((v) => !v)}
                  className="hover:bg-foreground hover:text-background gap-1.5 rounded-full px-6 transition-colors"
                >
                  {showAllCreative ? (
                    <>
                      <ChevronUp className="size-4" />
                      {labels.hide}
                    </>
                  ) : (
                    <>
                      <ChevronDown className="size-4" />
                      {labels.showMore(
                        CREATIVE_TEXT_STYLES.length - VISIBLE_CARD_COUNT
                      )}
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="reverse" className="space-y-10">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="reverse-input" className="text-lg font-medium">
                {labels.reverseInputLabel}
              </label>
              {reverseText.length > 0 && (
                <button
                  type="button"
                  onClick={() => setReverseText('')}
                  className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm transition-colors"
                >
                  <Eraser className="size-4" />
                  {labels.clear}
                </button>
              )}
            </div>
            <Textarea
              id="reverse-input"
              value={reverseText}
              onChange={(e) => setReverseText(e.target.value)}
              placeholder={labels.reverseInputPlaceholder}
              className="min-h-44 text-xl"
            />
            <p className="text-muted-foreground text-right text-xs">
              {labels.charCount(reverseText.length)}
            </p>
          </div>

          <div className="space-y-4">
            <div className="text-center">
              <p className="text-lg font-medium">
                {labels.reverseGalleryTitle}
              </p>
              <p className="text-muted-foreground text-sm">
                {labels.reverseGalleryHint}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {NORMAL_TEXT_STYLES.slice(0, VISIBLE_CARD_COUNT).map((style) => {
                const displayText = hasReverseText
                  ? normalized
                  : DEFAULT_SAMPLE;
                const value = applyStyle(displayText, style);
                return (
                  <div
                    key={style.id}
                    className="border-border bg-background hover:border-primary/40 flex flex-col gap-2 rounded-xl border p-4 text-left transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{style.name}</p>
                        <p className="text-muted-foreground text-xs">
                          {style.description}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                        <CopyIconButton
                          onCopy={() => handleCopyNormalCard(value)}
                          label={labels.copyStyle}
                          failedLabel={labels.copyFailed}
                          variant="outline"
                          disabled={!hasReverseText}
                        />
                        <ImageExportButton
                          onExport={(format) =>
                            handleExportStyleCard(value, style, format, false)
                          }
                          label={labels.exportImage}
                          failedLabel={labels.imageExportFailed}
                          disabled={!hasReverseText}
                        />
                      </div>
                    </div>
                    <StylePreview value={value} style={style} italic={false} />
                  </div>
                );
              })}
            </div>
            {showAllNormal && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {NORMAL_TEXT_STYLES.slice(VISIBLE_CARD_COUNT).map((style) => {
                  const displayText = hasReverseText
                    ? normalized
                    : DEFAULT_SAMPLE;
                  const value = applyStyle(displayText, style);
                  return (
                    <div
                      key={style.id}
                      className="border-border bg-background hover:border-primary/40 flex flex-col gap-2 rounded-xl border p-4 text-left transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{style.name}</p>
                          <p className="text-muted-foreground text-xs">
                            {style.description}
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                          <CopyIconButton
                            onCopy={() => handleCopyNormalCard(value)}
                            label={labels.copyStyle}
                            failedLabel={labels.copyFailed}
                            variant="outline"
                            disabled={!hasReverseText}
                          />
                          <ImageExportButton
                            onExport={(format) =>
                              handleExportStyleCard(value, style, format, false)
                            }
                            label={labels.exportImage}
                            failedLabel={labels.imageExportFailed}
                            disabled={!hasReverseText}
                          />
                        </div>
                      </div>
                      <StylePreview
                        value={value}
                        style={style}
                        italic={false}
                      />
                    </div>
                  );
                })}
              </div>
            )}
            {NORMAL_TEXT_STYLES.length > VISIBLE_CARD_COUNT && (
              <div className="flex justify-center pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAllNormal((v) => !v)}
                  className="hover:bg-foreground hover:text-background gap-1.5 rounded-full px-6 transition-colors"
                >
                  {showAllNormal ? (
                    <>
                      <ChevronUp className="size-4" />
                      {labels.hide}
                    </>
                  ) : (
                    <>
                      <ChevronDown className="size-4" />
                      {labels.showMore(
                        NORMAL_TEXT_STYLES.length - VISIBLE_CARD_COUNT
                      )}
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
