/* ============================================================================
   Case Archive — Demo Library Catalog (136 Pre-Validated JSON Demos · 100 Case Studies)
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
  'Medicine',
  'Psychology',
  'History',
  'Business',
  'Music',
  'Climate & Energy',
  'Space & Robotics',
  'Law & Policy',
  'Economics & FinTech',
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
  },
  {
    "slug": "cs-ai-test-time-compute",
    "studio": "case-study",
    "title": "The Overthinking Budget",
    "subtitle": "When scaling reasoning tokens at inference boosts math scores yet degrades simple factual accuracy",
    "category": "AI",
    "level": "Advanced · Long",
    "emoji": "🧠",
    "tags": [
      "AI",
      "Test-Time Compute",
      "Reasoning",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-ai-test-time-compute.json"
  },
  {
    "slug": "cs-cyber-prompt-injection-rag",
    "studio": "case-study",
    "title": "Invisible Ink in the Knowledge Base",
    "subtitle": "How white-on-white resume text hijacked an enterprise RAG assistant into exfiltrating salary bands",
    "category": "Cybersecurity",
    "level": "Advanced · Long",
    "emoji": "🕵️",
    "tags": [
      "Cybersecurity",
      "AI Security",
      "Prompt Injection",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-cyber-prompt-injection-rag.json"
  },
  {
    "slug": "cs-eng-solid-state-dendrites",
    "studio": "case-study",
    "title": "Lithium Needles Through Ceramic",
    "subtitle": "Why a rigid sulfide solid-state battery still suffered fast-charge dendrite shorting after 140 cycles",
    "category": "Engineering",
    "level": "Advanced · Long",
    "emoji": "🔋",
    "tags": [
      "Engineering",
      "Batteries",
      "Materials",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-eng-solid-state-dendrites.json"
  },
  {
    "slug": "cs-math-conformal-prediction",
    "studio": "case-study",
    "title": "Distribution-Free Uncertainty Bands",
    "subtitle": "Why a 90% conformal prediction guarantee suddenly dropped to 74% coverage during a holiday demand surge",
    "category": "Math",
    "level": "Advanced · Long",
    "emoji": "🎯",
    "tags": [
      "Math",
      "Statistics",
      "Conformal Prediction",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-math-conformal-prediction.json"
  },
  {
    "slug": "cs-sci-alphafold3-ligands",
    "studio": "case-study",
    "title": "Why the Predicted Drug Pose Failed Assay",
    "subtitle": "Investigating a high-confidence AlphaFold 3 protein–ligand structure that showed zero wet-lab binding affinity",
    "category": "Science",
    "level": "Advanced · Very Long",
    "emoji": "🧬",
    "tags": [
      "Science",
      "Structural Biology",
      "AlphaFold 3",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-sci-alphafold3-ligands.json"
  },
  {
    "slug": "cs-med-glp1-lean-mass",
    "studio": "case-study",
    "title": "Weight Lost, Muscle Preserved?",
    "subtitle": "Evaluating DEXA body-composition trade-offs during high-efficacy GLP-1/GIP receptor agonist therapy",
    "category": "Medicine",
    "level": "Intermediate · Long",
    "emoji": "🩺",
    "tags": [
      "Medicine",
      "Endocrinology",
      "GLP-1",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-med-glp1-lean-mass.json"
  },
  {
    "slug": "cs-psych-automation-complacency",
    "studio": "case-study",
    "title": "Asleep at the AI Co-Pilot",
    "subtitle": "Why adding a 92%-accurate AI triage assistant caused experienced reviewers to miss MORE critical errors",
    "category": "Psychology",
    "level": "Intermediate · Normal",
    "emoji": "🤖",
    "tags": [
      "Psychology",
      "Human-AI",
      "Cognitive Bias"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-psych-automation-complacency.json"
  },
  {
    "slug": "cs-hist-herculaneum-vesuvius-scrolls",
    "studio": "case-study",
    "title": "Reading Carbonized Scrolls with X-Ray AI",
    "subtitle": "How synchrotron tomography and 3D neural ink-detectors unlocked lost Greek philosophy from 79 AD Mount Vesuvius",
    "category": "History",
    "level": "Intermediate · Long",
    "emoji": "📜",
    "tags": [
      "History",
      "Archaeology",
      "AI Vision",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-hist-herculaneum-vesuvius-scrolls.json"
  },
  {
    "slug": "cs-biz-ai-inference-gross-margin",
    "studio": "case-study",
    "title": "When Viral AI Usage Crushes SaaS Margins",
    "subtitle": "Why an unlimited $20/month AI coding seat saw gross margins collapse from 81% to 34% as power users adopted agents",
    "category": "Business",
    "level": "Intermediate · Long",
    "emoji": "💸",
    "tags": [
      "Business",
      "AI Economics",
      "SaaS",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-biz-ai-inference-gross-margin.json"
  },
  {
    "slug": "cs-music-loudness-war-lufs",
    "studio": "case-study",
    "title": "Dynamic Range Crushed at -6 LUFS",
    "subtitle": "Why an aggressively brickwall-limited master actually sounded quieter and flatter on streaming platforms than a -12 LUFS mix",
    "category": "Music",
    "level": "Beginner · Normal",
    "emoji": "🎚️",
    "tags": [
      "Music",
      "Audio Engineering",
      "Mastering"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-music-loudness-war-lufs.json"
  },
  {
    "slug": "cs-lang-pitch-accent-japanese",
    "studio": "case-study",
    "title": "Hashi (Bridge) vs. Hashi (Chopsticks): Japanese Pitch Accent",
    "subtitle": "Why English stress habits make fluent Japanese learners sound foreign—and how mora downsteps unlock natural prosody",
    "category": "Languages",
    "level": "Beginner · Brief",
    "emoji": "⛩️",
    "tags": [
      "Languages",
      "Japanese",
      "Phonetics",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-lang-pitch-accent-japanese.json"
  },
  {
    "slug": "cs-clim-duck-curve-grid-storage",
    "studio": "case-study",
    "title": "Negative Noon Prices & the 7 PM Ramp",
    "subtitle": "How 4-hour LFP grid batteries transformed California’s solar duck curve—and exposed the multi-day winter dunkelflaute gap",
    "category": "Climate & Energy",
    "level": "Intermediate · Long",
    "emoji": "⚡",
    "tags": [
      "Climate & Energy",
      "Grid Storage",
      "Renewables",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-clim-duck-curve-grid-storage.json"
  },
  {
    "slug": "cs-space-reusable-booster-thermal",
    "studio": "case-study",
    "title": "Surviving Mach 8 Re-Entry Burn",
    "subtitle": "Tracing flap-hinge plasma sneak-through and stainless-steel thermal fatigue on a super-heavy reusable spacecraft",
    "category": "Space & Robotics",
    "level": "Advanced · Very Long",
    "emoji": "🚀",
    "tags": [
      "Space & Robotics",
      "Aerospace",
      "Hypersonics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-space-reusable-booster-thermal.json"
  },
  {
    "slug": "cs-law-eu-ai-act-risk-tiers",
    "studio": "case-study",
    "title": "High-Risk Hiring AI Under the EU AI Act",
    "subtitle": "Auditing an automated CV-screening model whose \"blind\" removal of gender still encoded proxy discrimination via postal codes and career gaps",
    "category": "Law & Policy",
    "level": "Intermediate · Long",
    "emoji": "⚖️",
    "tags": [
      "Law & Policy",
      "EU AI Act",
      "Governance",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-law-eu-ai-act-risk-tiers.json"
  },
  {
    "slug": "cs-econ-bank-run-duration-mismatch",
    "studio": "case-study",
    "title": "Held-to-Maturity Bonds Meet Instant Mobile Runs",
    "subtitle": "Reconstructing how a $42 billion single-day digital bank run unfolded from unhedged Treasury duration risk",
    "category": "Economics & FinTech",
    "level": "Advanced · Very Long",
    "emoji": "🏦",
    "tags": [
      "Economics & FinTech",
      "Banking",
      "Macro",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-econ-bank-run-duration-mismatch.json"
  },
  {
    "slug": "cs-ai-kv-cache-oom",
    "studio": "case-study",
    "title": "Memory Wall at 128k Context",
    "subtitle": "Why an 8×H100 inference cluster hit OOM crashes at only 38% GPU compute utilization",
    "category": "AI",
    "level": "Intermediate · Normal",
    "emoji": "🧱",
    "tags": [
      "AI",
      "KV-Cache",
      "Inference",
      "Systems"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-ai-kv-cache-oom.json"
  },
  {
    "slug": "cs-cyber-post-quantum-hndl",
    "studio": "case-study",
    "title": "Harvest Now, Decrypt Later",
    "subtitle": "Auditing a financial clearinghouse migrating TLS 1.3 to hybrid X25519+ML-KEM-768 post-quantum cryptography",
    "category": "Cybersecurity",
    "level": "Advanced · Very Long",
    "emoji": "🛡️",
    "tags": [
      "Cybersecurity",
      "Post-Quantum",
      "ML-KEM",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-cyber-post-quantum-hndl.json"
  },
  {
    "slug": "cs-eng-liquid-cooling-gpu",
    "studio": "case-study",
    "title": "Micro-Channel Boiling on 1200W GPUs",
    "subtitle": "Diagnosing sudden thermal throttling across a direct-to-chip liquid-cooled AI rack",
    "category": "Engineering",
    "level": "Advanced · Very Long",
    "emoji": "❄️",
    "tags": [
      "Engineering",
      "Thermal",
      "AI Hardware",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-eng-liquid-cooling-gpu.json"
  },
  {
    "slug": "cs-math-optimal-transport-wasserstein",
    "studio": "case-study",
    "title": "Moving Probability Mass with Wasserstein Distance",
    "subtitle": "Why KL divergence returned infinity on disjoint supports while Sinkhorn Optimal Transport guided smooth convergence",
    "category": "Math",
    "level": "Advanced · Very Long",
    "emoji": "🚚",
    "tags": [
      "Math",
      "Optimal Transport",
      "Geometry",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-math-optimal-transport-wasserstein.json"
  },
  {
    "slug": "cs-sci-quantum-qec-surface-code",
    "studio": "case-study",
    "title": "Below Threshold on a 105-Qubit Chip",
    "subtitle": "Tracing correlated error bursts that temporarily broke exponential error suppression in a distance-7 surface code",
    "category": "Science",
    "level": "Advanced · Long",
    "emoji": "⚛️",
    "tags": [
      "Science",
      "Quantum Computing",
      "QEC",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-sci-quantum-qec-surface-code.json"
  },
  {
    "slug": "cs-med-crispr-sickle-cell-casgevy",
    "studio": "case-study",
    "title": "Editing BCL11A to Reactivate Fetal Hemoglobin",
    "subtitle": "Tracing ex vivo CRISPR-Cas9 stem-cell therapy from erythroid enhancer editing through myeloablative engraftment",
    "category": "Medicine",
    "level": "Advanced · Very Long",
    "emoji": "🩸",
    "tags": [
      "Medicine",
      "CRISPR",
      "Hematology",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-med-crispr-sickle-cell-casgevy.json"
  },
  {
    "slug": "cs-psych-sleep-glymphatic-memory",
    "studio": "case-study",
    "title": "Slow-Wave Oscillations & Memory Consolidation",
    "subtitle": "How acoustic phase-locked stimulation during deep N3 sleep boosted declarative recall by 27%",
    "category": "Psychology",
    "level": "Intermediate · Long",
    "emoji": "😴",
    "tags": [
      "Psychology",
      "Neuroscience",
      "Sleep",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-psych-sleep-glymphatic-memory.json"
  },
  {
    "slug": "cs-hist-lidar-amazon-urbanism",
    "studio": "case-study",
    "title": "Lost Garden Cities Beneath the Amazon Canopy",
    "subtitle": "How airborne LiDAR revealed 2,500-year-old interconnected valley cities in Ecuador’s Upano Valley",
    "category": "History",
    "level": "Beginner · Normal",
    "emoji": "🌿",
    "tags": [
      "History",
      "Archaeology",
      "LiDAR"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-hist-lidar-amazon-urbanism.json"
  },
  {
    "slug": "cs-biz-dynamic-surge-backlash",
    "studio": "case-study",
    "title": "Algorithmic Pricing vs. Brand Trust Elasticity",
    "subtitle": "How testing real-time surge menus lifted Friday revenue 9% while eroding 6-month repeat visits by 22%",
    "category": "Business",
    "level": "Beginner · Brief",
    "emoji": "🏷️",
    "tags": [
      "Business",
      "Pricing",
      "Strategy",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-biz-dynamic-surge-backlash.json"
  },
  {
    "slug": "cs-music-neural-audio-codecs",
    "studio": "case-study",
    "title": "Artifacts Inside 6 kbps Neural Audio Codecs",
    "subtitle": "Diagnosing metallic cymbal shimmer and stereo phase drift in residual vector-quantized audio tokenizers",
    "category": "Music",
    "level": "Advanced · Long",
    "emoji": "🎧",
    "tags": [
      "Music",
      "DSP",
      "Neural Codecs",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-music-neural-audio-codecs.json"
  },
  {
    "slug": "cs-lang-mandarin-tone-sandhi",
    "studio": "case-study",
    "title": "When Third Tones Transform in Connected Mandarin",
    "subtitle": "Why pronouncing every dictionary tone literally breaks natural rhythm in \"nǐ hǎo\" and multi-word phrases",
    "category": "Languages",
    "level": "Beginner · Brief",
    "emoji": "🏮",
    "tags": [
      "Languages",
      "Chinese",
      "Phonology",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-lang-mandarin-tone-sandhi.json"
  },
  {
    "slug": "cs-clim-enhanced-geothermal-egs",
    "studio": "case-study",
    "title": "Drilling Hot Dry Rock with Horizontal Loops",
    "subtitle": "How oil-and-gas directional drilling cut enhanced geothermal drilling times by 70%—while managing induced seismicity",
    "category": "Climate & Energy",
    "level": "Advanced · Very Long",
    "emoji": "🌋",
    "tags": [
      "Climate & Energy",
      "Geothermal",
      "Clean Firm",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-clim-enhanced-geothermal-egs.json"
  },
  {
    "slug": "cs-space-kessler-leo-conjunctions",
    "studio": "case-study",
    "title": "Conjunction Alert at 550 km Altitude",
    "subtitle": "Managing autonomous collision-avoidance maneuvers during a severe G5 geomagnetic solar storm in crowded Low Earth Orbit",
    "category": "Space & Robotics",
    "level": "Intermediate · Long",
    "emoji": "🛰️",
    "tags": [
      "Space & Robotics",
      "Orbital Mechanics",
      "Space Weather",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-space-kessler-leo-conjunctions.json"
  },
  {
    "slug": "cs-law-ai-training-fair-use",
    "studio": "case-study",
    "title": "Transformative Training vs. Memorized Outputs",
    "subtitle": "Analyzing the four-factor copyright fair-use battleground over generative AI training corpora and verbatim regurgitation",
    "category": "Law & Policy",
    "level": "Advanced · Very Long",
    "emoji": "📚",
    "tags": [
      "Law & Policy",
      "Copyright",
      "AI Law",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-law-ai-training-fair-use.json"
  },
  {
    "slug": "cs-econ-mev-sandwich-defi",
    "studio": "case-study",
    "title": "The Invisible Tax in Automated Market Makers",
    "subtitle": "Tracing how public mempool sandwich bots extracted 1.8% slippage from retail swaps—and how batch intent auctions neutralized them",
    "category": "Economics & FinTech",
    "level": "Advanced · Normal",
    "emoji": "🥪",
    "tags": [
      "Economics & FinTech",
      "DeFi",
      "Market Microstructure"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-econ-mev-sandwich-defi.json"
  },
  {
    "slug": "cs-ai-moe-routing-collapse",
    "studio": "case-study",
    "title": "Dead Experts in a Sparse MoE",
    "subtitle": "Diagnosing router collapse where 3 of 64 experts absorbed 78% of tokens in a trillion-parameter run",
    "category": "AI",
    "level": "Advanced · Very Long",
    "emoji": "🔀",
    "tags": [
      "AI",
      "MoE",
      "Deep Learning",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-ai-moe-routing-collapse.json"
  },
  {
    "slug": "cs-cyber-xz-backdoor-forensics",
    "studio": "case-study",
    "title": "The Two-Year Maintainer Takeover",
    "subtitle": "How a 500ms SSH login slowdown exposed a multi-year social-engineered compression-library backdoor",
    "category": "Cybersecurity",
    "level": "Advanced · Long",
    "emoji": "🧩",
    "tags": [
      "Cybersecurity",
      "Supply Chain",
      "Forensics",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-cyber-xz-backdoor-forensics.json"
  },
  {
    "slug": "cs-eng-hbm3e-wafer-yield",
    "studio": "case-study",
    "title": "Micro-Bump Voids in HBM3E Stacks",
    "subtitle": "Solving why 12-high memory stacks lost 22% assembly yield during 2.5D interposer reflow",
    "category": "Engineering",
    "level": "Advanced · Long",
    "emoji": "💾",
    "tags": [
      "Engineering",
      "Semiconductors",
      "HBM3E",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-eng-hbm3e-wafer-yield.json"
  },
  {
    "slug": "cs-math-spectral-graph-communities",
    "studio": "case-study",
    "title": "Cut Edges in the Laplacian Matrix",
    "subtitle": "Discovering hidden fraud rings by inspecting the second smallest eigenvalue of a transaction graph",
    "category": "Math",
    "level": "Intermediate · Normal",
    "emoji": "🕸️",
    "tags": [
      "Math",
      "Linear Algebra",
      "Graphs"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-math-spectral-graph-communities.json"
  },
  {
    "slug": "cs-sci-jwst-early-galaxies",
    "studio": "case-study",
    "title": "Impossibly Bright Galaxies at Redshift 14",
    "subtitle": "Did JWST break the Big Bang model—or are bursty stars and dust-free winds fooling our mass estimates?",
    "category": "Science",
    "level": "Intermediate · Normal",
    "emoji": "🔭",
    "tags": [
      "Science",
      "Astrophysics",
      "JWST"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-sci-jwst-early-galaxies.json"
  },
  {
    "slug": "cs-med-mrna-cancer-vaccine",
    "studio": "case-study",
    "title": "Personalized Neoantigen mRNA Immunotherapy",
    "subtitle": "Why combining a 34-neoantigen mRNA vaccine with PD-1 blockade cut melanoma recurrence by 44%",
    "category": "Medicine",
    "level": "Advanced · Long",
    "emoji": "💉",
    "tags": [
      "Medicine",
      "Oncology",
      "mRNA",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-med-mrna-cancer-vaccine.json"
  },
  {
    "slug": "cs-psych-spaced-retrieval-illusions",
    "studio": "case-study",
    "title": "Why Highlighting Feels Productive Yet Fails",
    "subtitle": "Comparing re-reading fluency illusions against spaced active retrieval 30 days after study",
    "category": "Psychology",
    "level": "Beginner · Brief",
    "emoji": "📖",
    "tags": [
      "Psychology",
      "Learning Science",
      "Memory",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-psych-spaced-retrieval-illusions.json"
  },
  {
    "slug": "cs-hist-ancient-dna-steppe-migrations",
    "studio": "case-study",
    "title": "Rewriting Bronze Age Europe with Ancient DNA",
    "subtitle": "How petrous-bone palaeogenomics resolved a century-old debate between cultural diffusion and mass migration",
    "category": "History",
    "level": "Advanced · Very Long",
    "emoji": "🧬",
    "tags": [
      "History",
      "Genomics",
      "Bronze Age",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-hist-ancient-dna-steppe-migrations.json"
  },
  {
    "slug": "cs-biz-semiconductor-fab-capex",
    "studio": "case-study",
    "title": "The $20 Billion Fab Utilization Trap",
    "subtitle": "Why a leading-edge 2nm foundry bleeds cash below 78% wafer utilization even with strong per-wafer selling prices",
    "category": "Business",
    "level": "Advanced · Very Long",
    "emoji": "🏭",
    "tags": [
      "Business",
      "Semiconductors",
      "Finance",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-biz-semiconductor-fab-capex.json"
  },
  {
    "slug": "cs-music-microtonal-just-intonation",
    "studio": "case-study",
    "title": "Beating Harmonics in 31-TET & Just Intonation",
    "subtitle": "Why a choir singing pure 5:4 major thirds drifts downward by a syntonic comma after four chord changes",
    "category": "Music",
    "level": "Intermediate · Brief",
    "emoji": "🎹",
    "tags": [
      "Music",
      "Acoustics",
      "Tuning",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-music-microtonal-just-intonation.json"
  },
  {
    "slug": "cs-lang-french-liaison-register",
    "studio": "case-study",
    "title": "Obligatory, Optional & Forbidden French Liaison",
    "subtitle": "Decoding why \"les amis\" requires [z], \"et un\" forbids [t], and optional liaisons signal social register",
    "category": "Languages",
    "level": "Intermediate · Normal",
    "emoji": "🥐",
    "tags": [
      "Languages",
      "French",
      "Sociolinguistics"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-lang-french-liaison-register.json"
  },
  {
    "slug": "cs-clim-perovskite-tandem-degradation",
    "studio": "case-study",
    "title": "33% Efficient Today, 18% Next Summer",
    "subtitle": "Solving halide ion migration and moisture ingress in commercial perovskite–silicon tandem solar cells",
    "category": "Climate & Energy",
    "level": "Intermediate · Normal",
    "emoji": "☀️",
    "tags": [
      "Climate & Energy",
      "Solar",
      "Materials"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-clim-perovskite-tandem-degradation.json"
  },
  {
    "slug": "cs-space-sim2real-humanoid-locomotion",
    "studio": "case-study",
    "title": "Why the Walking Robot Tripped Outside the Lab",
    "subtitle": "Bridging the sim-to-real gap when a bipedal RL controller failed on wet gravel despite 99.8% physics-simulator success",
    "category": "Space & Robotics",
    "level": "Intermediate · Normal",
    "emoji": "🦾",
    "tags": [
      "Space & Robotics",
      "Robotics",
      "Sim-to-Real"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-space-sim2real-humanoid-locomotion.json"
  },
  {
    "slug": "cs-law-algorithmic-antitrust-collusion",
    "studio": "case-study",
    "title": "Hub-and-Spoke Pricing Without a Smoke-Filled Room",
    "subtitle": "How competing landlords feeding private occupancy data into one shared pricing algorithm drew antitrust enforcement",
    "category": "Law & Policy",
    "level": "Intermediate · Brief",
    "emoji": "🏢",
    "tags": [
      "Law & Policy",
      "Antitrust",
      "Algorithms",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-law-algorithmic-antitrust-collusion.json"
  },
  {
    "slug": "cs-econ-realtime-fraud-false-positives",
    "studio": "case-study",
    "title": "Stopping Instant-Payment Scams Without Blocking Real Users",
    "subtitle": "Why tightening a rule-based fraud filter cut scam losses 28% yet cost 4× more in abandoned legitimate checkouts",
    "category": "Economics & FinTech",
    "level": "Intermediate · Brief",
    "emoji": "💳",
    "tags": [
      "Economics & FinTech",
      "FinTech",
      "Risk Modeling",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-econ-realtime-fraud-false-positives.json"
  },
  {
    "slug": "cs-ai-synthetic-model-collapse",
    "studio": "case-study",
    "title": "Recursive Echoes in Synthetic Data",
    "subtitle": "How training generation-4 models on unverified web-scraped AI outputs erased rare domain knowledge",
    "category": "AI",
    "level": "Intermediate · Long",
    "emoji": "🪞",
    "tags": [
      "AI",
      "Synthetic Data",
      "Model Collapse",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-ai-synthetic-model-collapse.json"
  },
  {
    "slug": "cs-cyber-passkey-phishing-aitm",
    "studio": "case-study",
    "title": "Bypassing MFA Without Passkeys",
    "subtitle": "How an Adversary-in-the-Middle reverse proxy stole authenticated sessions right through SMS and TOTP codes",
    "category": "Cybersecurity",
    "level": "Intermediate · Normal",
    "emoji": "🔑",
    "tags": [
      "Cybersecurity",
      "Passkeys",
      "MFA",
      "Identity"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-cyber-passkey-phishing-aitm.json"
  },
  {
    "slug": "cs-eng-rust-async-deadlock",
    "studio": "case-study",
    "title": "The Starved Tokio Executor",
    "subtitle": "How one synchronous compression call froze 10,000 concurrent async connections in Rust",
    "category": "Engineering",
    "level": "Intermediate · Brief",
    "emoji": "🦀",
    "tags": [
      "Engineering",
      "Rust",
      "Async",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-eng-rust-async-deadlock.json"
  },
  {
    "slug": "cs-math-differential-privacy-budget",
    "studio": "case-study",
    "title": "When Epsilon Leaks the Outlier",
    "subtitle": "Auditing a census-style health API whose repeated queries silently burned its privacy budget to ε = 42",
    "category": "Math",
    "level": "Advanced · Long",
    "emoji": "🔒",
    "tags": [
      "Math",
      "Privacy",
      "Probability",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-math-differential-privacy-budget.json"
  },
  {
    "slug": "cs-sci-room-temp-superconductor-audit",
    "studio": "case-study",
    "title": "Anatomy of a False Superconductor",
    "subtitle": "How copper-sulfide impurities mimicked a 100× resistance drop and partial levitation at ambient temperature",
    "category": "Science",
    "level": "Intermediate · Long",
    "emoji": "🧲",
    "tags": [
      "Science",
      "Condensed Matter",
      "Replication",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-sci-room-temp-superconductor-audit.json"
  },
  {
    "slug": "cs-med-sepsis-ai-alert-fatigue",
    "studio": "case-study",
    "title": "Why the Hospital Sepsis Algorithm Was Ignored",
    "subtitle": "Auditing a deployed clinical AI model whose 0.84 offline AUROC collapsed to 12% positive predictive value on wards",
    "category": "Medicine",
    "level": "Intermediate · Normal",
    "emoji": "🏥",
    "tags": [
      "Medicine",
      "Clinical AI",
      "Biostatistics"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-med-sepsis-ai-alert-fatigue.json"
  },
  {
    "slug": "cs-psych-algorithmic-outrage-fatigue",
    "studio": "case-study",
    "title": "Moral Contagion vs. News Avoidance",
    "subtitle": "Why short-term moral-outrage clicks drove a 31% rise in chronic news avoidance over 12 weeks",
    "category": "Psychology",
    "level": "Intermediate · Normal",
    "emoji": "📱",
    "tags": [
      "Psychology",
      "Media",
      "Behavioral Science"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-psych-algorithmic-outrage-fatigue.json"
  },
  {
    "slug": "cs-hist-1918-public-health-npi",
    "studio": "case-study",
    "title": "Philadelphia vs. St. Louis: Timing Interventions",
    "subtitle": "Why a 14-day delay in canceling a 1918 parade doubled peak epidemic mortality without saving the local economy",
    "category": "History",
    "level": "Beginner · Brief",
    "emoji": "🏛️",
    "tags": [
      "History",
      "Public Health",
      "Epidemiology",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-hist-1918-public-health-npi.json"
  },
  {
    "slug": "cs-biz-marketplace-liquidity-coldstart",
    "studio": "case-study",
    "title": "Solving Two-Sided Marketplace Chicken-and-Egg",
    "subtitle": "Why launching nationally with $4M in ads produced 8% match rates while focusing on one zip code hit 64%",
    "category": "Business",
    "level": "Intermediate · Normal",
    "emoji": "🏪",
    "tags": [
      "Business",
      "Marketplaces",
      "Growth"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-biz-marketplace-liquidity-coldstart.json"
  },
  {
    "slug": "cs-music-concert-hall-acoustics",
    "studio": "case-study",
    "title": "Why the Renovated Concert Hall Sounded Dry",
    "subtitle": "Diagnosing why replacing plush seats and adding angled ceiling clouds stripped symphonic warmth",
    "category": "Music",
    "level": "Intermediate · Normal",
    "emoji": "🎻",
    "tags": [
      "Music",
      "Acoustics",
      "Architecture"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-music-concert-hall-acoustics.json"
  },
  {
    "slug": "cs-lang-bilingual-code-switching",
    "studio": "case-study",
    "title": "The Hidden Grammar of Bilingual Code-Switching",
    "subtitle": "Proving why bilinguals effortlessly say \"I saw la casa\" yet instinctively reject \"*I saw the casa roja-s\"",
    "category": "Languages",
    "level": "Intermediate · Long",
    "emoji": "🗣️",
    "tags": [
      "Languages",
      "Linguistics",
      "Bilingualism",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-lang-bilingual-code-switching.json"
  },
  {
    "slug": "cs-clim-direct-air-capture-thermodynamics",
    "studio": "case-study",
    "title": "The Minimum Energy Wall in Direct Air Capture",
    "subtitle": "Why pulling 420 ppm CO₂ out of open air carries a hard thermodynamic floor that makes clean heat non-negotiable",
    "category": "Climate & Energy",
    "level": "Intermediate · Brief",
    "emoji": "🌬️",
    "tags": [
      "Climate & Energy",
      "Thermodynamics",
      "DAC",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-clim-direct-air-capture-thermodynamics.json"
  },
  {
    "slug": "cs-space-vla-manipulation-failures",
    "studio": "case-study",
    "title": "Vision-Language-Action Grasping Under Occlusion",
    "subtitle": "Why a generalist VLA robot policy crushed mugs and dropped translucent cups without tactile force feedback",
    "category": "Space & Robotics",
    "level": "Intermediate · Brief",
    "emoji": "🤖",
    "tags": [
      "Space & Robotics",
      "VLA",
      "Manipulation",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-space-vla-manipulation-failures.json"
  },
  {
    "slug": "cs-ai-mechanistic-sae",
    "studio": "case-study",
    "title": "Inside the Sparse Autoencoder",
    "subtitle": "Untangling polysemantic neurons into steerable monosemantic circuits without lobotomizing capabilities",
    "category": "AI",
    "level": "Advanced · Very Long",
    "emoji": "🔬",
    "tags": [
      "AI",
      "Mechanistic Interpretability",
      "SAE",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-ai-mechanistic-sae.json"
  },
  {
    "slug": "cs-cyber-ebpf-rootkit-detection",
    "studio": "case-study",
    "title": "Ghosts in Kernel Space",
    "subtitle": "Hunting a stealthy eBPF rootkit that hid malicious processes from ps, top, and user-space EDR agents",
    "category": "Cybersecurity",
    "level": "Advanced · Long",
    "emoji": "🐧",
    "tags": [
      "Cybersecurity",
      "eBPF",
      "Linux",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-cyber-ebpf-rootkit-detection.json"
  },
  {
    "slug": "cs-eng-silicon-photonics-link",
    "studio": "case-study",
    "title": "Optical Interconnect Thermal Drift",
    "subtitle": "Why co-packaged 1.6 Tbps optical links dropped packets whenever adjacent switch ASICs warmed by 4 °C",
    "category": "Engineering",
    "level": "Advanced · Normal",
    "emoji": "💡",
    "tags": [
      "Engineering",
      "Photonics",
      "Networking"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-eng-silicon-photonics-link.json"
  },
  {
    "slug": "cs-math-chaos-lorenz-lyapunov",
    "studio": "case-study",
    "title": "Why 14-Day Weather Forecasts Diverge",
    "subtitle": "Measuring exponential error growth and the fundamental predictability wall in chaotic dynamical systems",
    "category": "Math",
    "level": "Beginner · Brief",
    "emoji": "🦋",
    "tags": [
      "Math",
      "Chaos Theory",
      "Dynamical Systems",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-math-chaos-lorenz-lyapunov.json"
  },
  {
    "slug": "cs-sci-microplastics-blood-brain",
    "studio": "case-study",
    "title": "Nanoplastics Crossing Biological Barriers",
    "subtitle": "Separating genuine sub-micron polymer bioaccumulation from lab-air and lipid mass-spec interference",
    "category": "Science",
    "level": "Intermediate · Normal",
    "emoji": "🧪",
    "tags": [
      "Science",
      "Toxicology",
      "Analytical Chemistry"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-sci-microplastics-blood-brain.json"
  },
  {
    "slug": "cs-med-circadian-shift-metabolic",
    "studio": "case-study",
    "title": "Night-Shift Insulin Resistance",
    "subtitle": "Why eating the exact same meal at 2 AM produces a 42% higher glucose spike than at 8 AM",
    "category": "Medicine",
    "level": "Beginner · Brief",
    "emoji": "🌙",
    "tags": [
      "Medicine",
      "Circadian Biology",
      "Metabolism",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-med-circadian-shift-metabolic.json"
  },
  {
    "slug": "cs-psych-psychedelic-neuroplasticity-trials",
    "studio": "case-study",
    "title": "Unblinding Confounds in Assisted-Therapy Trials",
    "subtitle": "Why FDA advisory panels scrutinized dramatic Phase-3 PTSD trial scores for functional unblinding and expectancy bias",
    "category": "Psychology",
    "level": "Advanced · Very Long",
    "emoji": "🧪",
    "tags": [
      "Psychology",
      "Clinical Trials",
      "Methodology",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-psych-psychedelic-neuroplasticity-trials.json"
  },
  {
    "slug": "cs-hist-semiconductor-bell-labs-fairchild",
    "studio": "case-study",
    "title": "The Planar Breakthrough That Built Silicon Valley",
    "subtitle": "How Jean Hoerni’s silicon-dioxide passivation layer turned fragile lab transistors into mass-producible integrated circuits",
    "category": "History",
    "level": "Intermediate · Normal",
    "emoji": "🔌",
    "tags": [
      "History",
      "Semiconductors",
      "Innovation"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-hist-semiconductor-bell-labs-fairchild.json"
  },
  {
    "slug": "cs-biz-ab-test-peeking-p-hacking",
    "studio": "case-study",
    "title": "The Phantom 14% Conversion Lift",
    "subtitle": "How checking an A/B test dashboard every morning and stopping at p < 0.05 inflated false positives to 31%",
    "category": "Business",
    "level": "Beginner · Brief",
    "emoji": "📊",
    "tags": [
      "Business",
      "Experimentation",
      "Analytics",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-biz-ab-test-peeking-p-hacking.json"
  },
  {
    "slug": "cs-ai-agentic-tool-loop",
    "studio": "case-study",
    "title": "The Runaway MCP Agent",
    "subtitle": "Tracing an autonomous coding agent that burned 420 tool calls and $190 in 11 minutes",
    "category": "AI",
    "level": "Intermediate · Normal",
    "emoji": "🤖",
    "tags": [
      "AI",
      "Agents",
      "MCP",
      "Reliability"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-ai-agentic-tool-loop.json"
  },
  {
    "slug": "cs-cyber-deepfake-voice-wire",
    "studio": "case-study",
    "title": "The Cloned CFO Wire Transfer",
    "subtitle": "How 15 seconds of public earnings-call audio enabled a real-time deepfake voice scam",
    "category": "Cybersecurity",
    "level": "Beginner · Brief",
    "emoji": "🎙️",
    "tags": [
      "Cybersecurity",
      "Deepfake",
      "Social Engineering",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-cyber-deepfake-voice-wire.json"
  },
  {
    "slug": "cs-eng-cfrp-delamination",
    "studio": "case-study",
    "title": "Hidden Delamination Under Paint",
    "subtitle": "Uncovering barely visible impact damage inside a carbon-fiber wing panel using phased-array ultrasound",
    "category": "Engineering",
    "level": "Intermediate · Normal",
    "emoji": "✈️",
    "tags": [
      "Engineering",
      "Aerospace",
      "Materials"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-eng-cfrp-delamination.json"
  },
  {
    "slug": "cs-math-tropical-geometry-neural",
    "studio": "case-study",
    "title": "Piecewise Linear Polytopes in ReLU Nets",
    "subtitle": "Why deep narrow neural networks slice input space into exponentially more linear regions than wide shallow nets",
    "category": "Math",
    "level": "Advanced · Normal",
    "emoji": "📐",
    "tags": [
      "Math",
      "Deep Learning Theory",
      "Geometry"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-math-tropical-geometry-neural.json"
  },
  {
    "slug": "cs-sci-mycelium-wood-wide-web",
    "studio": "case-study",
    "title": "Testing the Forest Internet Hypothesis",
    "subtitle": "Auditing carbon-isotope evidence and citation bias behind claims that mother trees intentionally feed seedlings",
    "category": "Science",
    "level": "Beginner · Brief",
    "emoji": "🍄",
    "tags": [
      "Science",
      "Ecology",
      "Meta-Science",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-sci-mycelium-wood-wide-web.json"
  },
  {
    "slug": "cs-med-bci-speech-decoding",
    "studio": "case-study",
    "title": "Decoding Attempted Speech at 78 Words/Min",
    "subtitle": "Why an intracortical speech BCI needed daily unsupervised recalibration to keep word error rate below 3%",
    "category": "Medicine",
    "level": "Advanced · Normal",
    "emoji": "🧠",
    "tags": [
      "Medicine",
      "Neurotech",
      "BCI"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-med-bci-speech-decoding.json"
  },
  {
    "slug": "cs-ai-fp4-quantization-drift",
    "studio": "case-study",
    "title": "Outlier Channels at FP4 Precision",
    "subtitle": "Why naive 4-bit quantization collapsed coding accuracy by 28% despite tiny average weight error",
    "category": "AI",
    "level": "Intermediate · Brief",
    "emoji": "⚖️",
    "tags": [
      "AI",
      "Quantization",
      "FP4",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-ai-fp4-quantization-drift.json"
  },
  {
    "slug": "cs-cyber-cloud-iam-privesc",
    "studio": "case-study",
    "title": "Cross-Account Role Chaining",
    "subtitle": "How a read-only CI contractor role escalated to production admin through three transitive trust hops",
    "category": "Cybersecurity",
    "level": "Intermediate · Normal",
    "emoji": "☁️",
    "tags": [
      "Cybersecurity",
      "Cloud IAM",
      "Zero Trust"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-cyber-cloud-iam-privesc.json"
  },
  {
    "slug": "cs-ai-diffusion-flow-matching",
    "studio": "case-study",
    "title": "Blurry Hands in Rectified Flow",
    "subtitle": "Diagnosing why aggressive classifier-free guidance oversaturated textures and warped fine anatomy",
    "category": "AI",
    "level": "Intermediate · Normal",
    "emoji": "🎨",
    "tags": [
      "AI",
      "Diffusion",
      "Flow Matching",
      "Vision"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-ai-diffusion-flow-matching.json"
  }
];
