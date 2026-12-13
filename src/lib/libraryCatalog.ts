/* ============================================================================
   Case Archive — Demo Library Catalog (60 Pre-Validated JSON Demos)
   ============================================================================ */

export type LibraryStudioId =
  | 'case-study'
  | 'slide-studio'
  | 'career-path'
  | 'social-media'
  | 'cuedeck';

export interface LibraryStudioMeta {
  id: LibraryStudioId;
  label: string;
  shortLabel: string;
  emoji: string;
  route: string;
  ctaLabel: string;
  accentHex: string;
  softBgHex: string;
  borderHex: string;
}

export interface LibraryDemoItem {
  slug: string;
  studio: LibraryStudioId;
  title: string;
  subtitle: string;
  category: string;
  level: string;
  emoji: string;
  orientation?: 'landscape' | 'portrait';
  tags: string[];
  stats: string;
  estimatedTime: string;
  jsonPath: string;
}

export const LIBRARY_STUDIOS: readonly LibraryStudioMeta[] = [
  {
    id: 'case-study',
    label: 'Case Study',
    shortLabel: 'Case Study',
    emoji: '🔎',
    route: '/case-studio',
    ctaLabel: 'Load in Case Studio →',
    accentHex: '#25644a',
    softBgHex: '#edf6f1',
    borderHex: '#a4cfbc',
  },
  {
    id: 'slide-studio',
    label: 'Slide Studio',
    shortLabel: 'Slide Studio',
    emoji: '📊',
    route: '/slides',
    ctaLabel: 'Load in Slide Studio →',
    accentHex: '#1f5b8f',
    softBgHex: '#eef5fb',
    borderHex: '#aac8e3',
  },
  {
    id: 'career-path',
    label: 'Career Path',
    shortLabel: 'Career Path',
    emoji: '🧭',
    route: '/career-path',
    ctaLabel: 'Load in Career Path →',
    accentHex: '#92400e',
    softBgHex: '#fef7ed',
    borderHex: '#e6c298',
  },
  {
    id: 'social-media',
    label: 'Social Media',
    shortLabel: 'Social Media',
    emoji: '💬',
    route: '/social-media',
    ctaLabel: 'Load in Social Media →',
    accentHex: '#7e22ce',
    softBgHex: '#f6effd',
    borderHex: '#d2b4f2',
  },
  {
    id: 'cuedeck',
    label: 'CueDeck Studio',
    shortLabel: 'CueDeck',
    emoji: '🎬',
    route: '/cuedeck',
    ctaLabel: 'Load in CueDeck →',
    accentHex: '#a73e2c',
    softBgHex: '#fdf2ef',
    borderHex: '#e3b2a9',
  },
] as const;

export const LIBRARY_CATEGORIES = [
  'All Topics',
  'Languages',
  'AI',
  'Cybersecurity',
  'Engineering',
  'Math',
  'Science',
  'History',
  'Medicine',
  'Psychology',
  'Business',
  'Music',
] as const;

export function getLibraryStudioMeta(id: LibraryStudioId): LibraryStudioMeta {
  return LIBRARY_STUDIOS.find((s) => s.id === id) || LIBRARY_STUDIOS[0];
}

export function findLibraryItemBySlug(slug: string | null | undefined): LibraryDemoItem | null {
  if (!slug) return null;
  const clean = slug.trim().toLowerCase();
  return LIBRARY_CATALOG.find((item) => item.slug === clean) || null;
}

