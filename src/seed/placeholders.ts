import sharp from "sharp";

/*
 * Branded placeholder images generated locally (no third-party images).
 * Each is a gradient in the brand palette with a label, clearly marked as a
 * placeholder so it is obvious which images still need replacing.
 */

// Brand palette (mirrors the tokens in globals.css; SVG needs literal colours).
const PALETTES = [
  ["#0F172A", "#3A7E86"],
  ["#264A50", "#59BFCB"],
  ["#3A7E86", "#0F172A"],
  ["#1E293B", "#59BFCB"],
  ["#59BFCB", "#264A50"],
] as const;

function escapeXml(value: string): string {
  return value.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Split text into lines of roughly `max` characters. */
function wrap(value: string, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of value.split(/\s+/)) {
    if (line && (line + " " + word).length > max) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export interface PlaceholderOptions {
  width: number;
  height: number;
  label: string;
  /** Index into the palette list, so neighbouring images differ. */
  variant?: number;
  /** "photo" = gradient + soft shapes; "logo" = white card with a wordmark. */
  style?: "photo" | "logo";
}

function photoSvg({ width, height, label, variant = 0 }: PlaceholderOptions): string {
  const [from, to] = PALETTES[variant % PALETTES.length];
  // Keep the label inside a centred square "safe area" so it survives square and wide crops.
  const safe = Math.min(width, height) * 0.7;
  const fontSize = Math.round(Math.min(width, height) / 14);
  const lines = label ? wrap(label.toUpperCase(), Math.max(8, Math.floor(safe / (fontSize * 0.75)))) : [];
  const startY = height / 2 - ((lines.length - 1) * fontSize * 1.2) / 2;
  const tagSize = Math.round(fontSize * 0.34);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <circle cx="${width * 0.85}" cy="${height * 0.15}" r="${height * 0.45}" fill="#FFFFFF" fill-opacity="0.06"/>
  <circle cx="${width * 0.1}" cy="${height * 0.95}" r="${height * 0.35}" fill="#FFFFFF" fill-opacity="0.05"/>
  ${lines
    .map(
      (line, i) =>
        `<text x="50%" y="${startY + i * fontSize * 1.2}" text-anchor="middle" dominant-baseline="middle" font-family="Georgia, serif" font-weight="700" font-size="${fontSize}" fill="#FFFFFF">${escapeXml(line)}</text>`,
    )
    .join("\n  ")}
  <text x="50%" y="${height - tagSize * 2.5}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="${tagSize}" letter-spacing="${tagSize * 0.3}" fill="#FFFFFF" fill-opacity="0.7">PLACEHOLDER IMAGE</text>
</svg>`;
}

function logoSvg({ width, height, label, variant = 0 }: PlaceholderOptions): string {
  const [, accent] = PALETTES[variant % PALETTES.length];
  const fontSize = Math.round(height / 7);
  const lines = wrap(label, 16);
  const startY = height / 2 - ((lines.length - 1) * fontSize * 1.15) / 2 + fontSize * 0.6;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="#FFFFFF"/>
  <circle cx="${width / 2}" cy="${height * 0.28}" r="${height * 0.12}" fill="${accent}"/>
  ${lines
    .map(
      (line, i) =>
        `<text x="50%" y="${startY + i * fontSize * 1.15}" text-anchor="middle" dominant-baseline="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="${fontSize}" fill="#1E293B">${escapeXml(line)}</text>`,
    )
    .join("\n  ")}
</svg>`;
}

/** Render a placeholder to PNG bytes. */
export async function placeholderPng(options: PlaceholderOptions): Promise<Buffer> {
  const svg = options.style === "logo" ? logoSvg(options) : photoSvg(options);
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
