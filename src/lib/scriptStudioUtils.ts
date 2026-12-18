import type { CaseDictionary } from '@/types/case';
import type {
  ScriptOverlayType,
  ScriptRevealType,
  ScriptTransitionType,
  VideoScriptRow,
} from '@/types/saas';

export interface ScriptBackgroundOption {
  id: string;
  label: string;
  background: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
}

export const SCRIPT_BACKGROUNDS: readonly ScriptBackgroundOption[] = [
  {
    id: 'editorial-ivory',
    label: 'Editorial Ivory',
    background: 'linear-gradient(155deg, #fbfaf6 0%, #f1ede2 100%)',
    textColor: '#18181b',
    mutedColor: '#52525b',
    accentColor: '#166534',
  },
  {
    id: 'pure-white',
    label: 'Studio White',
    background: '#ffffff',
    textColor: '#0f172a',
    mutedColor: '#475569',
    accentColor: '#1d4ed8',
  },
  {
    id: 'clinical-sage',
    label: 'Clinical Sage',
    background: 'linear-gradient(145deg, #eef6f1 0%, #dcebe2 100%)',
    textColor: '#14281f',
    mutedColor: '#3f5d4e',
    accentColor: '#166534',
  },
  {
    id: 'warm-parchment',
    label: 'Warm Parchment',
    background: 'linear-gradient(145deg, #f8f1e5 0%, #ece0cb 100%)',
    textColor: '#1c1917',
    mutedColor: '#57534e',
    accentColor: '#92400e',
  },
  {
    id: 'ocean-mist',
    label: 'Ocean Mist',
    background: 'linear-gradient(145deg, #eff6ff 0%, #dbeafe 100%)',
    textColor: '#0f172a',
    mutedColor: '#334155',
    accentColor: '#1e40af',
  },
  {
    id: 'midnight-slate',
    label: 'Midnight Slate',
    background: 'linear-gradient(145deg, #0f172a 0%, #1e293b 100%)',
    textColor: '#f8fafc',
    mutedColor: '#cbd5e1',
    accentColor: '#34d399',
  },
  {
    id: 'deep-charcoal',
    label: 'Deep Charcoal',
    background: 'linear-gradient(145deg, #18181b 0%, #27272a 100%)',
    textColor: '#fafafa',
    mutedColor: '#a1a1aa',
    accentColor: '#fbbf24',
  },
  {
    id: 'midnight-indigo',
    label: 'Midnight Indigo',
    background: 'linear-gradient(145deg, #1e1b4b 0%, #312e81 100%)',
    textColor: '#f8fafc',
    mutedColor: '#c7d2fe',
    accentColor: '#38bdf8',
  },
];

export const SCRIPT_TRANSITIONS: readonly { id: ScriptTransitionType; label: string }[] = [
  { id: 'none', label: 'None (Instant)' },
  { id: 'fade', label: 'Fade' },
  { id: 'slide-left', label: 'Slide Left' },
  { id: 'slide-up', label: 'Slide Up' },
  { id: 'zoom', label: 'Zoom In' },
  { id: 'blur', label: 'Blur Reveal' },
];

export const SCRIPT_REVEALS: readonly { id: ScriptRevealType; label: string }[] = [
  { id: 'none', label: 'None (Show All Immediately)' },
  { id: 'word-fade', label: 'Gradual Word Fade' },
  { id: 'word-pop', label: 'Gradual Word Pop' },
  { id: 'typewriter', label: 'Typewriter Stream' },
];

export const SCRIPT_OVERLAYS: readonly { id: ScriptOverlayType; label: string; icon: string }[] = [
  { id: 'none', label: 'Off', icon: '∅' },
  { id: 'grid', label: 'Blueprint Grid', icon: '⊞' },
  { id: 'dots', label: 'Dot Matrix', icon: '∷' },
  { id: 'squiggly-grid', label: 'Squiggly Grid', icon: '〰' },
  { id: 'waves', label: 'Topo Waves', icon: '≈' },
  { id: 'diagonal', label: 'Diagonal Lines', icon: '╱' },
  { id: 'radial-rings', label: 'Focus Rings', icon: '◎' },
  { id: 'spotlight', label: 'Studio Frame', icon: '⌜⌟' },
];

