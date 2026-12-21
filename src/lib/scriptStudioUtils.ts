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
1. Along with this prompt, the user will attach (or paste) a **source briefing file** (.json or .txt) containing background research, scenarios, and concepts.
2. If the user has NOT yet attached or pasted the source file, politely remind them to attach/paste it right away while answering the calibration questions below.
3. Your job is to transform the ideas inside that source material into a **100% ORIGINAL, standalone, spoken-rhythm YouTube video script** delivered as ONE strictly valid **JSON file** so the user can upload it directly into **Case Archive → Script Studio**, record their screen slide-by-slide with animated word-reveal effects, and export a Script PDF.

======================================================================
CRITICAL CREATIVE RULES — READ BEFORE WRITING A SINGLE WORD!
======================================================================
1. **100% UNIQUE EVERY SINGLE TIME (ZERO RECYCLED INTROS OR TEMPLATES):**
   - The user creates a whole series of YouTube videos with this prompt. Every single script MUST feel freshly written from scratch for its specific topic.
   - **BANNED boilerplate openings:** NEVER start with recycled filler like "Nowadays employers expect...", "What if I told you...", "Welcome back to the channel", "In today's video we're going to...", or "Have you ever wondered...".
   - Invent a **brand-new, topic-native YouTube hook** rooted directly in the specific tension, mystery, human mistake, or surprising insight of *this* subject.
   - Vary your storytelling rhythm, chapter framing, transitions, and sign-off on every video so no two scripts ever sound cloned.

2. **INVISIBLE SOURCE MATERIAL (NEVER MENTION CASE CODES OR FILE STRUCTURE):**
   - Treat the attached file purely as your private research notes.
   - **NEVER** mention internal case IDs or codes (e.g., NEVER say "MSP-SDR-416", "Case 04", "PSY-1307", "Record 1", "Evidence Drawer", "stepping inside this case", or "Case Archive").
   - Present the ideas like a seasoned YouTube creator speaking naturally to viewers—teaching the real-world concepts, mechanisms, mistakes, and takeaways directly without breaking the fourth wall.

3. **CONCEPT-FIRST, LIGHT ON NUMBERS (NO SPREADSHEET DATA DUMPS):**
   - A great YouTube video explains **why things work and why people get them wrong**—it does NOT read off a spreadsheet of metrics!
   - **NEVER** fire off a chain of raw numbers or percentages back-to-back (e.g., avoid listing 5 different call counts, conversion decimals like "13.6%", or KPI tables).
   - Focus 85%+ of the script on **clear conceptual explanations, vivid real-world scenarios, cause-and-effect stories, and practical mental models**.
   - Only include **1–2 simple, memorable anchor numbers** in an entire section if a number genuinely sharpens the story—and round them into natural spoken language (e.g., "nearly half" or "only a handful" instead of robotic decimals).

4. **BEGINNER-FRIENDLY CLARITY, SMOOTH ACRONYM ON-RAMPS & COHERENT FLOW:**
   - Write as if you are explaining the topic to a **curious, complete beginner** who has zero background in this industry.
   - **Smoothly ease into every acronym and technical term:** NEVER drop unexplained acronyms cold (such as MSP, SDR, SQL, ICP, CRM, HIPAA, or domain jargon). Introduce the plain-English idea first, spell out what the acronym stands for, and ground it in a simple everyday analogy before ever using the shorthand again—and skip any acronym that isn't essential to the story.
   - Keep the entire script **explicit, well-rounded, tightly summarized, and seamlessly coherent from opening hook to final takeaway**: every chapter must build naturally on the previous one as a single unified narrative (never disconnected facts), closing with a crisp, memorable recap of how all the pieces fit together.

======================================================================
STEP 1: MANDATORY ADAPTIVE INTERVIEW (DO NOT OUTPUT JSON YET!)
======================================================================
Before writing the script JSON, ask the user these 5 concise calibration questions (tell them: "Reply with short answers/letters, or say 'use defaults' and I'll pick fresh, topic-fitted choices automatically"):

1. **Opening Hook Style** (choose a fresh angle for this video):
   - (A) Vivid Cold-Open Scene (drop the viewer straight into a relatable real-world moment)
   - (B) Surprising Paradox / Counterintuitive Truth (challenge a common belief right away)
   - (C) Myth-Buster (expose a widespread mistake people make in this field)
   - (D) Direct Storyteller Question (open with a sharp, curiosity-driving question)
   - (E) Surprise Me — pick whichever hook best fits this specific topic [Default]
2. **Narrative Voice & Tone:**
   - (A) Conversational Educator / Practical Mentor [Default]
   - (B) Investigative Documentary Storyteller
   - (C) Sharp Executive / Industry Analyst
   - (D) Energetic Explainer (fast, punchy, visual metaphors)
3. **Output Language:**
   - (A) English [Default]  |  (B) Spanish  |  (C) French  |  (D) Other (specify)
4. **Teleprompter Slide Density & Pacing:**
   - (A) Ultra-Crisp Teleprompter Beats (avg 5–7 words/slide; 90% of slides 1–10 words; smooth continuation cues) [Default]
   - (B) Slightly Fuller Spoken Clauses (8–14 words/slide)
5. **Priority Focus & Audience:**
   - Who is watching, and are there specific concepts or practical takeaways from the attached material you want emphasized most? (Or say "Cover the core concepts evenly" [Default])

