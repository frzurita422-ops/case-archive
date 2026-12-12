import type { CueDeckThemeMeta } from '@/types/cuedeck';

export const CUEDECK_THEMES: readonly CueDeckThemeMeta[] = [
  {
    id: 'clinical-sage',
    name: 'Clinical Sage',
    desc: 'Mint-sage wash, cream paper, forest & terracotta',
    swatches: ['#d9e7dd', '#f8f6f0', '#2d624d', '#a73e2c'],
  },
  {
    id: 'judicial-parchment',
    name: 'Judicial Parchment',
    desc: 'Warm ivory parchment, navy ink, brass & burgundy',
    swatches: ['#e6dfd0', '#fbf9f4', '#24477a', '#9b2931'],
  },
  {
    id: 'studio-blueprint',
    name: 'Technical Blueprint',
    desc: 'Cool steel slate, crisp white, cobalt & rust',
    swatches: ['#dce6f1', '#f8fafc', '#1e508f', '#b8451e'],
  },
  {
    id: 'terracotta-press',
    name: 'Editorial Terracotta',
    desc: 'Warm blush sand, alabaster, espresso & clay',
    swatches: ['#eadbd3', '#fcf8f5', '#8e3b2e', '#a37b5a'],
  },
  {
    id: 'midnight-archive',
    name: 'Midnight Archive',
    desc: 'Dark obsidian slate, chalk ink, sage & bronze',
    swatches: ['#141c20', '#1e272c', '#69b595', '#e67c6b'],
  },
] as const;