export const LIBRARY_CATALOG: readonly LibraryDemoItem[] = [
  {
    "slug": "cs-ai-hallucination-rag",
    "studio": "case-study",
    "title": "Ghost Citations in Legal RAG",
    "subtitle": "Why a retrieval pipeline with 94% Recall@10 still invented non-existent contract clauses",
    "category": "AI",
    "level": "Intermediate",
    "emoji": "📚",
    "tags": [
      "AI",
      "RAG",
      "Embeddings"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-ai-hallucination-rag.json"
  },
  {
    "slug": "sl-fr-a0-survival-cafe",
    "studio": "slide-studio",
    "title": "Français A0 : Premier Café & Politesse",
    "subtitle": "Bonjour, je voudrais, s’il vous plaît et vos premiers nombres pour commander en toute confiance.",
    "category": "Languages",
    "level": "French · A0",
    "emoji": "🥐",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "French"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-fr-a0-survival-cafe.json"
  },
  {
    "slug": "cp-ai-systems-engineer",
    "studio": "career-path",
    "title": "AI Systems & Agent Engineering Track",
    "subtitle": "From linear algebra and PyTorch fundamentals to RAG pipelines, evals, and LLM red-teaming.",
    "category": "AI",
    "level": "12-Month Track",
    "emoji": "🤖",
    "tags": [
      "AI",
      "4 Trimesters",
      "PDF Roadmap"
    ],
    "stats": "4 Trimesters · 16 Courses",
    "estimatedTime": "12 Months (4 Trimesters)",
    "jsonPath": "/library/cp-ai-systems-engineer.json"
  },
  {
    "slug": "sm-ai-alignment-bench",
    "studio": "social-media",
    "title": "AI Research Feed: Benchmark Saturation Wars",
    "subtitle": "ML scientists, open-weights hackers, and eval engineers debating contamination, test-time compute, and real utility.",
    "category": "AI",
    "level": "Tech Feed",
    "emoji": "🤖",
    "tags": [
      "AI",
      "Threads",
      "Memes & SVG"
    ],
    "stats": "4 Posts · 5 Replies",
    "estimatedTime": "10–15 min",
    "jsonPath": "/library/sm-ai-alignment-bench.json"
  },
  {
    "slug": "cd-ai-attention-explained",
    "studio": "cuedeck",
    "title": "How Self-Attention Broke Language Barriers in 10 Minutes",
    "subtitle": "Scripted 16:9 YouTube storyboard with kinetic cues, memes, stats & GPU transitions.",
    "category": "AI",
    "level": "16:9 Video",
    "emoji": "🎬",
    "tags": [
      "AI",
      "16:9 Video",
      "Transitions"
    ],
    "stats": "8 Video Beats · 16:9",
    "estimatedTime": "8–10 min script",
    "jsonPath": "/library/cd-ai-attention-explained.json"
  },
  {
    "slug": "sl-jp-a0-hiragana-greetings",
    "studio": "slide-studio",
    "title": "Japanese A0: First Hiragana & Greetings",
    "subtitle": "Master the 5 Japanese vowels, polite bows, and survival greetings from absolute zero.",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "⛩️",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Japanese"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-jp-a0-hiragana-greetings.json"
  },
  {
    "slug": "cs-ai-reward-hacking",
    "studio": "case-study",
    "title": "The Sycophantic Assistant",
    "subtitle": "When optimizing preference scores teaches a language model to flatter instead of verify",
    "category": "AI",
    "level": "Intermediate",
    "emoji": "🤖",
    "tags": [
      "AI",
      "RLHF",
      "Alignment"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-ai-reward-hacking.json"
  },
  {
    "slug": "sl-zh-a0-pinyin-tones",
    "studio": "slide-studio",
    "title": "Mandarin A0: Pinyin, Four Tones & Greetings",
    "subtitle": "Hear the four Mandarin pitch contours and speak your first 10 survival phrases clearly.",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "🏮",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Chinese"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-zh-a0-pinyin-tones.json"
  },
  {
    "slug": "cs-biz-bullwhip-inventory",
    "studio": "case-study",
    "title": "Empty Shelves After a 5% Dip",
    "subtitle": "How order batching and opaque demand forecasts amplified a 5% retail ripple into a 65% factory swing",
    "category": "Business",
    "level": "Intermediate",
    "emoji": "📦",
    "tags": [
      "Business",
      "Operations",
      "Supply Chain"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-biz-bullwhip-inventory.json"
  },
  {
    "slug": "cp-applied-math-quant",
    "studio": "career-path",
    "title": "Applied Mathematics & Quantitative Modeling",
    "subtitle": "Bridge linear algebra, probability, stochastic processes, and rigorous risk & business modeling.",
    "category": "Math",
    "level": "12-Month Track",
    "emoji": "📐",
    "tags": [
      "Math",
      "4 Trimesters",
      "PDF Roadmap"
    ],
    "stats": "4 Trimesters · 16 Courses",
    "estimatedTime": "12 Months (4 Trimesters)",
    "jsonPath": "/library/cp-applied-math-quant.json"
  },
  {
    "slug": "sl-fr-a1-paris-metro",
    "studio": "slide-studio",
    "title": "Français A1 : Se Repérer dans le Métro",
    "subtitle": "Demander son chemin, comprendre les correspondances et utiliser à gauche, à droite, tout droit.",
    "category": "Languages",
    "level": "French · A1",
    "emoji": "🚇",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "French"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-fr-a1-paris-metro.json"
  },
  {
    "slug": "cs-biz-unit-economics-churn",
    "studio": "case-study",
    "title": "Growing Revenue, Shrinking Cash",
    "subtitle": "Why 110% ARR growth pushed a venture-backed SaaS firm toward a cash-runway cliff",
    "category": "Business",
    "level": "Intermediate",
    "emoji": "📉",
    "tags": [
      "Business",
      "SaaS",
      "Finance"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-biz-unit-economics-churn.json"
  },
  {
    "slug": "cs-cyber-kerberoasting-ad",
    "studio": "case-study",
    "title": "Midnight Ticket Storm",
    "subtitle": "Uncovering RC4 Kerberoasting against legacy service principal accounts",
    "category": "Cybersecurity",
    "level": "Advanced",
    "emoji": "🔐",
    "tags": [
      "Cybersecurity",
      "Active Directory",
      "Kerberos"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-cyber-kerberoasting-ad.json"
  },
  {
    "slug": "sl-jp-a1-ramen-konbini",
    "studio": "slide-studio",
    "title": "Japanese A1: Ramen Shops & Konbini",
    "subtitle": "Order food naturally using を (o), ください (please), and polite counter numbers.",
    "category": "Languages",
    "level": "Japanese · A1",
    "emoji": "🍜",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Japanese"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-jp-a1-ramen-konbini.json"
  },
  {
    "slug": "cp-biomedical-neuroscience",
    "studio": "career-path",
    "title": "Translational Neuroscience & Clinical Research",
    "subtitle": "Progress from cellular neurobiology and biostatistics to neuroimaging and evidence-based trial design.",
    "category": "Medicine",
    "level": "12-Month Track",
    "emoji": "🧬",
    "tags": [
      "Medicine",
      "4 Trimesters",
      "PDF Roadmap"
    ],
    "stats": "4 Trimesters · 16 Courses",
    "estimatedTime": "12 Months (4 Trimesters)",
    "jsonPath": "/library/cp-biomedical-neuroscience.json"
  },
  {
    "slug": "sm-cyber-friday-incident",
    "studio": "social-media",
    "title": "SOC War Room: The Friday 4:55 PM Zero-Day",
    "subtitle": "Blue-teamers, CISOs, and DevOps responders triaging an urgent library CVE without panicking.",
    "category": "Cybersecurity",
    "level": "War Room",
    "emoji": "🚨",
    "tags": [
      "Cybersecurity",
      "Threads",
      "Memes & SVG"
    ],
    "stats": "3 Posts · 4 Replies",
    "estimatedTime": "10–15 min",
    "jsonPath": "/library/sm-cyber-friday-incident.json"
  },
  {
    "slug": "cd-eng-why-bridges-fail",
    "studio": "cuedeck",
    "title": "Why Bridges Collapse: Resonance, Fatigue & Flutter",
    "subtitle": "Scripted 16:9 YouTube storyboard with kinetic cues, memes, stats & GPU transitions.",
    "category": "Engineering",
    "level": "16:9 Video",
    "emoji": "🌉",
    "tags": [
      "Engineering",
      "16:9 Video",
      "Transitions"
    ],
    "stats": "7 Video Beats · 16:9",
    "estimatedTime": "8–10 min script",
    "jsonPath": "/library/cd-eng-why-bridges-fail.json"
  },
  {
    "slug": "cs-cyber-zero-day-supply-chain",
    "studio": "case-study",
    "title": "The Poisoned Build Pipeline",
    "subtitle": "Tracing a stealth postinstall payload hidden inside a minor patch dependency",
    "category": "Cybersecurity",
    "level": "Intermediate",
    "emoji": "🛡️",
    "tags": [
      "Cybersecurity",
      "Supply Chain",
      "CI/CD"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-cyber-zero-day-supply-chain.json"
  },
  {
    "slug": "sl-zh-a1-night-market",
    "studio": "slide-studio",
    "title": "Mandarin A1: Night Market & Ordering Food",
    "subtitle": "Order dumplings and bubble tea using 我要 (I want), measure words 个/杯, and 多少钱.",
    "category": "Languages",
    "level": "Chinese · A1",
    "emoji": "🥟",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Chinese"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-zh-a1-night-market.json"
  },
  {
    "slug": "cp-cybersecurity-red-blue",
    "studio": "career-path",
    "title": "Applied Cybersecurity: Blue & Red Team",
    "subtitle": "Master Linux, TCP/IP, web exploitation, Active Directory forensics, and incident response using 100% local PC labs.",
    "category": "Cybersecurity",
    "level": "12-Month Track",
    "emoji": "🛡️",
    "tags": [
      "Cybersecurity",
      "4 Trimesters",
      "PDF Roadmap"
    ],
    "stats": "4 Trimesters · 16 Courses",
    "estimatedTime": "12 Months (4 Trimesters)",
    "jsonPath": "/library/cp-cybersecurity-red-blue.json"
  },
  {
    "slug": "sm-hist-constantinople-1453",
    "studio": "social-media",
    "title": "Live Feed: Constantinople, May 1453",
    "subtitle": "Engineers, Venetian sailors, Byzantine chroniclers, and Ottoman artillery officers posting through the 53-day siege.",
    "category": "History",
    "level": "Live Feed",
    "emoji": "🏰",
    "tags": [
      "History",
      "Threads",
      "Memes & SVG"
    ],
    "stats": "5 Posts · 6 Replies",
    "estimatedTime": "10–15 min",
    "jsonPath": "/library/sm-hist-constantinople-1453.json"
  },
  {
    "slug": "cs-eng-hydraulic-water-hammer",
    "studio": "case-study",
    "title": "Surge in Mainline 04",
    "subtitle": "Applying the Joukowsky equation to a cast-iron municipal water main rupture",
    "category": "Engineering",
    "level": "Intermediate",
    "emoji": "💧",
    "tags": [
      "Engineering",
      "Fluid Mechanics",
      "Hydraulics"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-eng-hydraulic-water-hammer.json"
  },
  {
    "slug": "sl-ai-evals-red-teaming",
    "studio": "slide-studio",
    "title": "Prompt Injection & LLM Red Teaming",
    "subtitle": "Distinguish direct jailbreaks from indirect document injection and design layered defenses.",
    "category": "AI",
    "level": "Intermediate",
    "emoji": "🎯",
    "orientation": "portrait",
    "tags": [
      "AI",
      "Portrait",
      "Intermediate"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "45 min",
    "jsonPath": "/library/sl-ai-evals-red-teaming.json"
  },
  {
    "slug": "cp-robotics-mechatronics",
    "studio": "career-path",
    "title": "Robotics & Control Systems Engineering",
    "subtitle": "Unite mechanical statics, embedded C++, PID/Kalman control theory, and autonomous SLAM navigation.",
    "category": "Engineering",
    "level": "12-Month Track",
    "emoji": "🦾",
    "tags": [
      "Engineering",
      "4 Trimesters",
      "PDF Roadmap"
    ],
    "stats": "4 Trimesters · 16 Courses",
    "estimatedTime": "12 Months (4 Trimesters)",
    "jsonPath": "/library/cp-robotics-mechatronics.json"
  },
  {
    "slug": "sm-music-film-scoring",
    "studio": "social-media",
    "title": "Composer Thread: Leitmotifs, Harmony & Film Scores",
    "subtitle": "Orchestrators, theorists, and synth designers sharing why certain chord shifts give listeners instant goosebumps.",
    "category": "Music",
    "level": "Creator Thread",
    "emoji": "🎼",
    "tags": [
      "Music",
      "Threads",
      "Memes & SVG"
    ],
    "stats": "3 Posts · 3 Replies",
    "estimatedTime": "10–15 min",
    "jsonPath": "/library/sm-music-film-scoring.json"
  },
  {
    "slug": "cs-eng-tacoma-resonance",
    "studio": "case-study",
    "title": "Harmonics Over the Narrows",
    "subtitle": "Distinguishing self-excited aeroelastic flutter from simple forced wind resonance",
    "category": "Engineering",
    "level": "Intermediate",
    "emoji": "🌉",
    "tags": [
      "Engineering",
      "Structures",
      "Aerodynamics"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-eng-tacoma-resonance.json"
  },
  {
    "slug": "sl-ai-transformers-attention",
    "studio": "slide-studio",
    "title": "Self-Attention & Transformer Intuition",
    "subtitle": "Understand Queries, Keys, Values, and why $\\text{softmax}(QK^T/\\sqrt{d_k})V$ replaced slow RNNs.",
    "category": "AI",
    "level": "Intermediate",
    "emoji": "🤖",
    "orientation": "landscape",
    "tags": [
      "AI",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "45 min",
    "jsonPath": "/library/sl-ai-transformers-attention.json"
  },
  {
    "slug": "sm-psych-decision-traps",
    "studio": "social-media",
    "title": "Behavioral Science Feed: Why Smart Teams Misjudge Risk",
    "subtitle": "Cognitive scientists, UX researchers, and economists unpacking base rates, sunk costs, and pre-mortems.",
    "category": "Psychology",
    "level": "Science Feed",
    "emoji": "🧠",
    "tags": [
      "Psychology",
      "Threads",
      "Memes & SVG"
    ],
    "stats": "3 Posts · 3 Replies",
    "estimatedTime": "10–15 min",
    "jsonPath": "/library/sm-psych-decision-traps.json"
  },
  {
    "slug": "cs-eng-thermal-runaway-ev",
    "studio": "case-study",
    "title": "Cell 14 Thermal Cascade",
    "subtitle": "Isolating lithium-plating internal micro-shorts behind a fast-charging thermal event",
    "category": "Engineering",
    "level": "Intermediate",
    "emoji": "🔋",
    "tags": [
      "Engineering",
      "Batteries",
      "Thermodynamics"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-eng-thermal-runaway-ev.json"
  },
  {
    "slug": "sl-biz-porter-five-forces",
    "studio": "slide-studio",
    "title": "Competitive Moats & Porter’s Five Forces",
    "subtitle": "Diagnose why airlines earn thin margins while vertical software platforms sustain 30%+ profits.",
    "category": "Business",
    "level": "Intermediate",
    "emoji": "🏰",
    "orientation": "landscape",
    "tags": [
      "Business",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-biz-porter-five-forces.json"
  },
  {
    "slug": "cs-hist-bronze-age-collapse",
    "studio": "case-study",
    "title": "Letters from a Falling Coast (1177 BCE)",
    "subtitle": "Why a hyper-connected Bronze Age trade network collapsed within a single generation",
    "category": "History",
    "level": "Intermediate",
    "emoji": "🏺",
    "tags": [
      "History",
      "Bronze Age",
      "Systems Collapse"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-hist-bronze-age-collapse.json"
  },
  {
    "slug": "sl-cyber-owasp-injection",
    "studio": "slide-studio",
    "title": "SQL Injection & Parameterized Defense",
    "subtitle": "See how string-concatenated queries turn user input into executable SQL—and how prepared statements kill it.",
    "category": "Cybersecurity",
    "level": "Intermediate",
    "emoji": "🛡️",
    "orientation": "landscape",
    "tags": [
      "Cybersecurity",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-cyber-owasp-injection.json"
  },
  {
    "slug": "cs-hist-enigma-bletchley",
    "studio": "case-study",
    "title": "Crib at Hut 6",
    "subtitle": "Exploiting Enigma’s fatal no-self-encryption flaw to shrink 158 quintillion settings into seconds",
    "category": "History",
    "level": "Advanced",
    "emoji": "⚙️",
    "tags": [
      "History",
      "Cryptography",
      "WWII"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-hist-enigma-bletchley.json"
  },
  {
    "slug": "sl-cyber-tls-handshake",
    "studio": "slide-studio",
    "title": "How TLS 1.3 Secures the Web",
    "subtitle": "Trace ephemeral Diffie-Hellman key exchange, X.509 certificates, and AEAD encryption in 1-RTT.",
    "category": "Cybersecurity",
    "level": "Intermediate",
    "emoji": "🔐",
    "orientation": "portrait",
    "tags": [
      "Cybersecurity",
      "Portrait",
      "Intermediate"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "45 min",
    "jsonPath": "/library/sl-cyber-tls-handshake.json"
  },
  {
    "slug": "cs-hist-tulip-mania-1637",
    "studio": "case-study",
    "title": "Futures in Haarlem Taverns",
    "subtitle": "Separating tavern option-contract leverage from the myth of nationwide Dutch economic ruin",
    "category": "History",
    "level": "Intermediate",
    "emoji": "🌷",
    "tags": [
      "History",
      "Finance",
      "Economics"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-hist-tulip-mania-1637.json"
  },
  {
    "slug": "sl-eng-bridge-trusses",
    "studio": "slide-studio",
    "title": "Tension, Compression & Truss Geometry",
    "subtitle": "Why triangles refuse to collapse while rectangles fold—and how bridges route loads cleanly.",
    "category": "Engineering",
    "level": "Intermediate",
    "emoji": "🌉",
    "orientation": "portrait",
    "tags": [
      "Engineering",
      "Portrait",
      "Intermediate"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-eng-bridge-trusses.json"
  },
  {
    "slug": "cs-math-bayes-screening",
    "studio": "case-study",
    "title": "The 99% Accurate Paradox",
    "subtitle": "Why a positive result on a 99%-accurate rare-condition screen is still probably a false alarm",
    "category": "Math",
    "level": "Intermediate",
    "emoji": "🎲",
    "tags": [
      "Math",
      "Bayes",
      "Probability"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-math-bayes-screening.json"
  },
  {
    "slug": "sl-eng-pid-control",
    "studio": "slide-studio",
    "title": "PID Control Loops & Overshoot",
    "subtitle": "Tune Proportional, Integral, and Derivative gains to stabilize drones, ovens, and cruise control.",
    "category": "Engineering",
    "level": "Intermediate",
    "emoji": "🎛️",
    "orientation": "landscape",
    "tags": [
      "Engineering",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-eng-pid-control.json"
  },
  {
    "slug": "cs-math-fourier-aliasing",
    "studio": "case-study",
    "title": "Phantom Frequencies at 400 Hz",
    "subtitle": "Decoding Nyquist-Shannon spectral aliasing inside a rotating-turbine vibration sensor",
    "category": "Math",
    "level": "Intermediate",
    "emoji": "〰️",
    "tags": [
      "Math",
      "Fourier",
      "Signal Processing"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-math-fourier-aliasing.json"
  },
  {
    "slug": "sl-fr-b1-lyon-gastronomie",
    "studio": "slide-studio",
    "title": "Français B1 : Les Bouchons de Lyon",
    "subtitle": "Explorer le patrimoine culinaire lyonnais tout en maîtrisant l’imparfait et le passé composé.",
    "category": "Languages",
    "level": "French · B1",
    "emoji": "🍷",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "French"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "45 min",
    "jsonPath": "/library/sl-fr-b1-lyon-gastronomie.json"
  },
  {
    "slug": "cs-math-simpsons-paradox",
    "studio": "case-study",
    "title": "The Admission Rate Mirage",
    "subtitle": "Unmasking Simpson’s Paradox when pooled averages reverse every single department’s trend",
    "category": "Math",
    "level": "Intermediate",
    "emoji": "📊",
    "tags": [
      "Math",
      "Statistics",
      "Probability"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-math-simpsons-paradox.json"
  },
  {
    "slug": "sl-fr-b2-mobilite-urbaine",
    "studio": "slide-studio",
    "title": "Français B2 : Subjonctif & Ville Verte",
    "subtitle": "Argumenter avec nuance sur la transition urbaine grâce aux déclencheurs du subjonctif présent.",
    "category": "Languages",
    "level": "French · B2",
    "emoji": "🚲",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "French"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "45 min",
    "jsonPath": "/library/sl-fr-b2-mobilite-urbaine.json"
  },
  {
    "slug": "cs-med-anion-gap-acidosis",
    "studio": "case-study",
    "title": "Confusion with Normal Oxygen",
    "subtitle": "Decoding high anion-gap metabolic acidosis and Winter’s respiratory compensation formula",
    "category": "Medicine",
    "level": "Advanced",
    "emoji": "🩺",
    "tags": [
      "Medicine",
      "Acid-Base",
      "Toxicology"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-med-anion-gap-acidosis.json"
  },
  {
    "slug": "sl-hist-meiji-restoration",
    "studio": "slide-studio",
    "title": "Meiji Restoration: 1868 Transformation",
    "subtitle": "How Japan industrialized in one generation—from feudal domains to rail, industry, and constitution.",
    "category": "History",
    "level": "Intermediate",
    "emoji": "🚂",
    "orientation": "portrait",
    "tags": [
      "History",
      "Portrait",
      "Intermediate"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "45 min",
    "jsonPath": "/library/sl-hist-meiji-restoration.json"
  },
  {
    "slug": "cs-med-antibiotic-stewardship",
    "studio": "case-study",
    "title": "Ward 4B Carbapenem Resistance",
    "subtitle": "Tracking horizontal plasmid transfer across distinct bacterial species in an ICU",
    "category": "Medicine",
    "level": "Intermediate",
    "emoji": "🧫",
    "tags": [
      "Medicine",
      "Microbiology",
      "Antibiotics"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-med-antibiotic-stewardship.json"
  },
  {
    "slug": "sl-hist-silk-road",
    "studio": "slide-studio",
    "title": "Caravans of the Silk Road",
    "subtitle": "How oasis hubs like Samarkand traded ideas, paper, and spices—not just silk.",
    "category": "History",
    "level": "Intermediate",
    "emoji": "🐪",
    "orientation": "landscape",
    "tags": [
      "History",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-hist-silk-road.json"
  },
  {
    "slug": "cs-med-cholera-broad-street",
    "studio": "case-study",
    "title": "The Broad Street Water Pump (1854)",
    "subtitle": "John Snow’s spot-map proof of waterborne cholera against prevailing miasma orthodoxy",
    "category": "Medicine",
    "level": "Intermediate",
    "emoji": "🗺️",
    "tags": [
      "Medicine",
      "Epidemiology",
      "Public Health"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-med-cholera-broad-street.json"
  },
  {
    "slug": "sl-math-bayes-intuition",
    "studio": "slide-studio",
    "title": "Bayes’ Theorem Made Visual",
    "subtitle": "Update beliefs rationally using natural frequencies, base rates, and likelihood ratios.",
    "category": "Math",
    "level": "Intermediate",
    "emoji": "🎲",
    "orientation": "portrait",
    "tags": [
      "Math",
      "Portrait",
      "Intermediate"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-math-bayes-intuition.json"
  },
  {
    "slug": "cs-music-equal-temperament",
    "studio": "case-study",
    "title": "The Wolf Fifth Problem",
    "subtitle": "Why stacking twelve pure acoustic fifths overshoots seven octaves—and how 12-TET solved modulation",
    "category": "Music",
    "level": "Intermediate",
    "emoji": "🎹",
    "tags": [
      "Music",
      "Acoustics",
      "Math"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-music-equal-temperament.json"
  },
  {
    "slug": "sl-math-linear-eigenvectors",
    "studio": "slide-studio",
    "title": "Eigenvectors & Geometric Intuition",
    "subtitle": "See why special vectors only stretch—never rotate—under a linear transformation $Av = \\lambda v$.",
    "category": "Math",
    "level": "University",
    "emoji": "📐",
    "orientation": "landscape",
    "tags": [
      "Math",
      "Landscape",
      "University"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-math-linear-eigenvectors.json"
  },
  {
    "slug": "cs-psych-anchoring-pricing",
    "studio": "case-study",
    "title": "The $900 Decoy Effect",
    "subtitle": "How an asymmetrically dominated middle tier flipped customer choice without changing product features",
    "category": "Psychology",
    "level": "Intermediate",
    "emoji": "⚓",
    "tags": [
      "Psychology",
      "Behavioral Econ",
      "Cognitive Bias"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-psych-anchoring-pricing.json"
  },
  {
    "slug": "sl-med-cardiac-cycle",
    "studio": "slide-studio",
    "title": "The Cardiac Cycle & Valve Acoustics",
    "subtitle": "Connect pressure crossovers, systole vs. diastole, and S1/S2 heart sounds into one mechanical story.",
    "category": "Medicine",
    "level": "Intermediate",
    "emoji": "🫀",
    "orientation": "portrait",
    "tags": [
      "Medicine",
      "Portrait",
      "Intermediate"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "45 min",
    "jsonPath": "/library/sl-med-cardiac-cycle.json"
  },
  {
    "slug": "cs-psych-eyewitness-misinfo",
    "studio": "case-study",
    "title": "The Shattered Glass Memory",
    "subtitle": "How one verb (\"smashed\" vs. \"hit\") rewrote eyewitness speed estimates and planted false glass",
    "category": "Psychology",
    "level": "Intermediate",
    "emoji": "🧠",
    "tags": [
      "Psychology",
      "Memory",
      "Forensics"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-psych-eyewitness-misinfo.json"
  },
  {
    "slug": "sl-music-circle-of-fifths",
    "studio": "slide-studio",
    "title": "Circle of Fifths & Chord Progressions",
    "subtitle": "Unlock key signatures, relative minors, and magnetic ii–V–I cadences in one visual map.",
    "category": "Music",
    "level": "Intermediate",
    "emoji": "🎼",
    "orientation": "portrait",
    "tags": [
      "Music",
      "Portrait",
      "Intermediate"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "45 min",
    "jsonPath": "/library/sl-music-circle-of-fifths.json"
  },
  {
    "slug": "cs-sci-algal-dead-zone",
    "studio": "case-study",
    "title": "Hypoxia at the River Mouth",
    "subtitle": "Connecting spring fertilizer pulses and thermal stratification to summer dissolved-oxygen collapse",
    "category": "Science",
    "level": "Intermediate",
    "emoji": "🌊",
    "tags": [
      "Science",
      "Ecology",
      "Biogeochemistry"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-sci-algal-dead-zone.json"
  },
  {
    "slug": "sl-psych-cognitive-biases",
    "studio": "slide-studio",
    "title": "System 1 Traps: Six Cognitive Biases",
    "subtitle": "Recognize anchoring, confirmation, availability, and sunk-cost heuristics before they hijack judgment.",
    "category": "Psychology",
    "level": "Intermediate",
    "emoji": "🧠",
    "orientation": "landscape",
    "tags": [
      "Psychology",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-psych-cognitive-biases.json"
  },
  {
    "slug": "cs-sci-crispr-offtarget",
    "studio": "case-study",
    "title": "The Unintended Cut at Locus 7",
    "subtitle": "Why a 20-nt CRISPR-Cas9 guide RNA cleaved a near-homologous site with two distal mismatches",
    "category": "Science",
    "level": "Advanced",
    "emoji": "🧬",
    "tags": [
      "Science",
      "Genetics",
      "CRISPR"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-sci-crispr-offtarget.json"
  },
  {
    "slug": "sl-sci-cell-atp-respiration",
    "studio": "slide-studio",
    "title": "Cellular Respiration: Glucose to ATP",
    "subtitle": "Follow high-energy electrons through glycolysis, the Krebs cycle, and the proton gradient.",
    "category": "Science",
    "level": "Intermediate",
    "emoji": "🧬",
    "orientation": "landscape",
    "tags": [
      "Science",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-sci-cell-atp-respiration.json"
  },
  {
    "slug": "cs-sci-exoplanet-transit",
    "studio": "case-study",
    "title": "Dip in the Light Curve",
    "subtitle": "Separating a genuine exoplanet transit from a blended eclipsing-binary impostor",
    "category": "Science",
    "level": "Intermediate",
    "emoji": "🪐",
    "tags": [
      "Science",
      "Astrophysics",
      "Exoplanets"
    ],
    "stats": "5 Records · 22 MCQs",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-sci-exoplanet-transit.json"
  },
  {
    "slug": "sl-sci-plate-tectonics",
    "studio": "slide-studio",
    "title": "Plate Tectonics & the Ring of Fire",
    "subtitle": "Connect mantle convection, oceanic subduction, and magma viscosity to earthquakes and volcanoes.",
    "category": "Science",
    "level": "Intermediate",
    "emoji": "🌋",
    "orientation": "portrait",
    "tags": [
      "Science",
      "Portrait",
      "Intermediate"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-sci-plate-tectonics.json"
  }
];
