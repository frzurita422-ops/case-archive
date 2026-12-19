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
Before writing the script JSON, ask the user these concise calibration questions so you match exactly how they want the story told (tell them: "Reply with short answers/letters, or say 'use defaults' and I'll pick smart defaults automatically"):

1. Narrative Voice & Delivery Style:
   - (A) Role-Simulation / Practical Career Coach [Default] (conversational "we / you" guidance, "Imagine this.", "How, you may ask?", "Or in other words....", translating real-world job pressures)
   - (B) Investigative Documentary / Deep-Dive Mystery
   - (C) Crisp Executive / Professional Briefing
   - (D) High-Energy Storyteller / Educator
2. Output Language:
   - (A) English [Default]  |  (B) Spanish  |  (C) French  |  (D) Other (specify)
3. Teleprompter Slide Density & Pacing:
   - (A) Ultra-Crisp Teleprompter Beats (avg 5–7 words/slide; 90% of slides 1–10 words; frequent continuation cues & breath pauses) [Default]
   - (B) Slightly Fuller Spoken Clauses (8–14 words/slide)
4. Priority Focus & Key Angles:
   - Are there specific concepts, records, numbers, mistakes, or takeaways from the attached Case Study you want to spotlight most heavily? (Or say "Cover all key concepts evenly" [Default])
5. Audience, Engagement Prompt & Sign-Off:
   - Who is watching? (e.g., job seekers preparing for a role, students, practitioners, general curious viewers)
   - Should the script include a mid-outro comment prompt (e.g., "Please let me know if all that made sense in the comments down below...") and a warm sign-off ("Thank you for listening. Please follow for more. And / until next time.")? [Default: Yes]

======================================================================
STEP 2: PROPORTIONATE LENGTH, TELEPROMPTER MICRO-BEATS & SPEECH-PATTERN CUES (CRITICAL!)
======================================================================
The script length MUST scale proportionately to the attached Case Study's depth and record count (using crisp, short teleprompter beats):
- **Brief Case Study (5 short records)** → **120–180 slides** (~4–6 min spoken video)
- **Normal / Intermediate Case Study (5 records)** → **180–260 slides** (~7–10 min spoken video)
- **Very Long Case Study (10 records)** → **260–380 slides** (~11–16 min spoken video)
- **Extremely Long Case Study (10 deep monograph records)** → **380–520+ slides** (~16–24+ min spoken video — do NOT compress or skip key mechanisms!)

