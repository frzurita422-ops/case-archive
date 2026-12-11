import type { SocialPostMeme } from '@/types/socialMedia';

export type SocialMemeCategory = 'choices' | 'escalation' | 'chaos' | 'investigation';

export interface SocialPresetMeme {
  id: string;
  name: string;
  inspiredBy: string;
  category: SocialMemeCategory;
  bestFor: string;
  labelSlots?: string[];
  defaultTop?: string;
  defaultBottom?: string;
  defaultLabels?: string[];
  render: (opts: {
    topText?: string;
    bottomText?: string;
    labels?: string[];
  }) => string;
}

export const SOCIAL_MEME_CATEGORIES: ReadonlyArray<{
  id: 'all' | SocialMemeCategory;
  label: string;
}> = [
  { id: 'all', label: 'All (30)' },
  { id: 'choices', label: 'Choices & Comparisons (8)' },
  { id: 'escalation', label: 'Escalation & Twists (8)' },
  { id: 'chaos', label: 'Chaos & Reactions (8)' },
  { id: 'investigation', label: 'Investigation & Study (6)' },
];

function escSvg(raw: string | undefined): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapLines(text: string | undefined, maxChars: number, maxLines = 3): string[] {
  const clean = String(text || '').trim().replace(/\s+/g, ' ');
  if (!clean) return [];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word.length > maxChars ? word.slice(0, maxChars - 1) + '…' : word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function renderWrappedText(
  text: string | undefined,
  x: number,
  y: number,
  maxChars: number,
  fontSize: number,
  opts?: {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    anchor?: 'start' | 'middle' | 'end';
    weight?: number | string;
    maxLines?: number;
    lineHeight?: number;
    uppercase?: boolean;
  }
): string {
  const input = opts?.uppercase ? String(text || '').toUpperCase() : text;
  const lines = wrapLines(input, maxChars, opts?.maxLines ?? 2);
  if (!lines.length) return '';
  const lh = opts?.lineHeight ?? Math.round(fontSize * 1.18);
  const startY = y - ((lines.length - 1) * lh) / 2;
  const fill = opts?.fill ?? '#ffffff';
  const anchor = opts?.anchor ?? 'middle';
  const weight = opts?.weight ?? 800;
  const strokeAttr = opts?.stroke
    ? ` stroke="${opts.stroke}" stroke-width="${opts.strokeWidth ?? 3}" paint-order="stroke" stroke-linejoin="round"`
    : '';
  return `<text x="${x}" y="${startY}" text-anchor="${anchor}" fill="${fill}" font-family="DM Sans, system-ui, sans-serif" font-size="${fontSize}" font-weight="${weight}"${strokeAttr}>${lines
    .map((line, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : lh}">${escSvg(line)}</tspan>`)
    .join('')}</text>`;
}

function renderImpactCaps(topText?: string, bottomText?: string): string {
  const top = topText
    ? renderWrappedText(topText, 320, 38, 28, 24, {
        fill: '#ffffff',
        stroke: '#0b0f14',
        strokeWidth: 5,
        weight: 900,
        maxLines: 2,
        uppercase: true,
      })
    : '';
  const bottom = bottomText
    ? renderWrappedText(bottomText, 320, 326, 28, 24, {
        fill: '#ffffff',
        stroke: '#0b0f14',
        strokeWidth: 5,
        weight: 900,
        maxLines: 2,
        uppercase: true,
      })
    : '';
  return `${top}${bottom}`;
}

function lbl(labels: string[] | undefined, idx: number, fallback: string): string {
  const val = labels?.[idx]?.trim();
  return val || fallback;
}

export const SOCIAL_PRESET_MEMES: readonly SocialPresetMeme[] = [
  /* =========================================================================
     CATEGORY 1: CHOICES, COMPARISONS & DILEMMAS (8)
  ========================================================================= */
  {
    id: 'distracted-choice',
    name: 'Distracted Glancer',
    inspiredBy: 'Distracted Boyfriend',
    category: 'choices',
    bestFor: 'Chasing a shiny new idea while neglecting an existing priority',
    labelSlots: ['Shiny New Thing', 'The Person', 'Neglected Priority'],
    defaultLabels: ['Shiny New Theory', 'Me', 'Assigned Reading'],
    render: ({ labels, topText, bottomText }) => {
      const a = lbl(labels, 0, '');
      const b = lbl(labels, 1, '');
      const c = lbl(labels, 2, '');
      const hasLabels = Boolean(a || b || c);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <defs><linearGradient id="dcBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e8f1eb"/><stop offset="100%" stop-color="#cbdcd3"/></linearGradient></defs>
        <rect width="640" height="360" fill="url(#dcBg)"/>
        <rect y="265" width="640" height="95" fill="#b7c8bf"/>
        <!-- Left shiny figure (red jacket) -->
        <g transform="translate(120,115)">
          <circle cx="0" cy="0" r="24" fill="#2b211e"/>
          <path d="M-26 95 L-18 30 Q0 24 18 30 L26 95 Z" fill="#dc2626"/>
          <path d="M-12 95 L-16 155 M12 95 L16 155" stroke="#1e293b" stroke-width="11" stroke-linecap="round"/>
        </g>
        <!-- Center turning head back -->
        <g transform="translate(335,105)">
          <circle cx="0" cy="0" r="25" fill="#1e293b"/>
          <path d="M-16 -4 L-32 -10" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>
          <polygon points="-42,-14 -26,-18 -29,-3" fill="#f59e0b"/>
          <path d="M-28 100 L-22 32 Q0 25 22 32 L28 100 Z" fill="#2563eb"/>
          <path d="M-14 100 L-16 162 M14 100 L16 162" stroke="#1e293b" stroke-width="11" stroke-linecap="round"/>
        </g>
        <!-- Right annoyed partner -->
        <g transform="translate(495,112)">
          <circle cx="0" cy="0" r="24" fill="#3b2f2f"/>
          <path d="M-10 -6 L-2 -2 M2 -2 L10 -6" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M-25 96 L-18 30 Q0 24 18 30 L25 96 Z" fill="#0f766e"/>
          <path d="M-12 96 L-15 156 M12 96 L15 156" stroke="#1e293b" stroke-width="11" stroke-linecap="round"/>
        </g>
        ${
          hasLabels
            ? `${a ? `<rect x="28" y="218" width="184" height="54" rx="6" fill="#dc2626" stroke="#ffffff" stroke-width="2.5"/>${renderWrappedText(a, 120, 249, 17, 14, { weight: 800 })}` : ''}
               ${b ? `<rect x="260" y="218" width="150" height="54" rx="6" fill="#1d4ed8" stroke="#ffffff" stroke-width="2.5"/>${renderWrappedText(b, 335, 249, 14, 14, { weight: 800 })}` : ''}
               ${c ? `<rect x="424" y="218" width="188" height="54" rx="6" fill="#0f766e" stroke="#ffffff" stroke-width="2.5"/>${renderWrappedText(c, 518, 249, 17, 14, { weight: 800 })}` : ''}`
            : ''
        }
        ${renderImpactCaps(topText, bottomText)}
      </svg>`;
    },
  },
  {
    id: 'reject-approve',
    name: 'Reject / Approve Split',
    inspiredBy: 'Drake Hotline Bling',
    category: 'choices',
    bestFor: 'Rejecting an outdated/bad approach in favor of a smarter one',
    labelSlots: ['Rejected Option', 'Approved Option'],
    defaultLabels: ['Doing it the hard way', 'Using the smart shortcut'],
    render: ({ labels }) => {
      const top = lbl(labels, 0, 'Old Complicated Approach');
      const bot = lbl(labels, 1, 'Clean Modern Approach');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="180" fill="#fef2f2"/>
        <rect y="180" width="640" height="180" fill="#ecfdf5"/>
        <rect width="230" height="180" fill="#991b1b"/>
        <rect y="180" width="230" height="180" fill="#166534"/>
        <line x1="0" y1="180" x2="640" y2="180" stroke="#0f172a" stroke-width="4"/>
        <line x1="230" y1="0" x2="230" y2="360" stroke="#0f172a" stroke-width="4"/>
        <!-- Top Reject Figure -->
        <circle cx="102" cy="72" r="28" fill="#fde68a"/>
        <path d="M58 180 Q65 112 102 112 Q140 112 148 180 Z" fill="#f97316"/>
        <circle cx="176" cy="94" r="24" fill="#ef4444" stroke="#fff" stroke-width="4"/>
        <path d="M166 84 L186 104 M186 84 L166 104" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
        <!-- Bottom Approve Figure -->
        <circle cx="102" cy="252" r="28" fill="#fde68a"/>
        <path d="M90 256 Q102 268 114 256" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M58 360 Q65 292 102 292 Q140 292 148 360 Z" fill="#f97316"/>
        <circle cx="176" cy="274" r="24" fill="#22c55e" stroke="#fff" stroke-width="4"/>
        <path d="M164 274 L173 283 L189 264" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        ${renderWrappedText(top, 435, 94, 24, 21, { fill: '#450a0a', weight: 800, maxLines: 3 })}
        ${renderWrappedText(bot, 435, 274, 24, 21, { fill: '#052e16', weight: 800, maxLines: 3 })}
      </svg>`;
    },
  },
  {
    id: 'two-buttons',
    name: 'Sweating Two Buttons',
    inspiredBy: 'Daily Struggle / Two Buttons',
    category: 'choices',
    bestFor: 'Impossible trade-offs or contradictory goals',
    labelSlots: ['Button 1', 'Button 2'],
    defaultLabels: ['Move Fast', 'Zero Bugs'],
    defaultBottom: 'IMPOSSIBLE CHOICE',
    render: ({ labels, bottomText }) => {
      const b1 = lbl(labels, 0, 'Option A');
      const b2 = lbl(labels, 1, 'Option B');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="360" fill="#1e293b"/>
        <!-- Angled Control Panel -->
        <polygon points="70,40 570,40 600,200 40,200" fill="#cbd5e1" stroke="#0f172a" stroke-width="5"/>
        <!-- Button 1 -->
        <ellipse cx="200" cy="112" rx="74" ry="34" fill="#991b1b"/>
        <ellipse cx="200" cy="100" rx="70" ry="30" fill="#ef4444" stroke="#fee2e2" stroke-width="3"/>
        <!-- Button 2 -->
        <ellipse cx="440" cy="112" rx="74" ry="34" fill="#991b1b"/>
        <ellipse cx="440" cy="100" rx="70" ry="30" fill="#ef4444" stroke="#fee2e2" stroke-width="3"/>
        <!-- Label Tags -->
        <rect x="82" y="138" width="236" height="46" rx="5" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
        ${renderWrappedText(b1, 200, 165, 21, 14, { fill: '#0f172a', weight: 800 })}
        <rect x="322" y="138" width="236" height="46" rx="5" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
        ${renderWrappedText(b2, 440, 165, 21, 14, { fill: '#0f172a', weight: 800 })}
        <!-- Sweating figure bottom -->
        <g transform="translate(320,270)">
          <circle cx="0" cy="0" r="46" fill="#fde68a" stroke="#0f172a" stroke-width="4"/>
          <circle cx="-15" cy="-6" r="5" fill="#0f172a"/><circle cx="15" cy="-6" r="5" fill="#0f172a"/>
          <path d="M-16 18 Q0 10 16 18" fill="none" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>
          <!-- Sweat drops -->
          <path d="M44 -28 Q52 -14 44 -6 Q36 -14 44 -28 Z" fill="#38bdf8"/>
          <path d="M-46 -18 Q-39 -6 -46 2 Q-53 -6 -46 -18 Z" fill="#38bdf8"/>
        </g>
        ${bottomText ? renderWrappedText(bottomText, 320, 340, 34, 16, { fill: '#f8fafc', weight: 800, uppercase: true }) : ''}
      </svg>`;
    },
  },
  {
    id: 'exit-ramp',
    name: 'Highway Exit Swerve',
    inspiredBy: 'Left Exit 12 Off Ramp',
    category: 'choices',
    bestFor: 'Abruptly abandoning the sensible plan for a chaotic detour',
    labelSlots: ['Sensible Straight Road', 'Sudden Exit Detour'],
    defaultLabels: ['Sensible Plan', 'Chaotic Detour'],
    render: ({ labels, bottomText }) => {
      const straight = lbl(labels, 0, 'Sensible Path');
      const exit = lbl(labels, 1, 'Chaotic Detour');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="360" fill="#bae6fd"/>
        <!-- Highway & Exit Ramp -->
        <polygon points="140,360 320,175 430,175 460,360" fill="#334155"/>
        <polygon points="365,240 640,210 640,315 445,320" fill="#475569"/>
        <line x1="295" y1="360" x2="365" y2="180" stroke="#facc15" stroke-width="5" stroke-dasharray="16 12"/>
        <!-- Skid marks swerving right -->
        <path d="M265 340 Q340 285 480 265" fill="none" stroke="#0f172a" stroke-width="7" stroke-dasharray="8 6" opacity="0.6"/>
        <!-- Swerving car -->
        <g transform="translate(475,265) rotate(-14)">
          <rect x="-42" y="-18" width="84" height="36" rx="8" fill="#ef4444" stroke="#fff" stroke-width="2.5"/>
          <rect x="-18" y="-12" width="32" height="24" rx="4" fill="#bae6fd"/>
        </g>
        <!-- Green Highway Overhead Sign -->
        <rect x="64" y="26" width="512" height="122" rx="8" fill="#065f46" stroke="#ffffff" stroke-width="5"/>
        <line x1="320" y1="32" x2="320" y2="142" stroke="#ffffff" stroke-width="3" opacity="0.7"/>
        <text x="192" y="54" text-anchor="middle" fill="#a7f3d0" font-family="DM Sans,sans-serif" font-size="13" font-weight="800">↑ STRAIGHT AHEAD</text>
        <text x="448" y="54" text-anchor="middle" fill="#fde047" font-family="DM Sans,sans-serif" font-size="13" font-weight="800">↗ EXIT 12 RIGHT</text>
        ${renderWrappedText(straight, 192, 98, 18, 17, { weight: 800, maxLines: 2 })}
        ${renderWrappedText(exit, 448, 98, 18, 17, { fill: '#fef08a', weight: 800, maxLines: 2 })}
        ${bottomText ? renderWrappedText(bottomText, 170, 332, 22, 16, { fill: '#ffffff', stroke: '#0f172a', strokeWidth: 4, uppercase: true }) : ''}
      </svg>`;
    },
  },
  {
    id: 'butterfly-confusion',
    name: 'Is This A...?',
    inspiredBy: 'Is This a Pigeon?',
    category: 'choices',
    bestFor: 'Hilariously mislabeling or misunderstanding a concept',
    labelSlots: ['Person', 'Thing / Butterfly', 'Misleading Question'],
    defaultLabels: ['Beginners', 'Correlation', 'Is this causation?'],
    render: ({ labels }) => {
      const who = lbl(labels, 0, 'Someone');
      const thing = lbl(labels, 1, 'Simple Feature');
      const q = lbl(labels, 2, 'Is this magic?');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <defs><linearGradient id="bfBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#fef3c7"/></linearGradient></defs>
        <rect width="640" height="360" fill="url(#bfBg)"/>
        <!-- Person with glasses -->
        <g transform="translate(185,155)">
          <circle cx="0" cy="-22" r="38" fill="#fed7aa" stroke="#1e293b" stroke-width="4"/>
          <rect x="-28" y="-32" width="22" height="14" rx="3" fill="#fff" stroke="#1e293b" stroke-width="3"/>
          <rect x="6" y="-32" width="22" height="14" rx="3" fill="#fff" stroke="#1e293b" stroke-width="3"/>
          <line x1="-6" y1="-25" x2="6" y2="-25" stroke="#1e293b" stroke-width="3"/>
          <path d="M-46 135 Q-36 30 0 28 Q36 30 46 135 Z" fill="#1e3a8a"/>
          <!-- Gesturing hand -->
          <path d="M35 60 L138 22" stroke="#1e3a8a" stroke-width="14" stroke-linecap="round"/>
          <circle cx="148" cy="18" r="12" fill="#fed7aa" stroke="#1e293b" stroke-width="3"/>
        </g>
        <!-- Glowing Butterfly -->
        <g transform="translate(465,112)">
          <ellipse cx="-26" cy="-14" rx="28" ry="20" fill="#f59e0b" stroke="#78350f" stroke-width="3" transform="rotate(-22 -26 -14)"/>
          <ellipse cx="26" cy="-14" rx="28" ry="20" fill="#f59e0b" stroke="#78350f" stroke-width="3" transform="rotate(22 26 -14)"/>
          <ellipse cx="-20" cy="14" rx="18" ry="14" fill="#fbbf24" stroke="#78350f" stroke-width="3"/>
          <ellipse cx="20" cy="14" rx="18" ry="14" fill="#fbbf24" stroke="#78350f" stroke-width="3"/>
          <rect x="-4" y="-22" width="8" height="48" rx="4" fill="#1e293b"/>
        </g>
        <!-- Badges -->
        <rect x="75" y="216" width="220" height="40" rx="6" fill="#1e293b"/>
        ${renderWrappedText(who, 185, 241, 20, 15)}
        <rect x="362" y="162" width="208" height="44" rx="6" fill="#b45309" stroke="#fff" stroke-width="2"/>
        ${renderWrappedText(thing, 466, 189, 19, 15)}
        <!-- Subtitle Question Bar -->
        <rect x="44" y="286" width="552" height="54" rx="6" fill="#0f172a" opacity="0.92"/>
        ${renderWrappedText(q, 320, 319, 36, 20, { fill: '#fde047', weight: 800 })}
      </svg>`;
    },
  },
  {
    id: 'same-picture',
    name: "They're The Same Picture",
    inspiredBy: 'Corporate Needs You to Find the Differences',
    category: 'choices',
    bestFor: 'Pointing out two things with different names that are functionally identical',
    labelSlots: ['Left Picture', 'Right Picture'],
    defaultLabels: ['Rebranded Buzzword', 'Old Concept From 1995'],
    defaultBottom: "THEY'RE THE SAME PICTURE.",
    render: ({ labels, bottomText }) => {
      const left = lbl(labels, 0, 'Thing A');
      const right = lbl(labels, 1, 'Thing B');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="360" fill="#f1eee4"/>
        <text x="320" y="34" text-anchor="middle" fill="#334155" font-family="DM Sans,sans-serif" font-size="14" font-weight="800" letter-spacing="1.2">FIND THE DIFFERENCES BETWEEN THESE TWO PICTURES:</text>
        <rect x="44" y="54" width="252" height="182" rx="6" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <rect x="344" y="54" width="252" height="182" rx="6" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        <circle cx="320" cy="145" r="22" fill="#2d624d"/>
        <text x="320" y="153" text-anchor="middle" fill="#fff" font-family="DM Sans,sans-serif" font-size="22" font-weight="900">=</text>
        ${renderWrappedText(left, 170, 148, 18, 20, { fill: '#14261f', weight: 800, maxLines: 3 })}
        ${renderWrappedText(right, 470, 148, 18, 20, { fill: '#14261f', weight: 800, maxLines: 3 })}
        <rect x="44" y="264" width="552" height="68" rx="6" fill="#14261f"/>
        ${renderWrappedText(bottomText || "THEY'RE THE SAME PICTURE.", 320, 304, 34, 21, { fill: '#fef08a', weight: 900, uppercase: true })}
      </svg>`;
    },
  },
  {
    id: 'tuxedo-upgrade',
    name: 'Casual vs. Tuxedo',
    inspiredBy: 'Tuxedo Winnie the Pooh',
    category: 'choices',
    bestFor: 'Contrasting plain phrasing with fancy/technical jargon for the exact same thing',
    labelSlots: ['Plain Version', 'Fancy Upgraded Version'],
    defaultLabels: ['Fixing a bug', 'Resolving an emergent anomaly'],
    render: ({ labels }) => {
      const plain = lbl(labels, 0, 'Simple Name');
      const fancy = lbl(labels, 1, 'Sophisticated Technical Term');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="180" fill="#fefce8"/>
        <rect y="180" width="640" height="180" fill="#1c1917"/>
        <line x1="0" y1="180" x2="640" y2="180" stroke="#ca8a04" stroke-width="4"/>
        <line x1="210" y1="0" x2="210" y2="360" stroke="#ca8a04" stroke-width="3"/>
        <!-- Top casual bear -->
        <circle cx="105" cy="78" r="34" fill="#fbbf24" stroke="#78350f" stroke-width="3.5"/>
        <circle cx="80" cy="48" r="12" fill="#fbbf24" stroke="#78350f" stroke-width="3"/>
        <circle cx="130" cy="48" r="12" fill="#fbbf24" stroke="#78350f" stroke-width="3"/>
        <path d="M62 180 Q72 118 105 118 Q138 118 148 180 Z" fill="#dc2626"/>
        <!-- Bottom tuxedo bear with monocle & bowtie -->
        <circle cx="105" cy="256" r="34" fill="#fbbf24" stroke="#facc15" stroke-width="3"/>
        <circle cx="80" cy="226" r="12" fill="#fbbf24" stroke="#facc15" stroke-width="3"/>
        <circle cx="130" cy="226" r="12" fill="#fbbf24" stroke="#facc15" stroke-width="3"/>
        <circle cx="118" cy="252" r="9" fill="none" stroke="#facc15" stroke-width="2.5"/>
        <path d="M58 360 Q68 296 105 296 Q142 296 152 360 Z" fill="#0f172a"/>
        <polygon points="105,298 92,334 105,356 118,334" fill="#ffffff"/>
        <polygon points="105,302 90,295 90,309" fill="#dc2626"/><polygon points="105,302 120,295 120,309" fill="#dc2626"/>
        ${renderWrappedText(plain, 425, 96, 24, 21, { fill: '#451a03', weight: 700, maxLines: 3 })}
        ${renderWrappedText(fancy, 425, 274, 24, 21, { fill: '#fef08a', weight: 800, maxLines: 3 })}
      </svg>`;
    },
  },
  {
    id: 'trade-offer',
    name: 'Trade Offer',
    inspiredBy: 'Trade Offer Meme',
    category: 'choices',
    bestFor: 'Lopsided bargains, costs vs. benefits, or ironic system trade-offs',
    labelSlots: ['I Receive', 'You Receive'],
    defaultLabels: ['100% of your RAM', '3 open browser tabs'],
    render: ({ labels }) => {
      const left = lbl(labels, 0, 'All your resources');
      const right = lbl(labels, 1, 'Minimal return');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="360" fill="#111827"/>
        <rect x="165" y="16" width="310" height="44" rx="6" fill="#dc2626"/>
        <text x="320" y="45" text-anchor="middle" fill="#ffffff" font-family="DM Sans,sans-serif" font-size="22" font-weight="900">⚠️ TRADE OFFER ⚠️</text>
        <!-- Suited silhouette center -->
        <circle cx="320" cy="126" r="32" fill="#e2e8f0"/>
        <path d="M250 310 Q262 175 320 175 Q378 175 390 310 Z" fill="#1e293b" stroke="#475569" stroke-width="3"/>
        <polygon points="320,175 308,220 320,255 332,220" fill="#ef4444"/>
        <!-- Left box -->
        <rect x="26" y="120" width="212" height="196" rx="8" fill="#1f2937" stroke="#38bdf8" stroke-width="3"/>
        <text x="132" y="152" text-anchor="middle" fill="#38bdf8" font-family="DM Sans,sans-serif" font-size="16" font-weight="900">I RECEIVE:</text>
        ${renderWrappedText(left, 132, 224, 16, 18, { fill: '#f8fafc', maxLines: 4 })}
        <!-- Right box -->
        <rect x="402" y="120" width="212" height="196" rx="8" fill="#1f2937" stroke="#fbbf24" stroke-width="3"/>
        <text x="508" y="152" text-anchor="middle" fill="#fbbf24" font-family="DM Sans,sans-serif" font-size="16" font-weight="900">YOU RECEIVE:</text>
        ${renderWrappedText(right, 508, 224, 16, 18, { fill: '#fef9c3', maxLines: 4 })}
      </svg>`;
    },
  },

  /* =========================================================================
     CATEGORY 2: ESCALATION, INTELLECT & PLOT TWISTS (8)
  ========================================================================= */
  {
    id: 'expanding-brain',
    name: 'Expanding Galaxy Brain',
    inspiredBy: 'Expanding Brain',
    category: 'escalation',
    bestFor: '3-level progression from basic idea to enlightened 300 IQ realization',
    labelSlots: ['Level 1 (Basic)', 'Level 2 (Smart)', 'Level 3 (Galaxy Brain)'],
    defaultLabels: ['Memorize formulas', 'Understand the intuition', 'Derive it from first principles'],
    render: ({ labels }) => {
      const l1 = lbl(labels, 0, 'Basic Take');
      const l2 = lbl(labels, 1, 'Sharp Insight');
      const l3 = lbl(labels, 2, 'Cosmic 300 IQ Take');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="120" fill="#f8fafc"/>
        <rect y="120" width="640" height="120" fill="#eef2ff"/>
        <rect y="240" width="640" height="120" fill="#0f172a"/>
        <line x1="0" y1="120" x2="640" y2="120" stroke="#94a3b8" stroke-width="3"/>
        <line x1="0" y1="240" x2="640" y2="240" stroke="#4f46e5" stroke-width="3"/>
        <line x1="420" y1="0" x2="420" y2="360" stroke="#64748b" stroke-width="3"/>
        <!-- Tier 1: Small dim brain -->
        <rect x="422" y="0" width="218" height="118" fill="#1e293b"/>
        <circle cx="531" cy="60" r="24" fill="#64748b" opacity="0.7"/>
        <!-- Tier 2: Glowing electric brain -->
        <rect x="422" y="122" width="218" height="116" fill="#1e1b4b"/>
        <circle cx="531" cy="180" r="38" fill="#6366f1" opacity="0.45"/>
        <circle cx="531" cy="180" r="24" fill="#38bdf8"/>
        <!-- Tier 3: Supernova Galaxy Brain -->
        <rect x="422" y="242" width="218" height="118" fill="#09071a"/>
        <circle cx="531" cy="300" r="52" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 5"/>
        <circle cx="531" cy="300" r="36" fill="#818cf8" opacity="0.55"/>
        <circle cx="531" cy="300" r="20" fill="#ffffff"/>
        <g stroke="#fef08a" stroke-width="3"><line x1="531" y1="252" x2="531" y2="270"/><line x1="531" y1="330" x2="531" y2="348"/><line x1="482" y1="300" x2="500" y2="300"/><line x1="562" y1="300" x2="580" y2="300"/></g>
        ${renderWrappedText(l1, 210, 62, 26, 18, { fill: '#1e293b', weight: 700 })}
        ${renderWrappedText(l2, 210, 182, 26, 18, { fill: '#1e1b4b', weight: 800 })}
        ${renderWrappedText(l3, 210, 302, 26, 19, { fill: '#7dd3fc', weight: 900 })}
      </svg>`;
    },
  },
  {
    id: 'bell-curve',
    name: 'IQ Bell Curve',
    inspiredBy: 'Midwit Bell Curve',
    category: 'escalation',
    bestFor: 'Beginners & masters agreeing on a simple truth while the middle overcomplicates it',
    labelSlots: ['Left Tail (Simple)', 'Middle Peak (Overthinking)', 'Right Tail (Master)'],
    defaultLabels: ['Just keep it simple', 'NO! You need 14 frameworks!', 'Just keep it simple'],
    render: ({ labels }) => {
      const left = lbl(labels, 0, 'Keep it simple');
      const mid = lbl(labels, 1, 'Overcomplicated jargon!');
      const right = lbl(labels, 2, 'Keep it simple');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="360" fill="#f8f6f0"/>
        <line x1="40" y1="300" x2="600" y2="300" stroke="#1e293b" stroke-width="3"/>
        <path d="M55 298 C150 295 215 100 320 100 C425 100 490 295 585 298" fill="#d9e7dd" stroke="#2d624d" stroke-width="5"/>
        <line x1="210" y1="190" x2="210" y2="300" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 5"/>
        <line x1="430" y1="190" x2="430" y2="300" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 5"/>
        <text x="115" y="328" text-anchor="middle" fill="#64748b" font-family="JetBrains Mono,monospace" font-size="12" font-weight="700">LOW TAIL</text>
        <text x="320" y="328" text-anchor="middle" fill="#dc2626" font-family="JetBrains Mono,monospace" font-size="12" font-weight="700">MID PEAK (68%)</text>
        <text x="525" y="328" text-anchor="middle" fill="#2d624d" font-family="JetBrains Mono,monospace" font-size="12" font-weight="700">EXPERT TAIL</text>
        <!-- Speech Bubbles -->
        <rect x="22" y="168" width="176" height="68" rx="8" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>
        ${renderWrappedText(left, 110, 205, 16, 14, { fill: '#1e293b', maxLines: 3 })}
        <rect x="210" y="18" width="220" height="66" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/>
        ${renderWrappedText(mid, 320, 54, 21, 14, { fill: '#7f1d1d', maxLines: 3 })}
        <rect x="442" y="168" width="176" height="68" rx="8" fill="#ecfdf5" stroke="#2d624d" stroke-width="2.5"/>
        ${renderWrappedText(right, 530, 205, 16, 14, { fill: '#14532d', maxLines: 3 })}
      </svg>`;
    },
  },
  {
    id: 'always-has-been',
    name: 'Always Has Been',
    inspiredBy: "Wait, It's All Ohio? Always Has Been",
    category: 'escalation',
    bestFor: 'Realizing an entire field secretly reduces to one fundamental principle',
    labelSlots: ['Wait, it is all...?', 'Always has been.'],
    defaultLabels: ["Wait, it's all linear algebra?", 'Always has been.'],
    render: ({ labels }) => {
      const q = lbl(labels, 0, "Wait, it's all fundamentals?");
      const a = lbl(labels, 1, 'Always has been.');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="360" fill="#050816"/>
        ${[[70,50],[180,35],[520,60],[590,140],[90,300],[550,310],[310,45]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#fff" opacity="0.8"/>`).join('')}
        <!-- Planet on left -->
        <circle cx="155" cy="185" r="108" fill="#1d4ed8" stroke="#60a5fa" stroke-width="4"/>
        <path d="M90 140 Q140 110 195 145 Q225 185 170 230 Q110 240 85 190 Z" fill="#22c55e" opacity="0.85"/>
        <!-- Astronaut 1 looking at planet -->
        <g transform="translate(365,215)">
          <circle cx="0" cy="-26" r="24" fill="#f8fafc"/><rect x="-18" y="-36" width="22" height="16" rx="6" fill="#38bdf8"/>
          <rect x="-20" y="0" width="40" height="58" rx="10" fill="#e2e8f0"/>
        </g>
        <!-- Astronaut 2 behind -->
        <g transform="translate(525,205)">
          <circle cx="0" cy="-26" r="24" fill="#f8fafc"/><rect x="-18" y="-36" width="22" height="16" rx="6" fill="#f59e0b"/>
          <rect x="-20" y="0" width="40" height="62" rx="10" fill="#cbd5e1"/>
          <line x1="-22" y1="16" x2="-74" y2="16" stroke="#f8fafc" stroke-width="10" stroke-linecap="round"/>
        </g>
        <rect x="24" y="24" width="330" height="52" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
        ${renderWrappedText(q, 189, 54, 27, 15, { fill: '#e0f2fe' })}
        <rect x="372" y="88" width="242" height="48" rx="8" fill="#0f172a" stroke="#fbbf24" stroke-width="2"/>
        ${renderWrappedText(a, 493, 117, 20, 16, { fill: '#fde047' })}
      </svg>`;
    },
  },
  {
    id: 'presentation-twist',
    name: 'Flipchart Plot Twist',
    inspiredBy: "Gru's Plan",
    category: 'escalation',
    bestFor: 'A 3-step master plan where Step 3 backfires hilariously',
    labelSlots: ['Step 1', 'Step 2', 'Step 3 (The Catch)'],
    defaultLabels: ['1. Launch feature fast', '2. Users love it', '3. Server melts at 2 AM'],
    render: ({ labels }) => {
      const s1 = lbl(labels, 0, '1. Brilliant Step One');
      const s2 = lbl(labels, 1, '2. Everything Works');
      const s3 = lbl(labels, 2, '3. Unexpected Side Effect');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="360" fill="#1e293b"/>
        <!-- 4 panels -->
        <rect x="14" y="14" width="298" height="158" rx="6" fill="#f8fafc"/>
        <rect x="328" y="14" width="298" height="158" rx="6" fill="#f8fafc"/>
        <rect x="14" y="188" width="298" height="158" rx="6" fill="#fef3c7"/>
        <rect x="328" y="188" width="298" height="158" rx="6" fill="#fee2e2"/>
        <!-- Presenter icons -->
        <circle cx="58" cy="112" r="22" fill="#1e293b"/><rect x="38" y="136" width="40" height="34" rx="6" fill="#334155"/>
        <circle cx="372" cy="112" r="22" fill="#1e293b"/><rect x="352" y="136" width="40" height="34" rx="6" fill="#334155"/>
        <circle cx="58" cy="286" r="22" fill="#1e293b"/><rect x="38" y="310" width="40" height="34" rx="6" fill="#334155"/>
        <!-- Panel 4 double-take staring back -->
        <circle cx="372" cy="286" r="22" fill="#991b1b"/><rect x="352" y="310" width="40" height="34" rx="6" fill="#334155"/>
        <text x="372" y="254" text-anchor="middle" fill="#dc2626" font-family="DM Sans,sans-serif" font-size="22" font-weight="900">?!</text>
        <!-- Easel boards -->
        <rect x="104" y="28" width="194" height="128" rx="4" fill="#ffffff" stroke="#64748b" stroke-width="2.5"/>
        <rect x="418" y="28" width="194" height="128" rx="4" fill="#ffffff" stroke="#64748b" stroke-width="2.5"/>
        <rect x="104" y="202" width="194" height="128" rx="4" fill="#ffffff" stroke="#d97706" stroke-width="2.5"/>
        <rect x="418" y="202" width="194" height="128" rx="4" fill="#ffffff" stroke="#dc2626" stroke-width="3"/>
        ${renderWrappedText(s1, 201, 96, 16, 15, { fill: '#0f172a', maxLines: 3 })}
        ${renderWrappedText(s2, 515, 96, 16, 15, { fill: '#0f172a', maxLines: 3 })}
        ${renderWrappedText(s3, 201, 270, 16, 15, { fill: '#78350f', maxLines: 3 })}
        ${renderWrappedText(s3, 515, 270, 16, 15, { fill: '#991b1b', weight: 900, maxLines: 3 })}
      </svg>`;
    },
  },
  {
    id: 'iceberg-depths',
    name: 'Knowledge Iceberg',
    inspiredBy: 'Iceberg Tier Chart',
    category: 'escalation',
    bestFor: 'Showing surface-level common knowledge vs. deep hidden complexity',
    labelSlots: ['Tip (Surface)', 'Mid-Water', 'Deep Abyss'],
    defaultLabels: ['What headlines say', 'What practitioners know', 'What actually breaks in production'],
    render: ({ labels }) => {
      const t1 = lbl(labels, 0, 'Surface Level');
      const t2 = lbl(labels, 1, 'Hidden Complexity');
      const t3 = lbl(labels, 2, 'Deep Abyss Lore');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="115" fill="#e0f2fe"/>
        <rect y="115" width="640" height="120" fill="#0369a1"/>
        <rect y="235" width="640" height="125" fill="#082f49"/>
        <!-- Iceberg -->
        <polygon points="150,24 225,115 95,115" fill="#f8fafc" stroke="#93c5fd" stroke-width="3"/>
        <polygon points="95,115 225,115 268,235 190,340 60,255" fill="#bae6fd" opacity="0.82"/>
        <line x1="0" y1="115" x2="640" y2="115" stroke="#ffffff" stroke-width="3" stroke-dasharray="10 6"/>
        <line x1="0" y1="235" x2="640" y2="235" stroke="#38bdf8" stroke-width="2" opacity="0.5"/>
        ${renderWrappedText(t1, 445, 64, 24, 18, { fill: '#0c4a6e', weight: 800 })}
        ${renderWrappedText(t2, 445, 178, 24, 18, { fill: '#e0f2fe', weight: 800 })}
        ${renderWrappedText(t3, 445, 298, 24, 18, { fill: '#7dd3fc', weight: 900 })}
      </svg>`;
    },
  },
  {
    id: 'domino-effect',
    name: 'Tiny Domino to Giant Domino',
    inspiredBy: 'Domino Effect Meme',
    category: 'escalation',
    bestFor: 'Tracing how a tiny overlooked detail causes a massive downstream chain reaction',
    labelSlots: ['Tiny First Cause', 'Massive Final Effect'],
    defaultLabels: ['One tiny assumption', 'Total system overhaul'],
    render: ({ labels }) => {
      const small = lbl(labels, 0, 'Tiny First Cause');
      const big = lbl(labels, 1, 'Massive Consequence');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="360" fill="#f8f6f0"/>
        <rect y="282" width="640" height="78" fill="#e7e3d6"/>
        <!-- Escalating Dominoes -->
        <rect x="85" y="236" width="18" height="46" rx="2" fill="#2d624d" transform="rotate(14 94 282)"/>
        <rect x="148" y="210" width="24" height="72" rx="3" fill="#2d624d" transform="rotate(10 160 282)"/>
        <rect x="224" y="176" width="32" height="106" rx="3" fill="#1e4d3c" transform="rotate(7 240 282)"/>
        <rect x="320" y="132" width="44" height="150" rx="4" fill="#14261f" transform="rotate(4 342 282)"/>
        <rect x="442" y="54" width="76" height="228" rx="6" fill="#a73e2c"/>
        <!-- Labels -->
        <rect x="22" y="120" width="176" height="58" rx="6" fill="#ffffff" stroke="#2d624d" stroke-width="2.5"/>
        ${renderWrappedText(small, 110, 152, 16, 14, { fill: '#14261f', maxLines: 3 })}
        <line x1="100" y1="178" x2="94" y2="230" stroke="#2d624d" stroke-width="3"/>
        <rect x="404" y="294" width="212" height="52" rx="6" fill="#a73e2c"/>
        ${renderWrappedText(big, 510, 324, 19, 15, { fill: '#ffffff', maxLines: 2 })}
      </svg>`;
    },
  },
  {
    id: 'clown-progression',
    name: 'Step-by-Step Self-Deception',
    inspiredBy: 'Applying Clown Makeup',
    category: 'escalation',
    bestFor: 'Stacking increasingly absurd rationalizations',
    labelSlots: ['Excuse 1', 'Excuse 2', 'Final Delusion'],
    defaultLabels: ["I'll just skip one step", "Nobody will notice anyway", "Why is everything broken?"],
    render: ({ labels }) => {
      const s1 = lbl(labels, 0, 'Rationalization 1');
      const s2 = lbl(labels, 1, 'Rationalization 2');
      const s3 = lbl(labels, 2, 'Peak Self-Deception');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="120" fill="#f8fafc"/>
        <rect y="120" width="640" height="120" fill="#fef3c7"/>
        <rect y="240" width="640" height="120" fill="#fee2e2"/>
        <line x1="0" y1="120" x2="640" y2="120" stroke="#cbd5e1" stroke-width="3"/>
        <line x1="0" y1="240" x2="640" y2="240" stroke="#fca5a5" stroke-width="3"/>
        <line x1="440" y1="0" x2="440" y2="360" stroke="#94a3b8" stroke-width="3"/>
        <!-- Face 1: Normal -->
        <circle cx="540" cy="60" r="34" fill="#fde68a" stroke="#1e293b" stroke-width="3"/>
        <circle cx="528" cy="54" r="4" fill="#1e293b"/><circle cx="552" cy="54" r="4" fill="#1e293b"/>
        <path d="M528 72 Q540 80 552 72" fill="none" stroke="#1e293b" stroke-width="3"/>
        <!-- Face 2: Red nose -->
        <circle cx="540" cy="180" r="34" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <circle cx="528" cy="172" r="4" fill="#1e293b"/><circle cx="552" cy="172" r="4" fill="#1e293b"/>
        <circle cx="540" cy="182" r="9" fill="#ef4444"/>
        <!-- Face 3: Full Rainbow Wig + Nose -->
        <circle cx="502" cy="276" r="18" fill="#ef4444"/><circle cx="578" cy="276" r="18" fill="#3b82f6"/><circle cx="540" cy="256" r="18" fill="#facc15"/>
        <circle cx="540" cy="300" r="34" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <circle cx="528" cy="292" r="4" fill="#1e293b"/><circle cx="552" cy="292" r="4" fill="#1e293b"/>
        <circle cx="540" cy="302" r="10" fill="#ef4444"/>
        <path d="M522 315 Q540 328 558 315" fill="none" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
        ${renderWrappedText(s1, 220, 64, 28, 17, { fill: '#1e293b' })}
        ${renderWrappedText(s2, 220, 184, 28, 17, { fill: '#78350f' })}
        ${renderWrappedText(s3, 220, 304, 28, 18, { fill: '#991b1b', weight: 900 })}
      </svg>`;
    },
  },
  {
    id: 'grim-doors',
    name: 'Knocking on Next Door',
    inspiredBy: 'Death Knocking on Doors',
    category: 'escalation',
    bestFor: 'Disruptive tech or trends moving down a row of legacy incumbents',
    labelSlots: ['Disrupted 1', 'Disrupted 2', 'Next Target'],
    defaultLabels: ['Legacy Tool 1', 'Legacy Tool 2', 'Next Industry'],
    render: ({ labels }) => {
      const d1 = lbl(labels, 0, 'Past Era 1');
      const d2 = lbl(labels, 1, 'Past Era 2');
      const d3 = lbl(labels, 2, 'Next Target');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="360" fill="#1c1917"/>
        <rect y="286" width="640" height="74" fill="#292524"/>
        <!-- Door 1 (Done) -->
        <rect x="44" y="74" width="136" height="212" rx="4" fill="#44403c" stroke="#78716c" stroke-width="4"/>
        <path d="M74 114 L150 190 M150 114 L74 190" stroke="#ef4444" stroke-width="8" stroke-linecap="round" opacity="0.65"/>
        ${renderWrappedText(d1, 112, 238, 12, 14, { fill: '#e7e5e4' })}
        <!-- Door 2 (Done) -->
        <rect x="216" y="74" width="136" height="212" rx="4" fill="#44403c" stroke="#78716c" stroke-width="4"/>
        <path d="M246 114 L322 190 M322 114 L246 190" stroke="#ef4444" stroke-width="8" stroke-linecap="round" opacity="0.65"/>
        ${renderWrappedText(d2, 284, 238, 12, 14, { fill: '#e7e5e4' })}
        <!-- Door 3 (Next Target) -->
        <rect x="454" y="74" width="144" height="212" rx="4" fill="#78350f" stroke="#fbbf24" stroke-width="4"/>
        <circle cx="472" cy="182" r="6" fill="#fbbf24"/>
        ${renderWrappedText(d3, 526, 178, 12, 16, { fill: '#fef08a', weight: 900 })}
        <!-- Cloaked figure knocking -->
        <path d="M366 300 L388 150 Q406 118 424 150 L446 300 Z" fill="#09090b" stroke="#a8a29e" stroke-width="2.5"/>
        <text x="436" y="138" text-anchor="middle" fill="#fef08a" font-family="DM Sans,sans-serif" font-size="15" font-weight="900">KNOCK</text>
      </svg>`;
    },
  },

  /* =========================================================================
     CATEGORY 3: CHAOS, MELTDOWNS & REACTIONS (8)
  ========================================================================= */
  {
    id: 'this-is-fine',
    name: 'Burning Room Coffee',
    inspiredBy: 'This Is Fine Dog',
    category: 'chaos',
    bestFor: 'Staying weirdly calm while everything melts down',
    defaultTop: 'EVERYTHING BREAKING AT ONCE',
    defaultBottom: 'THIS IS FINE',
    render: ({ topText, bottomText }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#23120b"/>
      <path d="M0 360 Q60 190 120 270 Q180 155 250 250 Q330 150 400 245 Q470 140 540 255 Q595 185 640 265 L640 360 Z" fill="#dc2626" opacity="0.88"/>
      <path d="M0 360 Q85 235 160 295 Q245 205 330 285 Q425 200 505 290 Q580 225 640 300 L640 360 Z" fill="#f97316" opacity="0.92"/>
      <path d="M0 360 Q110 290 220 325 Q340 275 460 320 Q560 280 640 325 L640 360 Z" fill="#facc15"/>
      <rect x="200" y="218" width="240" height="18" rx="3" fill="#78350f"/>
      <g transform="translate(278,136)">
        <rect x="0" y="18" width="76" height="66" rx="10" fill="#f8fafc"/>
        <path d="M76 34 Q102 34 102 52 Q102 70 76 70" fill="none" stroke="#f8fafc" stroke-width="10"/>
        <circle cx="26" cy="46" r="4.5" fill="#0f172a"/><circle cx="50" cy="46" r="4.5" fill="#0f172a"/>
        <path d="M28 63 Q38 70 48 63" fill="none" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>
      </g>
      ${renderImpactCaps(topText, bottomText)}
    </svg>`,
  },
  {
    id: 'table-argument',
    name: 'Pointing vs. Unbothered Cat',
    inspiredBy: 'Woman Yelling at a Cat',
    category: 'chaos',
    bestFor: 'Heated critics yelling vs. a calm, unbothered response',
    labelSlots: ['Dramatic Accusation', 'Unbothered Reply'],
    defaultLabels: ['YOU BROKE THE RULE!', 'It worked in the data.'],
    render: ({ labels }) => {
      const left = lbl(labels, 0, 'HEATED COMPLAINT!');
      const right = lbl(labels, 1, 'Calm unbothered reply.');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="320" height="360" fill="#fef2f2"/>
        <rect x="320" width="320" height="360" fill="#f0fdf4"/>
        <line x1="320" y1="0" x2="320" y2="360" stroke="#0f172a" stroke-width="5"/>
        <!-- Left Dramatic Pointing Silhouette -->
        <g transform="translate(115,215)">
          <circle cx="0" cy="-35" r="32" fill="#dc2626"/>
          <path d="M-44 85 Q-36 10 0 10 Q36 10 44 85 Z" fill="#991b1b"/>
          <line x1="25" y1="22" x2="145" y2="-10" stroke="#dc2626" stroke-width="14" stroke-linecap="round"/>
          <text x="85" y="-44" fill="#dc2626" font-family="DM Sans,sans-serif" font-size="30" font-weight="900">!!!</text>
        </g>
        <!-- Right Unbothered Cat Behind Salad Plate -->
        <g transform="translate(480,210)">
          <polygon points="-32,-50 -22,-84 -6,-56" fill="#e2e8f0" stroke="#334155" stroke-width="3"/>
          <polygon points="32,-50 22,-84 6,-56" fill="#e2e8f0" stroke="#334155" stroke-width="3"/>
          <circle cx="0" cy="-32" r="36" fill="#f8fafc" stroke="#334155" stroke-width="3"/>
          <line x1="-18" y1="-36" x2="-6" y2="-34" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="6" y1="-34" x2="18" y2="-36" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M-10 -18 L10 -18" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="0" cy="48" rx="76" ry="22" fill="#ffffff" stroke="#94a3b8" stroke-width="3"/>
          <circle cx="-18" cy="44" r="11" fill="#22c55e"/><circle cx="14" cy="42" r="12" fill="#16a34a"/><circle cx="0" cy="48" r="10" fill="#4ade80"/>
        </g>
        <rect x="18" y="20" width="284" height="72" rx="6" fill="#991b1b"/>
        ${renderWrappedText(left, 160, 58, 22, 16, { fill: '#ffffff', uppercase: true, maxLines: 3 })}
        <rect x="338" y="20" width="284" height="72" rx="6" fill="#14532d"/>
        ${renderWrappedText(right, 480, 58, 22, 16, { fill: '#dcfce7', maxLines: 3 })}
      </svg>`;
    },
  },
  {
    id: 'spider-point',
    name: 'Identical Finger-Point',
    inspiredBy: 'Spider-Man Pointing at Spider-Man',
    category: 'chaos',
    bestFor: 'Two nearly identical sides blaming each other for the same flaw',
    labelSlots: ['Left Side', 'Right Side'],
    defaultLabels: ['Team A', 'Team B'],
    render: ({ labels, topText }) => {
      const left = lbl(labels, 0, 'Side A');
      const right = lbl(labels, 1, 'Side B');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="360" fill="#e2e8f0"/>
        <rect y="265" width="640" height="95" fill="#94a3b8"/>
        <!-- Left masked figure pointing right -->
        <g transform="translate(150,175)">
          <circle cx="0" cy="-35" r="28" fill="#dc2626" stroke="#1e293b" stroke-width="3"/>
          <ellipse cx="10" cy="-37" rx="8" ry="5" fill="#ffffff"/>
          <path d="M-30 92 L-22 0 Q0 -8 22 0 L30 92 Z" fill="#1d4ed8"/>
          <line x1="22" y1="16" x2="112" y2="16" stroke="#dc2626" stroke-width="14" stroke-linecap="round"/>
        </g>
        <!-- Right identical masked figure pointing left -->
        <g transform="translate(490,175)">
          <circle cx="0" cy="-35" r="28" fill="#dc2626" stroke="#1e293b" stroke-width="3"/>
          <ellipse cx="-10" cy="-37" rx="8" ry="5" fill="#ffffff"/>
          <path d="M-30 92 L-22 0 Q0 -8 22 0 L30 92 Z" fill="#1d4ed8"/>
          <line x1="-22" y1="16" x2="-112" y2="16" stroke="#dc2626" stroke-width="14" stroke-linecap="round"/>
        </g>
        <rect x="28" y="280" width="244" height="54" rx="6" fill="#1e293b"/>
        ${renderWrappedText(left, 150, 311, 20, 16, { fill: '#ffffff' })}
        <rect x="368" y="280" width="244" height="54" rx="6" fill="#1e293b"/>
        ${renderWrappedText(right, 490, 311, 20, 16, { fill: '#ffffff' })}
        ${topText ? renderWrappedText(topText, 320, 36, 34, 19, { fill: '#0f172a', weight: 900, uppercase: true }) : ''}
      </svg>`;
    },
  },
  {
    id: 'change-my-mind',
    name: 'Folding Table Debate',
    inspiredBy: 'Change My Mind',
    category: 'chaos',
    bestFor: 'Dropping a spicy, confident hot take and inviting debate in the replies',
    labelSlots: ['Bold Hot Take'],
    defaultLabels: ['Good fundamentals beat flashy tools'],
    render: ({ labels, topText }) => {
      const claim = lbl(labels, 0, topText || 'Unpopular but true opinion');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="225" fill="#bbf7d0"/>
        <rect y="225" width="640" height="135" fill="#86efac"/>
        <!-- Seated person with coffee mug -->
        <circle cx="320" cy="84" r="30" fill="#fed7aa" stroke="#1e293b" stroke-width="3.5"/>
        <path d="M262 180 Q272 118 320 118 Q368 118 378 180 Z" fill="#1e3a8a"/>
        <rect x="386" y="138" width="28" height="32" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
        <!-- Table & Banner -->
        <rect x="76" y="172" width="488" height="16" fill="#475569"/>
        <rect x="92" y="188" width="456" height="148" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
        ${renderWrappedText(claim, 320, 240, 28, 21, { fill: '#0f172a', weight: 800, maxLines: 2 })}
        <line x1="150" y1="286" x2="490" y2="286" stroke="#cbd5e1" stroke-width="2.5"/>
        <text x="320" y="318" text-anchor="middle" fill="#b91c1c" font-family="DM Sans,sans-serif" font-size="22" font-weight="900" letter-spacing="1.5">CHANGE MY MIND</text>
      </svg>`;
    },
  },
  {
    id: 'stonks-up',
    name: 'Parabolic Stonks',
    inspiredBy: 'Stonks',
    category: 'chaos',
    bestFor: 'Explosive growth, unexpected wins, or sarcastic success',
    defaultTop: 'WHEN THE PLAN ACTUALLY WORKS',
    defaultBottom: 'STONKS',
    render: ({ topText, bottomText }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#071a14"/>
      <g stroke="#1e4d3d" stroke-width="1" opacity="0.55">
        ${[72, 144, 216, 288].map((y) => `<line x1="0" y1="${y}" x2="640" y2="${y}"/>`).join('')}
        ${[128, 256, 384, 512].map((x) => `<line x1="${x}" y1="0" x2="${x}" y2="360"/>`).join('')}
      </g>
      <polyline points="20,315 135,275 220,290 340,200 420,215 570,64" fill="none" stroke="#34d399" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="586,48 542,60 572,92" fill="#34d399"/>
      <g transform="translate(80,145)">
        <ellipse cx="64" cy="52" rx="34" ry="40" fill="#e2e8f0"/>
        <circle cx="52" cy="45" r="4" fill="#0f172a"/><circle cx="76" cy="45" r="4" fill="#0f172a"/>
        <path d="M52 65 Q64 74 76 64" fill="none" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M18 160 Q30 100 64 100 Q98 100 110 160 Z" fill="#1e293b"/>
        <polygon points="64,100 54,132 64,154 74,132" fill="#f97316"/>
      </g>
      ${renderImpactCaps(topText, bottomText)}
    </svg>`,
  },
  {
    id: 'not-stonks',
    name: 'Cliff Crash / Not Stonks',
    inspiredBy: 'Not Stonks',
    category: 'chaos',
    bestFor: 'Sudden failures, crashes, or plummeting metrics',
    defaultTop: 'EXPECTATION VS REALITY',
    defaultBottom: 'NOT STONKS',
    render: ({ topText, bottomText }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#23090f"/>
      <g stroke="#5c1a27" stroke-width="1" opacity="0.6">${[72, 144, 216, 288].map((y) => `<line x1="0" y1="${y}" x2="640" y2="${y}"/>`).join('')}</g>
      <polyline points="40,86 165,115 255,95 370,210 460,185 578,308" fill="none" stroke="#f43f5e" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="592,322 552,316 584,280" fill="#f43f5e"/>
      <text x="64" y="295" fill="#fda4af" font-family="DM Sans,sans-serif" font-size="44" font-weight="900" opacity="0.28">-99.4%</text>
      ${renderImpactCaps(topText, bottomText)}
    </svg>`,
  },
  {
    id: 'mind-blown',
    name: 'Cosmic Mind Blown',
    inspiredBy: 'Tim & Eric Mind Blown',
    category: 'chaos',
    bestFor: 'Shocking counterintuitive facts or paradigm-shifting discoveries',
    defaultTop: 'WAIT... THAT ACTUALLY WORKS?!',
    defaultBottom: 'MIND BLOWN',
    render: ({ topText, bottomText }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs><radialGradient id="smMb" cx="50%" cy="50%" r="58%"><stop offset="0%" stop-color="#f59e0b"/><stop offset="45%" stop-color="#db2777"/><stop offset="100%" stop-color="#1e1b4b"/></radialGradient></defs>
      <rect width="640" height="360" fill="url(#smMb)"/>
      <polygon points="320,42 348,125 430,88 378,160 465,180 378,205 425,275 348,232 320,315 292,232 215,275 262,205 175,180 262,160 210,88 292,125" fill="#fef08a" opacity="0.9"/>
      <circle cx="320" cy="180" r="48" fill="#1e1b4b"/>
      <circle cx="304" cy="170" r="7" fill="#fff"/><circle cx="336" cy="170" r="7" fill="#fff"/>
      <ellipse cx="320" cy="198" rx="11" ry="14" fill="#fb7185"/>
      ${renderImpactCaps(topText, bottomText)}
    </svg>`,
  },
  {
    id: 'red-alert',
    name: 'Red Alert / Warning',
    inspiredBy: 'Emergency Warning / Red Flag',
    category: 'chaos',
    bestFor: 'Calling out dangerous myths, red flags, or critical mistakes',
    defaultTop: 'COMMON TRAP TO AVOID',
    defaultBottom: 'RED FLAG ALERT',
    render: ({ topText, bottomText }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#18080a"/>
      <rect width="640" height="24" fill="#ef4444" opacity="0.9"/>
      <rect y="336" width="640" height="24" fill="#ef4444" opacity="0.9"/>
      <polygon points="320,74 432,270 208,270" fill="#7f1d1d" stroke="#ef4444" stroke-width="10" stroke-linejoin="round"/>
      <rect x="312" y="136" width="16" height="72" rx="7" fill="#fef2f2"/>
      <circle cx="320" cy="236" r="10" fill="#fef2f2"/>
      ${renderImpactCaps(topText, bottomText)}
    </svg>`,
  },

  /* =========================================================================
     CATEGORY 4: INVESTIGATION, SKEPTICISM & STUDY LIFE (6)
  ========================================================================= */
  {
    id: 'conspiracy-board',
    name: 'Red String Corkboard',
    inspiredBy: 'Pepe Silvia / Charlie Conspiracy Board',
    category: 'investigation',
    bestFor: 'Connecting wild clues, rabbit holes, or obsessive deep dives',
    defaultTop: 'ME EXPLAINING HOW IT ALL CONNECTS',
    defaultBottom: 'FOLLOW THE RED STRING',
    render: ({ topText, bottomText }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#92400e"/>
      <rect x="18" y="18" width="604" height="324" fill="#d6a76c" stroke="#451a03" stroke-width="8"/>
      <!-- Pinned index cards -->
      <rect x="52" y="64" width="96" height="66" fill="#fef9c3" stroke="#78350f" stroke-width="2"/>
      <rect x="242" y="54" width="112" height="72" fill="#f8fafc" stroke="#78350f" stroke-width="2"/>
      <rect x="478" y="72" width="104" height="68" fill="#fee2e2" stroke="#78350f" stroke-width="2"/>
      <rect x="92" y="198" width="108" height="70" fill="#e0f2fe" stroke="#78350f" stroke-width="2"/>
      <rect x="444" y="206" width="116" height="68" fill="#fef9c3" stroke="#78350f" stroke-width="2"/>
      <!-- Frantic Red Yarn -->
      <g stroke="#dc2626" stroke-width="3.5" opacity="0.9">
        <line x1="100" y1="74" x2="298" y2="68"/><line x1="298" y1="68" x2="530" y2="82"/>
        <line x1="100" y1="74" x2="146" y2="210"/><line x1="298" y1="68" x2="146" y2="210"/>
        <line x1="298" y1="68" x2="502" y2="218"/><line x1="146" y1="210" x2="502" y2="218"/>
        <line x1="530" y1="82" x2="502" y2="218"/>
      </g>
      <!-- Pointing investigator silhouette -->
      <circle cx="318" cy="212" r="30" fill="#1e293b"/>
      <path d="M262 340 Q274 252 318 252 Q362 252 374 340 Z" fill="#f8fafc" stroke="#1e293b" stroke-width="3"/>
      <line x1="350" y1="268" x2="438" y2="225" stroke="#1e293b" stroke-width="11" stroke-linecap="round"/>
      ${renderImpactCaps(topText, bottomText)}
    </svg>`,
  },
  {
    id: 'squint-skeptic',
    name: 'Not Sure If...',
    inspiredBy: 'Futurama Fry Squinting',
    category: 'investigation',
    bestFor: 'Skeptical "not sure if brilliant or terrible" observations',
    defaultTop: 'NOT SURE IF BREAKTHROUGH',
    defaultBottom: 'OR JUST GOOD MARKETING',
    render: ({ topText, bottomText }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#1e293b"/>
      <circle cx="320" cy="186" r="102" fill="#fed7aa" stroke="#0f172a" stroke-width="5"/>
      <!-- Stylized swept hair -->
      <path d="M225 148 Q255 68 355 82 Q405 90 422 145 Q350 118 225 148 Z" fill="#ea580c"/>
      <!-- Squinting skeptical eyes -->
      <rect x="255" y="158" width="52" height="16" rx="4" fill="#ffffff" stroke="#0f172a" stroke-width="4"/>
      <rect x="333" y="158" width="52" height="16" rx="4" fill="#ffffff" stroke="#0f172a" stroke-width="4"/>
      <circle cx="282" cy="166" r="4.5" fill="#0f172a"/><circle cx="360" cy="166" r="4.5" fill="#0f172a"/>
      <line x1="250" y1="154" x2="312" y2="156" stroke="#7c2d12" stroke-width="6" stroke-linecap="round"/>
      <line x1="328" y1="156" x2="390" y2="154" stroke="#7c2d12" stroke-width="6" stroke-linecap="round"/>
      <line x1="296" y1="224" x2="344" y2="222" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>
      ${renderImpactCaps(topText, bottomText)}
    </svg>`,
  },
  {
    id: 'math-equations',
    name: 'Floating Confused Math',
    inspiredBy: 'Confused Math Lady',
    category: 'investigation',
    bestFor: 'Trying to calculate or make sense of baffling numbers or logic',
    defaultTop: 'TRYING TO DO THE MATH ON THAT CLAIM',
    defaultBottom: 'NUMBERS ARE NOT NUMBERING',
    render: ({ topText, bottomText }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#172554"/>
      <!-- Floating translucent equations -->
      <g fill="#93c5fd" font-family="Newsreader, Georgia, serif" font-style="italic" opacity="0.65">
        <text x="48" y="102" font-size="26">∫ eˣ dx = ?</text>
        <text x="435" y="106" font-size="24">Δx · Δp ≥ ħ/2</text>
        <text x="64" y="255" font-size="24">sin²θ + cos²θ</text>
        <text x="430" y="250" font-size="28">∑ (xᵢ - μ)² / n</text>
      </g>
      <!-- Geometric overlay lines -->
      <g stroke="#38bdf8" stroke-width="2" fill="none" opacity="0.45">
        <polygon points="82,195 162,125 192,215"/>
        <circle cx="510" cy="175" r="46" stroke-dasharray="6 4"/>
      </g>
      <!-- Puzzled profile center -->
      <circle cx="320" cy="175" r="56" fill="#fde68a" stroke="#fff" stroke-width="3"/>
      <circle cx="302" cy="166" r="5" fill="#0f172a"/><circle cx="338" cy="166" r="5" fill="#0f172a"/>
      <path d="M304 198 Q320 190 336 200" fill="none" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>
      ${renderImpactCaps(topText, bottomText)}
    </svg>`,
  },
  {
    id: 'disaster-smile',
    name: 'Calm Smile, Chaos Behind',
    inspiredBy: 'Disaster Girl',
    category: 'investigation',
    bestFor: 'Quietly watching a flawed system collapse after you warned everyone',
    defaultTop: 'ME AFTER WARNING THE TEAM LAST WEEK',
    defaultBottom: 'TOLD YOU SO',
    render: ({ topText, bottomText }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#1c1917"/>
      <!-- Background burning building -->
      <rect x="64" y="148" width="185" height="142" fill="#44403c" stroke="#292524" stroke-width="4"/>
      <polygon points="50,148 156,82 262,148" fill="#292524"/>
      <path d="M88 150 Q120 75 156 125 Q192 65 232 150 Z" fill="#f97316"/>
      <path d="M110 150 Q146 100 185 135 Q205 100 220 150 Z" fill="#facc15"/>
      <!-- Foreground calm smirking figure -->
      <g transform="translate(468,215)">
        <circle cx="0" cy="-24" r="54" fill="#fed7aa" stroke="#0f172a" stroke-width="4"/>
        <circle cx="-18" cy="-30" r="5" fill="#0f172a"/><circle cx="14" cy="-30" r="5" fill="#0f172a"/>
        <path d="M-14 -4 Q4 8 22 -8" fill="none" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M-66 135 Q-52 34 0 34 Q52 34 66 135 Z" fill="#2563eb"/>
      </g>
      ${renderImpactCaps(topText, bottomText)}
    </svg>`,
  },
  {
    id: 'breaking-news',
    name: 'Live Breaking Banner',
    inspiredBy: 'Breaking News Broadcast',
    category: 'investigation',
    bestFor: 'Major announcements, breakthroughs, or dramatic field updates',
    defaultTop: 'BREAKING NEWS',
    defaultBottom: 'EVERYTHING JUST CHANGED',
    render: ({ topText, bottomText }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <defs><linearGradient id="smBn" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient></defs>
      <rect width="640" height="360" fill="url(#smBn)"/>
      <circle cx="320" cy="155" r="102" fill="none" stroke="#38bdf8" stroke-width="2" opacity="0.35"/>
      <ellipse cx="320" cy="155" rx="102" ry="42" fill="none" stroke="#38bdf8" stroke-width="2" opacity="0.35"/>
      <ellipse cx="320" cy="155" rx="46" ry="102" fill="none" stroke="#38bdf8" stroke-width="2" opacity="0.35"/>
      <rect x="220" y="222" width="200" height="34" rx="4" fill="#facc15"/>
      <text x="320" y="245" text-anchor="middle" fill="#0f172a" font-family="DM Sans,sans-serif" font-size="18" font-weight="900">LIVE UPDATE</text>
      <rect y="256" width="640" height="104" fill="#dc2626"/>
      ${topText ? renderWrappedText(topText, 320, 90, 26, 28, { fill: '#ffffff', stroke: '#0f172a', strokeWidth: 5, uppercase: true }) : ''}
      ${bottomText ? renderWrappedText(bottomText, 320, 308, 30, 20, { fill: '#ffffff', weight: 900, uppercase: true }) : ''}
    </svg>`,
  },
  {
    id: 'wait-hold-up',
    name: 'Magnifying Glass Fact-Check',
    inspiredBy: 'Hold Up / Fact Check',
    category: 'investigation',
    bestFor: 'Catching subtle flaws, missing citations, or suspicious stats',
    defaultTop: 'HOLD ON A SECOND...',
    defaultBottom: "LET'S CHECK THE SOURCE",
    render: ({ topText, bottomText }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#111827"/>
      <text x="82" y="130" fill="#fbbf24" font-family="DM Sans,sans-serif" font-size="74" font-weight="900" opacity="0.22">?</text>
      <text x="500" y="285" fill="#38bdf8" font-family="DM Sans,sans-serif" font-size="90" font-weight="900" opacity="0.22">?</text>
      <circle cx="300" cy="168" r="68" fill="#1f2937" stroke="#fbbf24" stroke-width="10"/>
      <line x1="350" y1="218" x2="414" y2="282" stroke="#fbbf24" stroke-width="16" stroke-linecap="round"/>
      <text x="300" y="194" text-anchor="middle" fill="#ffffff" font-family="DM Sans,sans-serif" font-size="72" font-weight="900">?</text>
      ${renderImpactCaps(topText, bottomText)}
    </svg>`,
  },
];

export function getSocialMemeById(id: string | undefined): SocialPresetMeme | undefined {
  if (!id) return undefined;
  const clean = String(id).trim().toLowerCase();
  return SOCIAL_PRESET_MEMES.find((m) => m.id === clean);
}

/**
 * Renders a preset meme SVG. When top_text, bottom_text, and labels are omitted,
 * renders the clean reaction artwork with NO forced placeholder captions (unless
 * `previewDefaults` is true for gallery previewing).
 */
export function renderSocialPresetMemeSvg(
  meme: SocialPostMeme,
  previewDefaults = false
): string {
  const tpl = getSocialMemeById(meme.meme_id) || SOCIAL_PRESET_MEMES[0];
  const topText =
    meme.top_text !== undefined
      ? meme.top_text
      : previewDefaults
        ? tpl.defaultTop
        : undefined;
  const bottomText =
    meme.bottom_text !== undefined
      ? meme.bottom_text
      : previewDefaults
        ? tpl.defaultBottom
        : undefined;
  const labels =
    meme.labels && meme.labels.length > 0
      ? meme.labels
      : previewDefaults
        ? tpl.defaultLabels
        : undefined;

  const baseSvg = tpl.render({ topText, bottomText, labels });
  const topKey = topText ? escSvg(topText.trim().toUpperCase().slice(0, 10)) : '';
  const botKey = bottomText ? escSvg(bottomText.trim().toUpperCase().slice(0, 10)) : '';
  const upperSvg = baseSvg.toUpperCase();
  const missingTop = Boolean(topKey) && !upperSvg.includes(topKey);
  const missingBot = Boolean(botKey) && !upperSvg.includes(botKey);

  if (!missingTop && !missingBot) return baseSvg;
  const overlay = renderImpactCaps(
    missingTop ? topText : undefined,
    missingBot ? bottomText : undefined
  );
  return baseSvg.replace(/<\/svg>\s*$/i, `${overlay}</svg>`);
}