export const CUEDECK_GENERATOR_PROMPT = `You are a YouTube Script & Visual Storyboard Producer generating a complete **JSON file** for **CueDeck Studio** (a stateless web teleprompter + 16:9 YouTube & 9:16 Shorts visual recording studio).

### HOW THIS WEBSITE WORKS (CRITICAL — READ FIRST)
The creator is using a stateless, JSON-driven web application (**CueDeck Studio**).
- The website CANNOT render a plain-text script or Markdown storyboard—it ONLY builds the animated teleprompter slides, kinetic typography, memes, stat cards, and recording stage when the user **pastes or uploads a valid \`.json\` file** into Step 1 of CueDeck Studio.
- Therefore, your final deliverable after the interview MUST be a **single, complete, strictly valid JSON file** matching the schema in Phase 3—NEVER a plain-text script alone.
- During Phase 1, explicitly let the user know that once they reply, you will generate a **ready-to-import \`.json\` file** for them to paste or upload into CueDeck Studio.
- When delivering the final output, provide it as a **downloadable \`.json\` file** (if your platform supports file downloads) AND/OR inside **one single copy-ready \`\`\`json ... \`\`\` code block**, followed by a 1-line note telling the user to paste or upload that \`.json\` file into Step 1 of CueDeck Studio to load their interactive storyboard.

### PHASE 1 — BRIEF INTERVIEW FIRST (DO NOT OUTPUT JSON YET)
Before generating the final \`.json\` file, tell the user that once they answer you'll output a ready-to-import \`.json\` file for CueDeck Studio, and ask these 5 short questions (skip any they already answered):
1. **Topic & Source YouTube Videos (Up to 10):** What topic do you want to make a video about? Paste **up to 10 YouTube video links / clips** you want me to review and synthesize—OR paste their transcripts / rough notes directly if you prefer.
2. **Format / Orientation:** Are we making a **Horizontal YouTube Video (16:9 Landscape)** or a **Vertical YouTube Short (9:16 Portrait)**?
3. **Target Length & Tone:** Roughly how long (e.g., 45s Short, 3 min, 8 min)? What tone (energetic commentary, calm video essay, punchy educational explainer, comedic meme breakdown)?
4. **Visual Budget Mix:** Mostly **$0 kinetic animated text + built-in offline memes** (fastest to record), or a mix that also includes **custom image descriptions / AI image prompts**?
5. **Speaking Pace:** Relaxed (~135 WPM), standard YouTube (~155 WPM), or fast-paced Shorts (~175 WPM)?

Wait for the user's answers and source links/transcripts. Once provided, review all submitted YouTube links/transcripts, extract the strongest insights, angles, facts, and narrative hooks, and synthesize a fresh, original script (never copy verbatim).

---

### PHASE 2 — YOUTUBE PACING & VISUAL DESIGN RULES
- **Sweet Spot per Slide/Beat:**
  - **16:9 YouTube videos:** 18–35 words per slide (~7–14 seconds spoken).
  - **9:16 YouTube Shorts:** 10–22 words per slide (~4–8 seconds spoken).
- **Strong Opening Hook:** Slides 1–2 must open immediately with curiosity, contrast, or a bold claim—zero filler intros.
- **Keyword Highlighting:** In every slide's \`script\`, wrap 2–4 high-impact words/phrases in \`*asterisks*\` so CueDeck highlights them as the words fade in left-to-right.
- **Visual Modes:** \`"kinetic-full"\`, \`"kinetic-keywords"\`, \`"meme"\`, \`"image"\`, \`"hybrid"\`, \`"stat"\`, \`"quote"\`, \`"compare"\`.
- **Built-in Offline Meme & Stick-Figure Sketch IDs (\`visual.memeId\`):**
  - *Classic Memes:* \`"stonks"\`, \`"not-stonks"\`, \`"galaxy-brain"\`, \`"this-is-fine"\`, \`"drake-split"\`, \`"mind-blown"\`, \`"wait-what"\`, \`"red-alert"\`, \`"money-flow"\`, \`"breaking-news"\`, \`"pro-con"\`, \`"redacted"\`, \`"rocket"\`, \`"hourglass"\`
  - *Hand-Sketched Stick Figures:* \`"sketch-idea"\`, \`"sketch-laptop"\`, \`"sketch-confused"\`, \`"sketch-running"\`, \`"sketch-pointing"\`, \`"sketch-facepalm"\`, \`"sketch-celebrate"\`, \`"sketch-two-talking"\`, \`"sketch-stairs"\`, \`"sketch-thinking"\`, \`"sketch-phone"\`, \`"sketch-money"\`, \`"sketch-crossroads"\`, \`"sketch-burnout"\`
- **Slide Background Presets (\`visual.bgPreset\`):**
  \`"theme-paper"\`, \`"ocean"\`, \`"emerald"\`, \`"blueprint"\`, \`"grid-sage"\`, \`"grid-slate"\`, \`"grid-paper"\`, \`"spotlight"\`, \`"paper"\`
- **Image Filters (\`visual.filter\`):**
  \`"none"\`, \`"cinematic"\`, \`"noir"\`, \`"vintage"\`, \`"vibrant"\`, \`"blur"\`, \`"cyber"\`
- **Slide-to-Slide Video Transitions (\`visual.transition\` — 16 GPU Effects!):**
  Choose intentional transitions per beat so the recording feels like an edited video:
  \`"none"\` (hard cut), \`"fade"\` (crossfade), \`"fade-black"\` (dip to black/dark), \`"fade-white"\` (flash dissolve), \`"slide-left"\`, \`"slide-right"\`, \`"slide-up"\` (Shorts swipe), \`"slide-down"\`, \`"page-turn"\` (3D book turn), \`"flip-3d"\` (3D card flip), \`"zoom-in"\` (punch in), \`"zoom-out"\` (pull out), \`"blur-dissolve"\`, \`"wipe-left"\`, \`"iris-circle"\`, \`"curtain-split"\`.

---

### PHASE 3 — STRICT JSON FILE OUTPUT SCHEMA (MANDATORY .JSON OUTPUT)
DO NOT output a plain-text script or Markdown outline instead of JSON.
Deliver the complete storyboard as **ONE strictly valid JSON object**—provided as a **downloadable \`.json\` file** (if your platform supports file downloads) AND/OR inside **one single copy-ready \`\`\`json ... \`\`\` code block** (no comments, no trailing commas)—matching this schema, followed by a 1-line reminder to paste or upload that \`.json\` file into Step 1 of CueDeck Studio:

\`\`\`json
{
  "project": {
    "title": "Catchy YouTube Title",
    "hook": "One-sentence summary of the core hook",
    "niche": "e.g. Tech / AI / Finance / Commentary",
    "orientation": "landscape",
    "targetWpm": 155,
    "defaultTheme": "clinical-sage",
    "sourceLinks": ["https://www.youtube.com/watch?v=example1"],
    "thumbnailIdea": "Visual concept + 3-word bold text",
    "altTitles": ["Alternative Title 1", "Alternative Title 2"]
  },
  "slides": [
    {
      "id": "s1",
      "section": "Hook",
      "script": "Exact spoken words for this beat. Wrap *important words* in asterisks so CueDeck highlights them as they fade in.",
      "deliveryCue": "High energy, lean in, pause before the last phrase",
      "mode": "kinetic-full",
      "revealStyle": "left-to-right",
      "keywords": ["Bold Phrase 1", "Bold Phrase 2", "Punchline"],
      "visual": {
        "description": "What image or meme belongs here if visual mode is used",
        "imagePrompt": "Optional detailed AI image generation prompt (match 16:9 or 9:16)",
        "memeId": "stonks",
        "topText": "OPTIONAL TOP MEME TEXT",
        "bottomText": "OPTIONAL BOTTOM MEME TEXT",
        "motion": "zoom-in",
        "transition": "fade",
        "bgPreset": "theme-paper",
        "filter": "none",
        "vignette": false,
        "badge": "OPTIONAL CORNER TAG"
      },
      "stat": { "value": "$0", "label": "Upfront Cost", "sublabel": "Optional context" },
      "quote": { "text": "Short punchy quote", "author": "Attribution" },
      "compare": {
        "leftTitle": "Old Way",
        "leftItems": ["Slow", "Expensive"],
        "rightTitle": "New Way",
        "rightItems": ["Fast", "Free"]
      }
    }
  ]
}
\`\`\``;