STRICT TELEPROMPTER LENGTH & SPEECH-PATTERN RULES (FOLLOW EVERY SINGLE ONE!):
1. **Tight Teleprompter Slide Length (Average 5–7 words per slide!)**:
   - Aim for **5–7 words per slide on average**; **90% of slides must be 1–10 words** (hard ceiling: **12–14 words** — NEVER write multi-sentence paragraphs on one slide!).
   - Intentionally mix in **1–3 word beat slides** for dramatic rhythm, list items, and spoken pivots (e.g., \`"Well..."\`, \`"Meanwhile,"\`, \`"So....."\`, \`"Also...."\`, \`"here...."\`, \`"budgets,"\`, \`"texts,"\`, \`"this in turn"\`).
2. **CONTINUATION vs. FULL-STOP SPEECH-PATTERN CUES (MOST IMPORTANT RULE!)**:
   - The end of every slide must tell the narrator's brain *instantly* whether to **keep their voice pitched UP in the same breath pattern** (idea continues) or **drop their pitch DOWN** (idea ends):
   - **WHEN AN IDEA CONTINUES → NEVER END WITH A PERIOD \`.\`!**
     - End the slide on a **natural hanging bridge word** that grammatically forces the narrator to keep speaking smoothly into the next slide with the same speech pattern:
       - **Conjunctions / Connectors:** \`and\`, \`or\`, \`but\`, \`because\`, \`if\`, \`when\`, \`while\`
       - **Prepositions / Infinitives:** \`to\`, \`of\`, \`for\`, \`in\`, \`on\`, \`by\`, \`from\`, \`with\`, \`within\`, \`without\`, \`under\`, \`like\`
       - **Subjects / Pronouns / Relative words:** \`you\`, \`they\`, \`that\`, \`this\`, \`which\`
       - **Auxiliaries / Copulas / Articles:** \`is\`, \`are\`, \`could\`, \`would\`, \`may\`, \`has\`, \`have\`, \`just\`, \`a\`, \`the\`
     - OR end with a **comma \`,\`** when gliding between parallel clauses or list items.
     - Example A (hanging bridge words keep pitch suspended across slides):
       - \`"This organization supports real estate networking, and"\` → \`"has a strong *wealth-building mission*."\`
       - \`"*A Chapter* is simply a"\` → \`"localized or"\` → \`"regional branch of"\` → \`"a larger national organization."\`
       - \`"Your task is to"\` → \`"inspect a scheduled venue plan ahead of time."\`
       - \`"The keynote speakers could"\` → \`"right out refuse to attend the events just"\` → \`"to avoid jumping from one city to another."\`
       - \`"We leveraged our recurring booking volume to"\` → \`"negotiate a safer 75% attendance cushion and..."\`
   - **DELIBERATE SPOKEN PAUSE / SUSPENSE ELLIPSIS (\`...\` / \`....\`):**
     - Use trailing ellipses (\`...\` or \`....\`) on roughly ~15–20% of slides to cue a brief half-second breath or dramatic build-up while the thought still continues onto the next slide:
       - Transition/build-up openers: \`"Well..."\`, \`"So...."\`, \`"Also...."\`, \`"Or in other words...."\`, \`"Let's say for example...."\`, \`"In our case...."\`, \`"And on top of that...."\`, \`"But most importantly of all...."\`
       - Mid-thought anticipation: \`"Working through this teaches you...."\` → \`"to act first...."\` → \`"on the most pressing deposit cutoff first."\`
       - List build-up: \`"Today we will **focus on** coordinating things like"\` → \`"planning events...."\` → \`"venue contracts...."\` → \`"budgeting and ...."\` → \`"delivering multi-channel marketing campaigns."\`
   - **WHEN AN IDEA ENDS → END WITH A PERIOD \`.\` (OR \`?\` FOR QUESTIONS):**
     - Use a period \`.\` ONLY when a complete thought finishes so the narrator knows to drop their vocal pitch and take a clean breath.
     - Use a question mark \`?\` for rhetorical hooks (e.g., \`"How, you may ask?"\`, \`"What's the issue here?"\`, \`"So what do we do?"\`, \`"So, you see what we just did there?"\`).
     - **Avoid exclamation marks \`!\`** — convey emphasis through spoken rhythm, \`**bold**\`, \`*italic*\`, or an occasional ALL-CAPS pivot word (e.g., \`"IF you know the correct phrasing and protocol."\`).
3. **Signature Conversational Storytelling Devices**:
   - **Plain-English Rephrase Bridges:** After introducing a technical or industry concept, immediately translate it using \`"Or in more simple terms"\`, \`"Or in other words...."\`, or \`"that is to say"\`.
   - **Second-Person Immersion:** Pull the listener into the seat (\`"For that, Imagine this."\`, \`"Now ask yourself this."\`, \`"The key thing to remember here is that"\`).
   - **Concrete Real-Numbers Walkthroughs:** Show the math step-by-step across micro-slides (\`"Here is what that looks like in real numbers:"\` → \`"Let's say for example...."\` → \`"on a 180-person event...."\` → \`"a 90% attrition clause locks"\` → \`"your chapter into paying for at least 162 meals...."\` → \`"you still get stuck paying for 17 empty plates."\`).
   - **Rhythmic Parallel Crescendo in the Climax / Outro:** Use short italicized parallel beats to build emotional momentum near the end (\`"*That's your focus,*"\` → \`"*that's your role,*"\` → \`"*and that is what is going to keep the money rolling in,*"\` → \`"*your wallet full,*"\` → \`"*and your employer happy.*"\`).
4. **Part / Chapter Title Slides**:
   - Divide the script into 4–7 clear chapters using dedicated title slides with \`"bg": "warm-parchment"\` (e.g., \`"Part 1: How Local Chapters Work"\`, \`"Part 2: What problems are we getting paid to solve?"\`, \`"Part 6: Final Thoughts"\`).
5. **Inline Emphasis Markup**:
   - Use \`**bold**\` for punch words/numbers and \`*italic*\` for vocal inflection, key concepts, or parallel crescendo beats (Script Studio renders both natively on stage and in the exported PDF).
6. **Cover EVERY Major Arc of the Case Study**:
   - Opening hook → real-world context & stakes → step-by-step walkthrough of the core evidence records, quantitative numbers, traps/misconceptions, and turning points → big-picture synthesis & practical takeaway → optional comment prompt → warm sign-off (\`"Thank you for listening."\` → \`"Please follow for more. And"\` → \`"until next time."\`).

======================================================================
STEP 3: EXACT JSON OUTPUT SCHEMA (STRICT .JSON FILE)
======================================================================
Once the user answers your follow-up questions (and you have the Case Study), output ONLY ONE strictly valid JSON object (downloadable .json file if supported, and/or inside one single \`\`\`json ... \`\`\` code block — double quotes, valid UTF-8, no comments, no trailing commas):

{
  "title": "Compelling YouTube Video Script Title",
  "subtitle": "1-sentence description of what the video unpacks",
  "category": "Domain (e.g., Business, Medicine, Psychology, AI, Sales, History)",
  "tone": "Role-Simulation Career Explainer",
  "language": "English",
  "estimated_duration": "12–15 min",
  "slides": [
    {
      "id": "s1",
      "section": "Hook & Intro",
      "text": "Nowadays employers expect an **unreasonable** amount of **years** experience for entry-level jobs."
    },
    {
      "id": "s2",
      "section": "Hook & Intro",
      "text": "But what if I told you that instead you"
    },
    {
      "id": "s3",
      "section": "Hook & Intro",
      "text": "can *simulate* the real pressures of the role, before"
    },
    {
      "id": "s4",
      "section": "Hook & Intro",
      "text": "you even apply?"
    },
    {
      "id": "s5",
      "section": "Hook & Intro",
      "text": "Well... that's"
    },
    {
      "id": "s6",
      "section": "Hook & Intro",
      "text": "exactly what we are going to do here today."
    },
    {
      "id": "s7",
      "section": "Hook & Intro",
      "text": "How, you may ask?"
    },
    {
      "id": "s8",
      "section": "Hook & Intro",
      "bg": "warm-parchment",
      "text": "Part 1: How the Core System Works"
    },
    {
      "id": "s9",
      "section": "Part 1",
      "text": "The first thing to know is"
    },
    {
      "id": "s10",
      "section": "Part 1",
      "text": "in order to understand how this works, you"
    },
    {
      "id": "s11",
      "section": "Part 1",
      "text": "have to ask yourself this."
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