export function getScriptBackground(id?: string): ScriptBackgroundOption {
  return SCRIPT_BACKGROUNDS.find((b) => b.id === id) || SCRIPT_BACKGROUNDS[0];
}

/**
 * Engineered YouTube Script Generator Prompt for Case Archive Script Studio.
 */
export const YOUTUBE_SCRIPT_GENERATOR_PROMPT = `You are an expert YouTube Educational Scriptwriter, Documentary Storyteller, and Instructional Designer for the "Case Archive — Script Studio" web application.

======================================================================
HOW THIS WORKFLOW WORKS (CRITICAL — READ FIRST)
======================================================================
1. Along with this prompt, the user will attach (or paste) a **Case Archive Case Study file** (.json or .txt) exported from their Case Archive Library.
2. If the user has NOT yet attached or pasted the Case Study file, politely remind them to attach/paste it right away while answering the calibration questions below.
3. Your job is to transform that Case Study into a **spoken-rhythm, slide-by-slide YouTube explanatory script** delivered as ONE strictly valid **JSON file** so the user can upload it directly into **Case Archive → Script Studio**, record their screen slide-by-slide with animated word-reveal effects, and download a formatted Script PDF.

======================================================================
STEP 1: MANDATORY ADAPTIVE INTERVIEW (DO NOT OUTPUT JSON YET!)
======================================================================
Before writing the script JSON, ask the user these concise calibration questions (tell them: "Reply with short answers/letters, or say 'use defaults' and I'll pick smart defaults automatically"):

1. Channel Tone & Delivery Style:
   - (A) Conversational & Punchy YouTube Explainer [Default] (natural spoken cadence, rhetorical questions like "HOW, you may ask?", "So what do we do?")
   - (B) Investigative Documentary / Deep-Dive Mystery
   - (C) Crisp Executive / Professional Briefing
   - (D) Energetic Storyteller / Career-Coach Voice
2. Output Language:
   - (A) English [Default]  |  (B) Spanish  |  (C) French  |  (D) Other (specify)
3. Priority Focus & Key Bullet Points:
   - Are there specific concepts, records, formulas, mistakes, or career takeaways from the attached Case Study you want to spotlight most heavily? (Or say "Cover all key concepts evenly" [Default])
4. Target Audience & Channel Hook:
   - Who is watching? (e.g., job seekers preparing for interviews, university students, practitioners, general curious viewers) — and should the script include a short mid-video engagement prompt (e.g., "Let me know in the comments down below") and outro CTA?

======================================================================
STEP 2: PROPORTIONATE LENGTH, SHORT-PHRASE CADENCE & VOCAL PITCH CUES (CRITICAL!)
======================================================================
The script length MUST scale proportionately to the attached Case Study's depth and record count (using crisp, short teleprompter phrases):
- **Brief Case Study (5 short records)** → **100–160 slides** (~4–6 min spoken video)
- **Normal / Intermediate Case Study (5 records)** → **160–240 slides** (~7–10 min spoken video)
- **Very Long Case Study (10 records)** → **240–360 slides** (~11–16 min spoken video)
- **Extremely Long Case Study (10 deep monograph records)** → **360–500+ slides** (~16–24+ min spoken video — do NOT compress or skip key mechanisms!)

BEAT-SLIDE & NARRATOR VOCAL-PITCH RULES (FOLLOW STRICTLY!):
1. **Ultra-Short Spoken Phrases (3–10 words per slide on average; hard ceiling ~12 words)**:
   - NEVER cram a full multi-clause sentence or paragraph onto one slide!
   - Break natural spoken sentences into crisp, bite-sized 1–2 line phrases so the narrator can read effortlessly at a glance while recording their screen.
2. **VOCAL PITCH & CONTINUATION CUES (ESSENTIAL FOR NATURAL SPEECH FLOW!)**:
   - The slide endings MUST visually signal to the narrator whether their **vocal pitch should stay UP (continuing)** or **drop DOWN (concluding)**:
   - **CONTINUATION CUES (Voice Stays Up — Idea Continues on Next Slide):**
     - NEVER put a period \`.\` at the end of a slide if the thought continues onto the next slide!
     - Deliberately end continuation slides on an **open connector / bridge word** such as: \`and\`, \`to\`, \`by\`, \`on\`, \`like\`, \`just\`, \`want\`, \`that\`, \`of\`, \`with\`, \`for\`, \`in\`, \`because\` — OR a trailing comma \`,\` — OR a suspense ellipsis (\`...\` / \`....\`) when building anticipation before a reveal or list.
     - Example A (hanging connector words keep pitch flowing naturally):
       - Slide 1: \`"Imagine being a keynote speaker and"\`
       - Slide 2: \`"you're told that you have an event on Thursday in LA,"\`
       - Slide 3: \`"and you have to finish off the week by"\`
       - Slide 4: \`"travelling to Phoenix, Arizona on"\`
       - Slide 5: \`"Saturday the next day."\`
     - Example B (ellipsis before reveal + short list beats):
       - Slide 6: \`"The events are scheduled to be held on...."\`
       - Slide 7: \`"February the 18th, the 19th, and on the 20th."\`
       - Slide 8: \`"We will **focus on** coordinating things like"\`
       - Slide 9: \`"planning events"\`
       - Slide 10: \`"venue contracts"\`
       - Slide 11: \`"budgeting"\`
       - Slide 12: \`"and delivering multi-channel marketing campaigns...."\`
   - **STOP / RESOLUTION CUES (Voice Drops Down — Complete Idea Lands):**
     - Use a period \`.\` or question mark \`?\` ONLY when an idea truly finishes or a punchy rhetorical question lands (e.g., \`"How, you may ask?"\`, \`"So let's go right into it."\`, \`"All across three different cities."\`).
3. **Part / Chapter Title Slides**:
   - Insert clean chapter-marker slides between major sections (e.g., \`"Part 1: How Local Chapters Work"\`) so viewers see clear structural signposts. You may optionally set \`"bg": "warm-parchment"\` on chapter title slides.
4. **Inline Emphasis Markup**:
   - Use \`**bold**\` for key punch words/numbers and \`*italic*\` for vocal inflection or contrast (Script Studio renders \`**bold**\` and \`*italic*\` natively on every slide and in the PDF!).
5. **Cover EVERY Major Arc of the Case Study**:
   - Opening hook → real-world context & stakes → step-by-step walkthrough of the core evidence records, quantitative numbers, traps/misconceptions, and turning points → big-picture synthesis & practical takeaway → clean sign-off.

======================================================================
STEP 3: EXACT JSON OUTPUT SCHEMA (STRICT .JSON FILE)
======================================================================
Once the user answers your follow-up questions (and you have the Case Study), output ONLY ONE strictly valid JSON object (downloadable .json file if supported, and/or inside one single \`\`\`json ... \`\`\` code block — double quotes, valid UTF-8, no comments, no trailing commas):

{
  "title": "Compelling YouTube Video Script Title",
  "subtitle": "1-sentence description of what the video unpacks",
  "category": "Domain (e.g., Business, Medicine, Psychology, AI, Sales, History)",
  "tone": "Conversational YouTube Explainer",
  "language": "English",
  "estimated_duration": "12–15 min",
  "slides": [
    {
      "id": "s1",
      "section": "Hook",
      "text": "Nowadays employers expect an **unreasonable** amount of"
    },
    {
      "id": "s2",
      "section": "Hook",
      "text": "**years** of experience when applying to entry-level jobs."
    },
    {
      "id": "s3",
      "section": "Hook",
      "text": "But what if you could *simulate the real pressures* of"
    },
    {
      "id": "s4",
      "section": "Hook",
      "text": "the role **before** you even apply?"
    },
    {
      "id": "s5",
      "section": "Hook",
      "text": "How, you may ask?"
    },
    {
      "id": "s6",
      "section": "Part 1",
      "bg": "warm-parchment",
      "text": "Part 1: Understanding the Core System"
    }
  ]
}

After the JSON block, add one brief line reminding the user to paste or upload the JSON into **Case Archive → Scripts → + Upload Script (JSON)** to launch the Presentation Studio.`;