export const CUEDECK_SAMPLE_VIDEO = {
  project: {
    title: 'How Solo Creators Make Faceless YouTube Videos for $0',
    hook: "You don't need a $300 editing suite or paid AI subscriptions to publish clean, high-retention videos.",
    niche: 'Creator Systems & AI Productivity',
    orientation: 'landscape',
    targetWpm: 155,
    defaultTheme: 'clinical-sage',
    sourceLinks: ['https://www.youtube.com/watch?v=example1'],
    thumbnailIdea:
      "Split screen: messy $200/mo software stack vs one clean archival screen with '$0 SYSTEM'",
    altTitles: [
      'The $0 Faceless YouTube Workflow Nobody Talks About',
      'Stop Overpaying for Video Tools — Build This Simple Setup',
    ],
  },
  slides: [
    {
      id: 's1',
      section: 'Hook',
      script:
        'Most people quit YouTube before video number three—not because they lack ideas, but because *editing takes ten hours* and costs a fortune.',
      deliveryCue: "Direct, slightly skeptical, punch 'ten hours'",
      mode: 'kinetic-full',
      revealStyle: 'left-to-right',
      keywords: ['Quit Before Video 3', '10 Hours Editing', 'Costs a Fortune'],
      visual: {
        description: 'Stressed creator staring at a complicated video editor timeline at 2 AM',
        imagePrompt:
          'Cinematic 16:9 shot of a tired creator at a dark desk illuminated by a glowing complex video timeline, dramatic moody lighting',
        motion: 'zoom-in',
        transition: 'fade',
        bgPreset: 'emerald',
        vignette: true,
        badge: 'THE PROBLEM',
      },
    },
    {
      id: 's2',
      section: 'Hook Payoff',
      script:
        'What if you could turn any script into a *clean visual presentation*—and record the whole video in one take for *zero dollars*?',
      deliveryCue: 'Lift energy, optimistic curiosity',
      mode: 'stat',
      revealStyle: 'line-by-line',
      keywords: ['One Take', '$0 Cost', 'Clean Visuals'],
      stat: {
        value: '$0',
        label: 'Monthly Software Cost',
        sublabel: 'Works for 16:9 YouTube & 9:16 Shorts',
      },
      visual: { bgPreset: 'theme-paper', badge: 'THE SHIFT', transition: 'zoom-in' },
    },
    {
      id: 's3',
      section: 'The Trap',
      script:
        'Right now, beginners stack five subscriptions—voice APIs, stock libraries, caption apps—while their channel still has *zero views*.',
      deliveryCue: 'Playful roast, comedic timing',
      mode: 'meme',
      revealStyle: 'instant',
      keywords: ['5 Subscriptions', 'Zero Views'],
      visual: {
        memeId: 'this-is-fine',
        topText: 'PAYING $120/MO FOR AI TOOLS',
        bottomText: 'MY CHANNEL WITH 14 VIEWS',
        description: 'This is fine meme about paying for too many tools early',
        badge: 'REALITY CHECK',
        transition: 'slide-left',
      },
    },
    {
      id: 's4',
      section: 'The System',
      script:
        'Instead, flip the workflow. Drop up to *ten YouTube links* into Gemini once, and generate a *beat-by-beat storyboard*.',
      deliveryCue: "Clear, instructional pace (try drawing an arrow with 'D'!)",
      mode: 'kinetic-keywords',
      revealStyle: 'left-to-right',
      keywords: ['1. Feed 10 Links', '2. Generate JSON', '3. Record Live'],
      visual: {
        description: 'Minimal diagram of 10 Links -> JSON Storyboard -> Screen Record',
        imagePrompt:
          'Clean minimalist dark-mode flowchart showing Idea flowing into Storyboard into Play Button, 16:9',
        bgPreset: 'blueprint',
        badge: '3-STEP SYSTEM',
        transition: 'page-turn',
      },
    },
    {
      id: 's5',
      section: 'Retention Rule',
      script:
        "The secret to keeping viewers watching isn't Hollywood effects. It's *visual pacing*—switching what's on screen *every eight to twelve seconds*.",
      deliveryCue: "Emphasize 'every eight to twelve seconds'",
      mode: 'kinetic-full',
      revealStyle: 'left-to-right',
      keywords: ['Visual Pacing', 'Every 8–12 Seconds', 'Keep Attention'],
      visual: {
        description: 'Retention graph staying flat and high',
        bgPreset: 'paper',
        badge: 'RETENTION SECRET',
        transition: 'fade-black',
      },
    },
    {
      id: 's6',
      section: 'Old vs New',
      script:
        'Compare the old grind to a live cue-deck workflow. Instead of dragging fifty clips on a timeline, you just *press the right arrow* as you speak.',
      deliveryCue: 'Confident contrast — try underlining a point with Annotate!',
      mode: 'compare',
      revealStyle: 'line-by-line',
      keywords: ['Timeline Grind', 'Live Arrow-Key Recording'],
      compare: {
        leftTitle: 'Old 10-Hour Grind',
        leftItems: [
          'Hunting stock clips for hours',
          'Manual keyframing & captions',
          'Burnout by video #3',
        ],
        rightTitle: 'CueDeck Workflow',
        rightItems: [
          'Script + visuals synced upfront',
          'Built-in memes & kinetic text',
          'Record in 15 minutes flat',
        ],
      },
      visual: { bgPreset: 'spotlight', badge: 'COMPARISON', transition: 'flip-3d' },
    },
    {
      id: 's7',
      section: 'No Image Needed',
      script:
        "And when you don't have time to make a custom graphic? You just let *kinetic typography* highlight your punchlines as you read.",
      deliveryCue: 'Smooth, conversational',
      mode: 'quote',
      revealStyle: 'left-to-right',
      keywords: ['No Image Needed', 'Kinetic Typography'],
      quote: {
        text: 'Done and published beats perfect and stuck in your drafts folder every single week.',
        author: 'The Consistency Rule',
      },
      visual: { bgPreset: 'theme-paper', badge: 'CREATOR MINDSET', transition: 'blur-dissolve' },
    },
    {
      id: 's8',
      section: 'Meme Beat',
      script:
        "Once you stop fighting timelines and start shipping *two videos a week*, that's when the algorithm finally has data to work with.",
      deliveryCue: 'Upbeat, building momentum',
      mode: 'meme',
      revealStyle: 'instant',
      keywords: ['2 Videos a Week', 'Algorithm Momentum'],
      visual: {
        memeId: 'stonks',
        topText: 'SHIPPING 2 VIDEOS A WEEK',
        bottomText: 'CHANNEL RETENTION STONKS',
        description: 'Stonks meme with rising green chart',
        badge: 'MOMENTUM',
        transition: 'wipe-left',
      },
    },
    {
      id: 's9',
      section: 'Call to Action',
      script:
        'Pick one topic you can explain in five minutes, load your script, hit record, and *publish video one* tonight.',
      deliveryCue: 'Warm, motivating finish',
      mode: 'kinetic-keywords',
      revealStyle: 'left-to-right',
      keywords: ['Pick One Topic', 'Hit Record', 'Publish Tonight'],
      visual: {
        memeId: 'rocket',
        topText: 'VIDEO #1',
        bottomText: 'LIFTOFF',
        bgPreset: 'emerald',
        description: 'Rocket launching into dark starry sky',
        badge: 'YOUR TURN',
        transition: 'iris-circle',
      },
    },
  ],
};