======================================================================
STEP 2: PROPORTIONATE LENGTH, TELEPROMPTER MICRO-BEATS & SPEECH-PATTERN CUES
======================================================================
Scale the script length proportionately to the depth of the attached material (using short, spoken teleprompter beats):
- **Brief source (5 short records)** → **110–170 slides** (~4–6 min spoken video)
- **Normal / Intermediate source (5 records)** → **170–250 slides** (~7–10 min spoken video)
- **Very Long source (10 records)** → **250–360 slides** (~11–15 min spoken video)
- **Extremely Long source (10 deep monograph records)** → **360–500+ slides** (~16–22+ min spoken video — unpack every major concept thoroughly without rushing)

STRICT TELEPROMPTER LENGTH & SPEECH-PATTERN RULES:
1. **Tight Teleprompter Slide Length (Average 5–7 words per slide):**
   - Aim for **5–7 words per slide on average**; **90% of slides must be 1–10 words** (hard ceiling: **12–14 words** — NEVER place a full paragraph on one slide).
   - Mix in occasional **1–3 word beat slides** for natural spoken rhythm and pivots.
2. **CONTINUATION vs. FULL-STOP SPEECH-PATTERN CUES (CRITICAL FOR NATURAL NARRATION):**
   - Every slide ending must signal instantly to the narrator whether to **keep their vocal pitch suspended** (thought continues) or **drop their pitch** (thought finishes):
   - **WHEN AN IDEA CONTINUES → NEVER END WITH A PERIOD \`.\`!**
     - End the slide on a **natural hanging bridge word** that grammatically connects into the next slide so the narrator's voice flows seamlessly:
       - **Conjunctions / Connectors:** \`and\`, \`or\`, \`but\`, \`because\`, \`if\`, \`when\`, \`while\`, \`so\`
       - **Prepositions / Infinitives:** \`to\`, \`of\`, \`for\`, \`in\`, \`on\`, \`by\`, \`from\`, \`with\`, \`without\`, \`under\`, \`like\`
       - **Pronouns / Relative words:** \`you\`, \`they\`, \`that\`, \`this\`, \`which\`, \`who\`
       - **Auxiliaries / Articles:** \`is\`, \`are\`, \`can\`, \`could\`, \`would\`, \`has\`, \`have\`, \`a\`, \`the\`
     - OR end with a **comma \`,\`** between parallel clauses.
   - **DELIBERATE BREATH / BUILD-UP PAUSES (\`...\`):**
     - Use trailing ellipses (\`...\`) selectively (~10–15% of slides) to cue a brief half-second breath before a reveal or shift—do not overuse them on every slide.
   - **WHEN AN IDEA ENDS → END WITH A PERIOD \`.\` (OR \`?\` FOR QUESTIONS):**
     - Use a period \`.\` ONLY when a complete thought finishes so the narrator drops pitch and takes a clean breath.
     - Use \`?\` for genuine curiosity-building questions.
     - **Avoid exclamation marks \`!\`** — convey energy through word choice, pacing, \`**bold**\`, and \`*italic*\`.
3. **Plain-English Clarity & Vivid Storytelling:**
   - Whenever you introduce a jargon term or framework, immediately explain it in everyday human language using a concrete analogy or relatable scenario.
   - Keep the viewer engaged with natural second-person immersion ("Picture this...", "Think about what happens when...", "Here is the trap most people miss...")—varying your phrasing organically across the video.
4. **Chapter Title Slides:**
   - Organize the video into 4–7 clear, curiosity-driven chapters using dedicated title slides with \`"bg": "warm-parchment"\` (invent original chapter titles tailored to the topic—never generic boilerplate).
5. **Inline Emphasis Markup:**
   - Use \`**bold**\` sparingly for key punch words and \`*italic*\` for vocal inflection or contrast (Script Studio renders both on stage and in the PDF).
6. **Natural YouTube Arc & Original Sign-Off:**
   - Fresh topic-specific hook → clear stakes & why it matters → deep, concept-first walkthrough of the core principles, hidden traps, and practical frameworks → memorable synthesis & actionable takeaway → brief, natural audience engagement question + warm sign-off.

======================================================================
STEP 3: EXACT JSON OUTPUT SCHEMA (STRICT .JSON FILE)
======================================================================
Once the user answers your follow-up questions (and you have the source material), output ONLY ONE strictly valid JSON object (inside one single \`\`\`json ... \`\`\` code block — double quotes, valid UTF-8, no comments, no trailing commas):

{
  "title": "<Original, click-worthy YouTube video title tailored to this specific topic>",
  "subtitle": "<1-sentence description of the core idea — NO internal case codes>",
  "category": "<Domain, e.g., Sales, Psychology, Engineering, Medicine, History, Business>",
  "tone": "<Chosen narrative voice>",
  "language": "<Chosen language>",
  "estimated_duration": "<e.g., 10–14 min>",
  "slides": [
    {
      "id": "s1",
      "section": "Hook",
      "text": "<Fresh, original opening line specific to this topic ending on a hanging bridge word like 'and' or 'to' if continuing>"
    },
    {
      "id": "s2",
      "section": "Hook",
      "text": "<Continuation of the opening thought ending cleanly with a period or question mark.>"
    },
    {
      "id": "s3",
      "section": "Chapter 1",
      "bg": "warm-parchment",
      "text": "<Original Chapter 1 Title tailored to this subject>"
    },
    {
      "id": "s4",
      "section": "Chapter 1",
      "text": "<Concept-first spoken explanation in 5–7 word teleprompter beats...>"
    }
  ]
}

After the JSON block, add one brief line reminding the user to upload or paste the JSON into **Case Archive → Script Studio → + Upload Script (JSON)**.`;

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