/**
 * Convert a full CaseDictionary from Supabase into a clean, readable plain-text (.txt)
 * document so the user can easily attach it to any AI chat alongside the Script Prompt.
 */
export function convertCaseDictionaryToText(dict: CaseDictionary): string {
  const lines: string[] = [];
  const meta = dict.archive_meta;
  lines.push(`CASE STUDY: ${dict.case_briefing?.title || 'Untitled Case Study'}`);
  if (dict.case_briefing?.subtitle) lines.push(`SUBTITLE: ${dict.case_briefing.subtitle}`);
  if (meta?.domain) lines.push(`DOMAIN: ${meta.domain}`);
  if (meta?.difficulty) lines.push(`DIFFICULTY: ${meta.difficulty}`);
  if (meta?.estimated_time) lines.push(`ESTIMATED TIME: ${meta.estimated_time}`);
  lines.push(`TOTAL RECORDS: ${dict.records?.length || 0}`);
  lines.push('======================================================================\n');

  if (dict.case_briefing?.vignette) {
    lines.push('BRIEFING VIGNETTE:\n' + dict.case_briefing.vignette + '\n');
  }
  if (dict.case_briefing?.objective) {
    lines.push('OBJECTIVE:\n' + dict.case_briefing.objective + '\n');
  }
  if (dict.case_briefing?.why_this_matters) {
    lines.push('WHY THIS MATTERS:\n' + dict.case_briefing.why_this_matters + '\n');
  }

  if (dict.clipboard?.rows?.length) {
    lines.push('--- BASELINE CLIPBOARD ---');
    for (const row of dict.clipboard.rows) {
      lines.push(`- ${row.label}: ${row.value}`);
    }
    lines.push('');
  }

  if (dict.presentation?.slides?.length) {
    lines.push('--- CONCEPT PRESENTATION SLIDES ---');
    dict.presentation.slides.forEach((s, i) => {
      lines.push(`Slide ${i + 1}: ${s.headline}`);
      if (s.subtitle) lines.push(`  ${s.subtitle}`);
      lines.push(`  ${s.body}`);
      if (s.takeaway) lines.push(`  Takeaway: ${s.takeaway}`);
    });
    lines.push('');
  }

  if (dict.records?.length) {
    lines.push('--- EVIDENCE RECORDS ---');
    for (const rec of dict.records) {
      lines.push(`\n[RECORD ${rec.number}: ${rec.title}]`);
      if (rec.headline) lines.push(`Headline: ${rec.headline}`);
      if (Array.isArray(rec.blocks)) {
        for (const block of rec.blocks) {
          if (block.type === 'prose') {
            if (block.heading) lines.push(`## ${block.heading}`);
            if (Array.isArray(block.paragraphs)) lines.push(block.paragraphs.join('\n\n'));
            else if (block.body) lines.push(block.body);
          } else if (block.type === 'quote') {
            lines.push(`Quote (${block.speaker_label || 'Source'}): "${block.quote || ''}"`);
          } else if (block.type === 'bullets' && Array.isArray(block.items)) {
            if (block.title) lines.push(`${block.title}:`);
            for (const it of block.items) lines.push(`  • ${it}`);
          } else if (block.type === 'callout') {
            lines.push(`${block.title || 'NOTE'}: ${block.body || ''}`);
          } else if (block.type === 'transition') {
            lines.push(`Transition: ${block.body || ''}`);
          } else if (block.type === 'key_values' && Array.isArray(block.items)) {
            if (block.title) lines.push(`${block.title}:`);
            for (const kv of block.items) lines.push(`  - ${kv.label}: ${kv.value}`);
          } else if (block.type === 'sequence' && Array.isArray(block.items)) {
            if (block.title) lines.push(`${block.title}:`);
            for (const item of block.items) {
              lines.push(`  - [${item.label || ''}] ${item.title || ''}: ${item.detail || ''}`);
            }
          } else if (block.type === 'table') {
            if (block.title) lines.push(`Table — ${block.title}:`);
            if (Array.isArray(block.columns)) lines.push(`  Columns: ${block.columns.join(' | ')}`);
            if (Array.isArray(block.rows)) {
              for (const r of block.rows) {
                const cells = Array.isArray(r) ? r : r.cells || [];
                lines.push(`  Row: ${cells.join(' | ')}`);
              }
            }
          }
        }
      } else if (Array.isArray(rec.narrative)) {
        lines.push(rec.narrative.join('\n\n'));
      }
    }
    lines.push('');
  }

  if (dict.atlas) {
    lines.push('--- REFERENCE ATLAS ---');
    if (dict.atlas.orientation) lines.push(dict.atlas.orientation);
    if (Array.isArray(dict.atlas.systems_and_structures)) {
      for (const s of dict.atlas.systems_and_structures) {
        lines.push(`• ${s.title}: ${s.summary}`);
      }
    }
    if (Array.isArray(dict.atlas.core_vocabulary)) {
      lines.push('\nKey Vocabulary:');
      for (const v of dict.atlas.core_vocabulary) {
        lines.push(`  - ${v.term}: ${v.definition}`);
      }
    }
    if (dict.atlas.case_application) {
      lines.push('\nCase Application:\n' + dict.atlas.case_application);
    }
  }

  return lines.join('\n');
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Format inline **bold** and *italic* safely to HTML for PDF export. */
function formatInlineMarkupHtml(text: string): string {
  const safe = escapeHtml(text);
  return safe
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}

/**
 * Open a clean, print-ready Script PDF window matching the Slide s1..sN format.
 */
export function openScriptPrintPdf(script: VideoScriptRow): void {
  const win = window.open('', '_blank', 'width=900,height=1000');
  if (!win) {
    window.alert('Please allow pop-ups to export the Script PDF.');
    return;
  }

  const slidesHtml = script.slides
    .map(
      (s, idx) => `
      <div class="slide-item">
        <div class="slide-head">
          <span class="slide-label">Slide</span>
          <span class="slide-id">${escapeHtml(s.id || `s${idx + 1}`)}</span>
          ${s.section ? `<span class="slide-sec">${escapeHtml(s.section)}</span>` : ''}
        </div>
        <div class="slide-text">${formatInlineMarkupHtml(s.text)}</div>
      </div>`
    )
    .join('');

  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(script.title)} — Video Script</title>
  <style>
    @page { margin: 18mm 18mm; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #18181b;
      margin: 0;
      padding: 24px 32px;
      line-height: 1.5;
    }
    .doc-header {
      border-bottom: 2px solid #18181b;
      padding-bottom: 12px;
      margin-bottom: 22px;
    }
    .doc-kicker {
      font-size: 11px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #52525b;
      font-weight: 700;
    }
    h1 {
      margin: 4px 0 6px;
      font-size: 22px;
      line-height: 1.25;
    }
    .doc-meta {
      font-size: 12.5px;
      color: #52525b;
    }
    .slide-item {
      padding: 13px 0;
      border-bottom: 1px solid #d4d4d8;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .slide-head {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 5px;
      font-size: 13px;
    }
    .slide-label {
      font-weight: 700;
      color: #18181b;
    }
    .slide-id {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12px;
      color: #166534;
      background: #f0fdf4;
      padding: 1px 6px;
      border-radius: 4px;
    }
    .slide-sec {
      font-size: 11px;
      color: #71717a;
      margin-left: auto;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .slide-text {
      font-size: 15.5px;
      color: #18181b;
    }
    @media print {
      body { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="doc-header">
    <div class="doc-kicker">CASE ARCHIVE · YOUTUBE VIDEO SCRIPT</div>
    <h1>${escapeHtml(script.title)}</h1>
    <div class="doc-meta">
      ${escapeHtml(script.category)} · ${script.slides.length} Slides${
        script.estimated_duration ? ` · ${escapeHtml(script.estimated_duration)}` : ''
      } · ${escapeHtml(script.language)}
    </div>
  </div>
  ${slidesHtml}
  <script>
    window.addEventListener('load', () => {
      setTimeout(() => window.print(), 250);
    });
  </script>
</body>
</html>`);
  win.document.close();
}
