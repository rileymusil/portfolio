/* Decorations drawn as SVG. "{c}" is the color the visitor picks. Each one
   becomes an image on the board, so the download matches the screen. */

export interface StickerDef {
  id: string;
  label: string;
  width: number;
  height: number;
  /* Default color; stickers without "{c}" in their art keep their own. */
  color: string;
  svg: string;
  /* Which group it shows under in the Stickers tab. */
  pack?: "gear";
}

const GOLD = "#d4a83a";

export const STICKERS: StickerDef[] = [
  {
    id: "year",
    label: "2027",
    width: 220,
    height: 110,
    color: GOLD,
    svg: `<rect x="4" y="4" width="212" height="102" rx="14" fill="#0f1b2d" stroke="{c}" stroke-width="6"/><text x="110" y="82" font-family="Georgia, serif" font-size="74" font-weight="700" text-anchor="middle" fill="{c}">2027</text>`,
  },
  {
    id: "firework",
    label: "Firework",
    width: 120,
    height: 120,
    color: GOLD,
    svg: Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const x1 = 60 + Math.cos(a) * 16;
      const y1 = 60 + Math.sin(a) * 16;
      const x2 = 60 + Math.cos(a) * 52;
      const y2 = 60 + Math.sin(a) * 52;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="{c}" stroke-width="6" stroke-linecap="round"/><circle cx="${(60 + Math.cos(a) * 58).toFixed(1)}" cy="${(60 + Math.sin(a) * 58).toFixed(1)}" r="3" fill="{c}"/>`;
    }).join(""),
  },
  {
    id: "cheers",
    label: "Cheers",
    width: 120,
    height: 120,
    color: GOLD,
    svg: `<g transform="rotate(-14 40 60)"><path d="M26 14 H54 L50 52 Q40 62 30 52 Z" fill="{c}" stroke="#0f1b2d" stroke-width="4"/><path d="M28 24 H52" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><line x1="40" y1="58" x2="40" y2="94" stroke="#0f1b2d" stroke-width="4"/><line x1="28" y1="96" x2="52" y2="96" stroke="#0f1b2d" stroke-width="5" stroke-linecap="round"/></g><g transform="rotate(14 80 60)"><path d="M66 14 H94 L90 52 Q80 62 70 52 Z" fill="{c}" stroke="#0f1b2d" stroke-width="4"/><path d="M68 24 H92" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><line x1="80" y1="58" x2="80" y2="94" stroke="#0f1b2d" stroke-width="4"/><line x1="68" y1="96" x2="92" y2="96" stroke="#0f1b2d" stroke-width="5" stroke-linecap="round"/></g><circle cx="60" cy="8" r="3" fill="{c}"/><circle cx="50" cy="4" r="2" fill="{c}"/><circle cx="70" cy="4" r="2" fill="{c}"/>`,
  },
  {
    id: "star",
    label: "Star",
    width: 100,
    height: 100,
    color: GOLD,
    svg: `<path d="M50 4 L62 38 L98 38 L69 59 L80 94 L50 73 L20 94 L31 59 L2 38 L38 38 Z" fill="{c}"/>`,
  },
  {
    id: "sparkle",
    label: "Sparkle",
    width: 100,
    height: 100,
    color: GOLD,
    svg: `<path d="M50 2 Q56 44 98 50 Q56 56 50 98 Q44 56 2 50 Q44 44 50 2 Z" fill="{c}"/>`,
  },
  {
    id: "confetti",
    label: "Confetti",
    width: 140,
    height: 110,
    color: "#e8608a",
    svg: `<rect x="10" y="20" width="16" height="8" rx="2" fill="{c}" transform="rotate(25 18 24)"/><rect x="60" y="8" width="16" height="8" rx="2" fill="${GOLD}" transform="rotate(-30 68 12)"/><rect x="104" y="30" width="16" height="8" rx="2" fill="#4fb3d9" transform="rotate(50 112 34)"/><circle cx="40" cy="60" r="6" fill="#4fb3d9"/><circle cx="92" cy="74" r="6" fill="{c}"/><rect x="20" y="86" width="16" height="8" rx="2" fill="${GOLD}" transform="rotate(-15 28 90)"/><rect x="62" y="48" width="16" height="8" rx="2" fill="#7bc47f" transform="rotate(70 70 52)"/><circle cx="124" cy="94" r="5" fill="${GOLD}"/><path d="M110 60 q6 -8 12 0 t12 0" stroke="#7bc47f" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  },
  {
    id: "balloon",
    label: "Balloon",
    width: 80,
    height: 130,
    color: "#e8608a",
    svg: `<ellipse cx="40" cy="40" rx="34" ry="38" fill="{c}"/><ellipse cx="28" cy="26" rx="8" ry="12" fill="#fff" fill-opacity=".35"/><path d="M36 78 L44 78 L40 84 Z" fill="{c}"/><path d="M40 84 Q30 100 42 112 T38 128" stroke="#555" stroke-width="2" fill="none"/>`,
  },
  {
    id: "clock",
    label: "Midnight",
    width: 110,
    height: 110,
    color: GOLD,
    svg: `<circle cx="55" cy="55" r="50" fill="#fffaf0" stroke="{c}" stroke-width="7"/>${Array.from(
      { length: 12 },
      (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return `<circle cx="${(55 + Math.sin(a) * 38).toFixed(1)}" cy="${(55 - Math.cos(a) * 38).toFixed(1)}" r="${i % 3 === 0 ? 4 : 2.2}" fill="#0f1b2d"/>`;
      },
    ).join(
      "",
    )}<line x1="55" y1="55" x2="55" y2="22" stroke="#0f1b2d" stroke-width="6" stroke-linecap="round"/><line x1="55" y1="55" x2="57" y2="30" stroke="{c}" stroke-width="3" stroke-linecap="round"/><circle cx="55" cy="55" r="5" fill="#0f1b2d"/>`,
  },
  {
    id: "heart",
    label: "Heart",
    width: 100,
    height: 90,
    color: "#e0435a",
    svg: `<path d="M50 88 C20 68 2 48 2 26 C2 10 14 2 28 2 C38 2 46 8 50 18 C54 8 62 2 72 2 C86 2 98 10 98 26 C98 48 80 68 50 88 Z" fill="{c}"/>`,
  },
  {
    id: "tape",
    label: "Tape",
    width: 220,
    height: 60,
    color: "#f3d27a",
    svg: `<path d="M6 6 L214 4 L208 14 L216 24 L210 34 L216 44 L212 56 L4 56 L10 46 L2 36 L8 26 L2 16 Z" fill="{c}" fill-opacity=".82"/>`,
  },
  {
    id: "tape-stripe",
    label: "Striped tape",
    width: 220,
    height: 60,
    color: "#9bc9e6",
    svg: `<defs><clipPath id="t"><path d="M6 6 L214 4 L208 14 L216 24 L210 34 L216 44 L212 56 L4 56 L10 46 L2 36 L8 26 L2 16 Z"/></clipPath></defs><g clip-path="url(#t)" opacity=".85"><rect width="220" height="60" fill="#fff"/>${Array.from(
      { length: 14 },
      (_, i) =>
        `<rect x="${i * 20 - 20}" y="-10" width="10" height="90" fill="{c}" transform="rotate(30 ${i * 20 - 15} 30)"/>`,
    ).join("")}</g>`,
  },
  {
    id: "tape-dots",
    label: "Dotted tape",
    width: 220,
    height: 60,
    color: "#e8608a",
    svg: `<defs><clipPath id="t"><path d="M6 6 L214 4 L208 14 L216 24 L210 34 L216 44 L212 56 L4 56 L10 46 L2 36 L8 26 L2 16 Z"/></clipPath></defs><g clip-path="url(#t)" opacity=".85"><rect width="220" height="60" fill="#fdf1f4"/>${Array.from(
      { length: 33 },
      (_, i) =>
        `<circle cx="${(i % 11) * 20 + (Math.floor(i / 11) % 2) * 10 + 6}" cy="${Math.floor(i / 11) * 18 + 12}" r="4" fill="{c}"/>`,
    ).join("")}</g>`,
  },
  {
    id: "pin",
    label: "Pushpin",
    width: 70,
    height: 90,
    color: "#e0435a",
    svg: `<line x1="35" y1="50" x2="35" y2="88" stroke="#888" stroke-width="4" stroke-linecap="round"/><ellipse cx="35" cy="50" rx="24" ry="8" fill="{c}"/><rect x="25" y="18" width="20" height="32" fill="{c}"/><ellipse cx="35" cy="16" rx="18" ry="12" fill="{c}"/><ellipse cx="29" cy="12" rx="5" ry="3" fill="#fff" fill-opacity=".5"/>`,
  },
  {
    id: "clip",
    label: "Paper clip",
    width: 50,
    height: 120,
    color: "#9aa3ab",
    svg: `<path d="M18 100 V22 a12 12 0 0 1 24 0 V96 a17 17 0 0 1 -34 0 V34" stroke="{c}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  },
  {
    id: "circle-mark",
    label: "Circle it",
    width: 200,
    height: 120,
    color: "#e0435a",
    svg: `<path d="M150 18 C110 2 40 6 16 40 C-6 72 40 112 104 110 C170 108 200 74 186 44 C176 22 140 12 100 14" stroke="{c}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  },
  {
    id: "arrow",
    label: "Arrow",
    width: 160,
    height: 90,
    color: "#1c2a3a",
    svg: `<path d="M8 70 C40 20 90 10 140 36" stroke="{c}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M116 22 L142 37 L120 58" stroke="{c}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: "underline",
    label: "Underline",
    width: 220,
    height: 40,
    color: GOLD,
    svg: `<path d="M6 26 C60 10 120 34 214 14" stroke="{c}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  },
  {
    id: "check",
    label: "Check",
    width: 100,
    height: 100,
    color: "#3f9b5a",
    svg: `<circle cx="50" cy="50" r="46" fill="{c}"/><path d="M28 52 L44 68 L74 34" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: "sun",
    label: "Sun",
    width: 110,
    height: 110,
    color: "#f2b33d",
    svg: `<circle cx="55" cy="55" r="24" fill="{c}"/>${Array.from(
      { length: 10 },
      (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return `<line x1="${(55 + Math.cos(a) * 32).toFixed(1)}" y1="${(55 + Math.sin(a) * 32).toFixed(1)}" x2="${(55 + Math.cos(a) * 48).toFixed(1)}" y2="${(55 + Math.sin(a) * 48).toFixed(1)}" stroke="{c}" stroke-width="7" stroke-linecap="round"/>`;
      },
    ).join("")}`,
  },
  {
    id: "moon",
    label: "Moon",
    width: 100,
    height: 100,
    color: GOLD,
    svg: `<path d="M64 6 A46 46 0 1 0 94 70 A38 38 0 1 1 64 6 Z" fill="{c}"/>`,
  },
  {
    id: "flower",
    label: "Flower",
    width: 100,
    height: 100,
    color: "#f08bb0",
    svg: `${Array.from({ length: 6 }, (_, i) => `<ellipse cx="50" cy="26" rx="14" ry="22" fill="{c}" transform="rotate(${i * 60} 50 50)"/>`).join("")}<circle cx="50" cy="50" r="13" fill="#f6c844"/>`,
  },
  {
    id: "bolt",
    label: "Lightning",
    width: 70,
    height: 110,
    color: "#f2b33d",
    svg: `<path d="M42 2 L6 62 H32 L24 108 L64 42 H38 Z" fill="{c}" stroke="#1c2a3a" stroke-width="3" stroke-linejoin="round"/>`,
  },
];

/* Camera gear pack, for a photographer's site. Line art in navy with the
   picked color as the accent. */
const INK = "#0f1b2d";
const perforations = (y: number, count: number, step: number, x0: number) =>
  Array.from(
    { length: count },
    (_, i) =>
      `<rect x="${x0 + i * step}" y="${y}" width="${step * 0.5}" height="7" rx="1.5" fill="#f5f1e8"/>`,
  ).join("");

const GEAR: StickerDef[] = [
  {
    id: "camera",
    label: "Camera",
    width: 150,
    height: 110,
    color: GOLD,
    pack: "gear",
    svg: `<path d="M52 20 L60 8 H90 L98 20 Z" fill="${INK}"/><rect x="6" y="20" width="138" height="84" rx="14" fill="${INK}"/><rect x="6" y="40" width="138" height="12" fill="{c}"/><circle cx="75" cy="62" r="34" fill="#f5f1e8"/><circle cx="75" cy="62" r="27" fill="${INK}"/><circle cx="75" cy="62" r="17" fill="#2b4a6f"/><circle cx="68" cy="55" r="6" fill="#fff" fill-opacity=".7"/><rect x="18" y="10" width="20" height="10" rx="3" fill="${INK}"/><circle cx="124" cy="31" r="5" fill="{c}"/>`,
  },
  {
    id: "film-camera",
    label: "Film camera",
    width: 160,
    height: 100,
    color: "#c0c6cc",
    pack: "gear",
    svg: `<rect x="4" y="14" width="152" height="80" rx="10" fill="${INK}"/><rect x="4" y="14" width="152" height="24" rx="10" fill="{c}"/><rect x="4" y="30" width="152" height="8" fill="{c}"/><rect x="18" y="4" width="22" height="12" rx="3" fill="${INK}"/><rect x="112" y="20" width="30" height="13" rx="3" fill="#cfe3f5" stroke="${INK}" stroke-width="3"/><circle cx="80" cy="62" r="28" fill="#f5f1e8"/><circle cx="80" cy="62" r="21" fill="${INK}"/><circle cx="80" cy="62" r="12" fill="#2b4a6f"/><circle cx="75" cy="57" r="4" fill="#fff" fill-opacity=".7"/><circle cx="130" cy="64" r="6" fill="{c}"/>`,
  },
  {
    id: "instant-camera",
    label: "Instant camera",
    width: 120,
    height: 120,
    color: "#e0435a",
    pack: "gear",
    svg: `<rect x="6" y="6" width="108" height="108" rx="16" fill="#f5f1e8" stroke="${INK}" stroke-width="5"/><rect x="6" y="84" width="108" height="10" fill="{c}"/><circle cx="60" cy="50" r="27" fill="${INK}"/><circle cx="60" cy="50" r="17" fill="#2b4a6f"/><circle cx="54" cy="44" r="5" fill="#fff" fill-opacity=".7"/><rect x="18" y="18" width="20" height="14" rx="3" fill="${INK}"/><circle cx="96" cy="24" r="6" fill="{c}"/><rect x="30" y="100" width="60" height="5" rx="2" fill="${INK}"/>`,
  },
  {
    id: "film-strip",
    label: "Film strip",
    width: 210,
    height: 80,
    color: "#f2b33d",
    pack: "gear",
    svg: `<rect x="0" y="0" width="210" height="80" rx="4" fill="${INK}"/>${perforations(5, 14, 15, 4)}${perforations(68, 14, 15, 4)}<rect x="8" y="18" width="58" height="44" rx="2" fill="{c}"/><rect x="76" y="18" width="58" height="44" rx="2" fill="{c}" fill-opacity=".75"/><rect x="144" y="18" width="58" height="44" rx="2" fill="{c}" fill-opacity=".5"/>`,
  },
  {
    id: "film-roll",
    label: "Film roll",
    width: 110,
    height: 120,
    color: "#f2b33d",
    pack: "gear",
    svg: `<rect x="40" y="2" width="20" height="12" rx="2" fill="${INK}"/><rect x="14" y="12" width="72" height="100" rx="10" fill="{c}" stroke="${INK}" stroke-width="5"/><rect x="14" y="40" width="72" height="44" fill="${INK}"/><text x="50" y="70" font-family="Arial, sans-serif" font-size="20" font-weight="700" text-anchor="middle" fill="{c}">400</text><path d="M86 52 H104 V100 H86" fill="#3a2a1a" stroke="${INK}" stroke-width="3"/>`,
  },
  {
    id: "lens",
    label: "Lens",
    width: 110,
    height: 110,
    color: GOLD,
    pack: "gear",
    svg: `<circle cx="55" cy="55" r="51" fill="${INK}"/><circle cx="55" cy="55" r="43" fill="none" stroke="{c}" stroke-width="3"/><circle cx="55" cy="55" r="34" fill="#1d3352"/><circle cx="55" cy="55" r="22" fill="#2b4a6f"/><circle cx="55" cy="55" r="10" fill="#122236"/><path d="M38 34 A26 26 0 0 1 62 30" stroke="#fff" stroke-opacity=".6" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  },
  {
    id: "aperture",
    label: "Aperture",
    width: 100,
    height: 100,
    color: GOLD,
    pack: "gear",
    svg: `<circle cx="50" cy="50" r="46" fill="#1d3352"/><polygon points="50.0,34.0 63.9,42.0 63.9,58.0 50.0,66.0 36.1,58.0 36.1,42.0" fill="{c}"/><clipPath id="aperture-lens"><circle cx="50" cy="50" r="42"/></clipPath><g clip-path="url(#aperture-lens)"><line x1="50.0" y1="34.0" x2="6.9" y2="9.1" stroke="#f5f1e8" stroke-width="3"/><line x1="63.9" y1="42.0" x2="63.9" y2="-7.8" stroke="#f5f1e8" stroke-width="3"/><line x1="63.9" y1="58.0" x2="107.0" y2="33.1" stroke="#f5f1e8" stroke-width="3"/><line x1="50.0" y1="66.0" x2="93.1" y2="90.9" stroke="#f5f1e8" stroke-width="3"/><line x1="36.1" y1="58.0" x2="36.1" y2="107.8" stroke="#f5f1e8" stroke-width="3"/><line x1="36.1" y1="42.0" x2="-7.0" y2="66.9" stroke="#f5f1e8" stroke-width="3"/></g><circle cx="50" cy="50" r="45" fill="none" stroke="#0f1b2d" stroke-width="6"/>`,
  },
  {
    id: "rec",
    label: "Rec",
    width: 200,
    height: 120,
    color: "#e0435a",
    pack: "gear",
    svg: `<g stroke="${INK}" stroke-opacity=".55" stroke-width="10" fill="none" stroke-linecap="round"><path d="M6 30 V6 H30 M170 6 H194 V30 M194 90 V114 H170 M30 114 H6 V90"/><path d="M100 52 V68 M92 60 H108" stroke-width="7"/></g><path d="M6 30 V6 H30 M170 6 H194 V30 M194 90 V114 H170 M30 114 H6 V90" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="34" cy="34" r="9" fill="{c}"/><text x="50" y="42" font-family="Arial, sans-serif" font-size="24" font-weight="700" fill="#ffffff" stroke="${INK}" stroke-opacity=".55" stroke-width="4" paint-order="stroke">REC</text><path d="M100 52 V68 M92 60 H108" stroke="#ffffff" stroke-width="3"/>`,
  },
  {
    id: "clapper",
    label: "Clapperboard",
    width: 120,
    height: 110,
    color: "#ffffff",
    pack: "gear",
    svg: `<g transform="rotate(-12 10 34)"><rect x="8" y="16" width="104" height="20" rx="3" fill="${INK}"/>${[0, 1, 2, 3].map((i) => `<path d="M${18 + i * 24} 16 L${30 + i * 24} 16 L${22 + i * 24} 36 L${10 + i * 24} 36 Z" fill="{c}"/>`).join("")}</g><rect x="8" y="40" width="104" height="64" rx="4" fill="${INK}"/><rect x="8" y="40" width="104" height="14" fill="#1d3352"/>${[0, 1, 2, 3].map((i) => `<path d="M${18 + i * 24} 40 L${30 + i * 24} 40 L${22 + i * 24} 54 L${10 + i * 24} 54 Z" fill="{c}"/>`).join("")}<path d="M18 68 H70 M18 82 H96 M18 94 H54" stroke="{c}" stroke-width="3" stroke-linecap="round"/>`,
  },
  {
    id: "slide",
    label: "Slide",
    width: 110,
    height: 110,
    color: "#7cc4e8",
    pack: "gear",
    svg: `<rect x="4" y="4" width="102" height="102" rx="6" fill="#f5f1e8" stroke="${INK}" stroke-width="3"/><rect x="20" y="28" width="70" height="52" rx="3" fill="{c}"/><path d="M20 70 L40 52 L56 66 L68 56 L90 76 V80 H20 Z" fill="${INK}" fill-opacity=".55"/><circle cx="76" cy="42" r="6" fill="#fff" fill-opacity=".85"/><text x="55" y="99" font-family="Arial, sans-serif" font-size="9" font-weight="700" text-anchor="middle" fill="${INK}">2027</text>`,
  },
];

STICKERS.push(...GEAR);

export function stickerSvg(sticker: StickerDef, color: string): string {
  const body = sticker.svg.replaceAll("{c}", color);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${sticker.width * 4}" height="${sticker.height * 4}" viewBox="0 0 ${sticker.width} ${sticker.height}">${body}</svg>`;
}

export function stickerSrc(sticker: StickerDef, color: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(stickerSvg(sticker, color))}`;
}

export const STICKER_COLORS = [
  GOLD,
  "#c0c6cc",
  "#e0435a",
  "#e8608a",
  "#f2b33d",
  "#3f9b5a",
  "#4fb3d9",
  "#6c5ce7",
  "#1c2a3a",
  "#ffffff",
];
