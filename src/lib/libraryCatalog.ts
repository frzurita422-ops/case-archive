/* ============================================================================
   Case Archive — Demo Library Catalog (856 Pre-Validated JSON Demos · 740 Case Studies · 104 Slide Decks)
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
  },
  {
    "slug": "cs-ai-speculative-decoding-stall",
    "studio": "case-study",
    "title": "When Speculative Decoding Slows Down",
    "subtitle": "Why pairing a 1B draft model with a 70B verifier degraded throughput on domain-specific medical coding",
    "category": "AI",
    "level": "Advanced · Normal",
    "emoji": "⚡",
    "tags": [
      "AI",
      "Speculative Decoding",
      "Inference"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-ai-speculative-decoding-stall.json"
  },
  {
    "slug": "cs-cyber-oauth-consent-phishing",
    "studio": "case-study",
    "title": "One Click Granted Mail.ReadWrite Forever",
    "subtitle": "How a malicious OAuth app harvested executive emails without stealing a single password or bypassing MFA",
    "category": "Cybersecurity",
    "level": "Intermediate · Normal",
    "emoji": "🪝",
    "tags": [
      "Cybersecurity",
      "OAuth",
      "Identity"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-cyber-oauth-consent-phishing.json"
  },
  {
    "slug": "cs-eng-distributed-clock-skew-spanners",
    "studio": "case-study",
    "title": "Time Travel Bugs in Multi-Region Databases",
    "subtitle": "How a 140 ms NTP clock jump broke causal ordering across continents—and how bounded uncertainty wait fixes it",
    "category": "Engineering",
    "level": "Advanced · Long",
    "emoji": "⏱️",
    "tags": [
      "Engineering",
      "Distributed Systems",
      "Databases",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-eng-distributed-clock-skew-spanners.json"
  },
  {
    "slug": "cs-math-double-descent-interpolation",
    "studio": "case-study",
    "title": "Beyond the Bias–Variance U-Curve: Double Descent",
    "subtitle": "Why adding MORE parameters past 100% training interpolation unexpectedly LOWERED test error again",
    "category": "Math",
    "level": "Advanced · Long",
    "emoji": "📈",
    "tags": [
      "Math",
      "Statistical Learning",
      "Double Descent",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-math-double-descent-interpolation.json"
  },
  {
    "slug": "cs-sci-nuclear-fusion-ignition-gain",
    "studio": "case-study",
    "title": "Target Gain vs. Wall-Plug Gain in Laser Fusion",
    "subtitle": "Decoding why NIF’s historic Q_target > 2.0 ignition milestone still requires a 100× leap in laser efficiency for grid power",
    "category": "Science",
    "level": "Intermediate · Long",
    "emoji": "☀️",
    "tags": [
      "Science",
      "Fusion",
      "Physics",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-sci-nuclear-fusion-ignition-gain.json"
  },
  {
    "slug": "cs-med-blood-biomarker-alzheimers",
    "studio": "case-study",
    "title": "Blood p-Tau217 vs. Amyloid PET Scans",
    "subtitle": "Evaluating how a simple plasma p-Tau217 blood test matched 92% spinal-tap accuracy—and why asymptomatic screening still risks harm",
    "category": "Medicine",
    "level": "Intermediate · Long",
    "emoji": "🧠",
    "tags": [
      "Medicine",
      "Neurology",
      "Biomarkers",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-med-blood-biomarker-alzheimers.json"
  },
  {
    "slug": "cs-psych-interleaved-practice-math",
    "studio": "case-study",
    "title": "Why Blocked Homework Feels Smooth Yet Fails on Exams",
    "subtitle": "How mixing problem types (interleaving) cut homework accuracy 18% yet doubled exam problem-selection accuracy",
    "category": "Psychology",
    "level": "Beginner · Brief",
    "emoji": "🔀",
    "tags": [
      "Psychology",
      "Education",
      "Learning",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-psych-interleaved-practice-math.json"
  },
  {
    "slug": "cs-hist-printing-press-information",
    "studio": "case-study",
    "title": "Gutenberg’s Alloy & Europe’s Information Explosion",
    "subtitle": "Why movable metal type cut book prices 80% within 50 years—and why hand-copied errors actually got fixed faster in print",
    "category": "History",
    "level": "Beginner · Normal",
    "emoji": "🖨️",
    "tags": [
      "History",
      "Technology",
      "Information"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-hist-printing-press-information.json"
  },
  {
    "slug": "cs-biz-freemium-paywall-conversion",
    "studio": "case-study",
    "title": "When a Generous Free Tier Cannibalizes Pro Upgrades",
    "subtitle": "Diagnosing why raising free-tier limits doubled active users while shrinking paid conversion from 4.8% to 1.9%",
    "category": "Business",
    "level": "Intermediate · Normal",
    "emoji": "💎",
    "tags": [
      "Business",
      "Product-Led Growth",
      "Pricing"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-biz-freemium-paywall-conversion.json"
  },
  {
    "slug": "cs-music-spatial-atmos-downmix",
    "studio": "case-study",
    "title": "When a Dolby Atmos Mix Collapses on Stereo Earbuds",
    "subtitle": "Diagnosing comb-filtering phase cancellation when 3D object mixes fold down to binaural headphones and mono speakers",
    "category": "Music",
    "level": "Intermediate · Normal",
    "emoji": "🔊",
    "tags": [
      "Music",
      "Spatial Audio",
      "Dolby Atmos"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-music-spatial-atmos-downmix.json"
  },
  {
    "slug": "cs-lang-spaced-input-comprehension",
    "studio": "case-study",
    "title": "The 95% Comprehensible Input Threshold",
    "subtitle": "Why jumping straight into native novels with 75% word familiarity stalled vocabulary growth compared to 95% graded reading",
    "category": "Languages",
    "level": "Intermediate · Normal",
    "emoji": "📚",
    "tags": [
      "Languages",
      "SLA",
      "Reading Science"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-lang-spaced-input-comprehension.json"
  },
  {
    "slug": "cs-clim-sodium-ion-cold-weather",
    "studio": "case-study",
    "title": "Sodium-Ion Batteries at -20 °C",
    "subtitle": "Why lower-density sodium-ion cells beat LFP lithium packs in sub-zero grid storage and winter urban micro-EVs",
    "category": "Climate & Energy",
    "level": "Intermediate · Normal",
    "emoji": "🧂",
    "tags": [
      "Climate & Energy",
      "Sodium-Ion",
      "Storage"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-clim-sodium-ion-cold-weather.json"
  },
  {
    "slug": "cs-space-lunar-south-pole-regolith",
    "studio": "case-study",
    "title": "Razor-Sharp Moon Dust in Rover Seals",
    "subtitle": "Why electrostatically charged lunar regolith seized Artemis-class test rover bearings within 48 hours of simulated sunlight",
    "category": "Space & Robotics",
    "level": "Intermediate · Long",
    "emoji": "🌒",
    "tags": [
      "Space & Robotics",
      "Lunar",
      "Artemis",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-space-lunar-south-pole-regolith.json"
  },
  {
    "slug": "cs-law-synthetic-biometrics-privacy",
    "studio": "case-study",
    "title": "Facial Embeddings & Biometric Consent Liability",
    "subtitle": "Why storing \"irreversible\" 512-dimensional face vectors still triggered strict biometric-privacy statutory damages",
    "category": "Law & Policy",
    "level": "Intermediate · Normal",
    "emoji": "🧬",
    "tags": [
      "Law & Policy",
      "Privacy",
      "Biometrics"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-law-synthetic-biometrics-privacy.json"
  },
  {
    "slug": "cs-econ-cbdc-instant-rails-fednow",
    "studio": "case-study",
    "title": "Instant Settlement vs. Commercial Bank Disintermediation",
    "subtitle": "Comparing fast private-bank rails (Pix / UPI / FedNow) against retail Central Bank Digital Currencies during financial stress",
    "category": "Economics & FinTech",
    "level": "Intermediate · Normal",
    "emoji": "⚡",
    "tags": [
      "Economics & FinTech",
      "Payments",
      "Central Banking"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-econ-cbdc-instant-rails-fednow.json"
  },
  {
    "slug": "cs-ai-multimodal-ocr-blindspots",
    "studio": "case-study",
    "title": "Misreading Fine Print in Vision-Language Models",
    "subtitle": "Why resizing a 300-DPI invoice to 336×336 patches caused a VLM to hallucinate decimal points",
    "category": "AI",
    "level": "Beginner · Brief",
    "emoji": "👁️",
    "tags": [
      "AI",
      "Vision-Language",
      "OCR",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-ai-multimodal-ocr-blindspots.json"
  },
  {
    "slug": "cs-cyber-memory-safety-use-after-free",
    "studio": "case-study",
    "title": "Dangling Pointers in a High-Speed Media Parser",
    "subtitle": "Tracing a zero-click Use-After-Free heap exploit in C++ and evaluating hardware MTE + Rust migration trade-offs",
    "category": "Cybersecurity",
    "level": "Advanced · Long",
    "emoji": "🧱",
    "tags": [
      "Cybersecurity",
      "Memory Safety",
      "Exploit Mitigation",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-cyber-memory-safety-use-after-free.json"
  },
  {
    "slug": "cs-eng-3d-printed-rocket-fatigue",
    "studio": "case-study",
    "title": "Micro-Pores in 3D-Printed Inconel Turbopumps",
    "subtitle": "Why additive-manufactured rocket impellers failed high-cycle fatigue at 60% of forged design life",
    "category": "Engineering",
    "level": "Intermediate · Normal",
    "emoji": "🔧",
    "tags": [
      "Engineering",
      "Additive Mfg",
      "Metallurgy"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-eng-3d-printed-rocket-fatigue.json"
  },
  {
    "slug": "cs-math-causal-dag-collider-bias",
    "studio": "case-study",
    "title": "When Controlling for a Variable Invents Fake Correlation",
    "subtitle": "Exposing Berkson’s collider bias inside hospital EHR studies that made smoking look protective against severe infection",
    "category": "Math",
    "level": "Intermediate · Normal",
    "emoji": "🔀",
    "tags": [
      "Math",
      "Causal Inference",
      "Statistics"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-math-causal-dag-collider-bias.json"
  },
  {
    "slug": "cs-sci-amoc-ocean-circulation",
    "studio": "case-study",
    "title": "Freshwater Salinity Signals in the North Atlantic",
    "subtitle": "Evaluating early-warning variance indicators and meltwater feedback loops in the Atlantic Meridional Overturning Circulation (AMOC)",
    "category": "Science",
    "level": "Advanced · Very Long",
    "emoji": "🌊",
    "tags": [
      "Science",
      "Oceanography",
      "Climate Physics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-sci-amoc-ocean-circulation.json"
  },
  {
    "slug": "cs-med-car-t-autoimmune-lupus",
    "studio": "case-study",
    "title": "Resetting the Immune System in Severe Lupus",
    "subtitle": "How CD19 CAR-T cells originally built for leukemia achieved drug-free remission in refractory autoimmune disease",
    "category": "Medicine",
    "level": "Advanced · Very Long",
    "emoji": "🛡️",
    "tags": [
      "Medicine",
      "Immunology",
      "CAR-T",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-med-car-t-autoimmune-lupus.json"
  },
  {
    "slug": "cs-psych-goodharts-law-metrics",
    "studio": "case-study",
    "title": "When a Target Stops Being a Good Measure",
    "subtitle": "How tying support bonuses to 4-minute call handle time spiked repeat call-backs by 64%",
    "category": "Psychology",
    "level": "Intermediate · Normal",
    "emoji": "🎯",
    "tags": [
      "Psychology",
      "Incentives",
      "Behavioral Econ"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-psych-goodharts-law-metrics.json"
  },
  {
    "slug": "cs-hist-roman-concrete-self-healing",
    "studio": "case-study",
    "title": "Why 2,000-Year-Old Roman Seawalls Heal Their Own Cracks",
    "subtitle": "How 2023–2025 spectroscopy solved the mystery of white lime clasts and hot-mixed pozzolanic marine concrete",
    "category": "History",
    "level": "Intermediate · Normal",
    "emoji": "🏛️",
    "tags": [
      "History",
      "Materials",
      "Ancient Rome"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-hist-roman-concrete-self-healing.json"
  },
  {
    "slug": "cs-biz-nearshoring-tariff-resilience",
    "studio": "case-study",
    "title": "China+1 Supply Chain Hidden Sub-Tier Dependency",
    "subtitle": "Why moving final assembly to Mexico still left 82% of an electronics firm’s bill-of-materials exposed to a single coastal port",
    "category": "Business",
    "level": "Intermediate · Long",
    "emoji": "🚢",
    "tags": [
      "Business",
      "Supply Chain",
      "Geopolitics",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-biz-nearshoring-tariff-resilience.json"
  },
  {
    "slug": "cs-music-ai-stem-separation-bleed",
    "studio": "case-study",
    "title": "Separating Vocals & Guitar from a 1968 Mono Tape",
    "subtitle": "How hybrid time-frequency transformer models unmixed mono archival recordings—and where harmonic overlap still bleeds",
    "category": "Music",
    "level": "Beginner · Brief",
    "emoji": "🎸",
    "tags": [
      "Music",
      "Audio AI",
      "Restoration",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-music-ai-stem-separation-bleed.json"
  },
  {
    "slug": "cs-lang-japanese-wa-vs-ga",
    "studio": "case-study",
    "title": "Solving Japanese は (Wa) vs. が (Ga) Once and For All",
    "subtitle": "How shifting from \"subject\" to \"known topic vs. new spotlight\" makes Japanese sentence structure click instantly",
    "category": "Languages",
    "level": "Beginner · Brief",
    "emoji": "🌸",
    "tags": [
      "Languages",
      "Japanese",
      "Grammar",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-lang-japanese-wa-vs-ga.json"
  },
  {
    "slug": "cs-clim-hvdc-interconnection-queue",
    "studio": "case-study",
    "title": "2,600 GW Stuck in the Grid Interconnection Queue",
    "subtitle": "Why solar and battery projects ready to build wait 5+ years to plug into transmission—and how Grid-Enhancing Technologies unlock capacity fast",
    "category": "Climate & Energy",
    "level": "Intermediate · Long",
    "emoji": "🗼",
    "tags": [
      "Climate & Energy",
      "Grid",
      "Transmission",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-clim-hvdc-interconnection-queue.json"
  },
  {
    "slug": "cs-space-autonomous-drone-gps-denied",
    "studio": "case-study",
    "title": "Navigating Without GPS Inside Underground Tunnels",
    "subtitle": "How Visual-Inertial Odometry (VIO) + LiDAR SLAM kept autonomous inspection drones on course when GPS vanished and IMU drifted",
    "category": "Space & Robotics",
    "level": "Intermediate · Normal",
    "emoji": "🛸",
    "tags": [
      "Space & Robotics",
      "SLAM",
      "Autonomous Drones"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-space-autonomous-drone-gps-denied.json"
  },
  {
    "slug": "cs-law-open-source-ai-license-wash",
    "studio": "case-study",
    "title": "Open-Weight vs. Open-Source AI Licensing Traps",
    "subtitle": "Why a startup built its enterprise product on a \"free open\" model—then discovered a 700M-MAU and non-compete restriction in the license",
    "category": "Law & Policy",
    "level": "Intermediate · Brief",
    "emoji": "⚖️",
    "tags": [
      "Law & Policy",
      "Open Source",
      "AI Governance",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-law-open-source-ai-license-wash.json"
  },
  {
    "slug": "cs-econ-stablecoin-depeg-reserves",
    "studio": "case-study",
    "title": "Why a 1:1 Dollar-Backed Stablecoin Traded at $0.87",
    "subtitle": "Tracing weekend banking-rail closure and reserve-concentration panic during a 48-hour secondary-market de-peg",
    "category": "Economics & FinTech",
    "level": "Intermediate · Long",
    "emoji": "🪙",
    "tags": [
      "Economics & FinTech",
      "Stablecoins",
      "Liquidity",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-econ-stablecoin-depeg-reserves.json"
  },
  {
    "slug": "cs-ai-lora-catastrophic-forgetting",
    "studio": "case-study",
    "title": "Fine-Tuning That Erased Safety & Math",
    "subtitle": "How 2,000 narrow JSON-formatting LoRA examples degraded general reasoning and safety guardrails by 19%",
    "category": "AI",
    "level": "Intermediate · Long",
    "emoji": "🧬",
    "tags": [
      "AI",
      "LoRA",
      "Fine-Tuning",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-ai-lora-catastrophic-forgetting.json"
  },
  {
    "slug": "cs-cyber-ransomware-backup-immutability",
    "studio": "case-study",
    "title": "When Backups Get Encrypted First",
    "subtitle": "Why a hospital’s nightly cloud backups vanished 20 minutes before ransomware locked clinical workstations",
    "category": "Cybersecurity",
    "level": "Beginner · Brief",
    "emoji": "🗄️",
    "tags": [
      "Cybersecurity",
      "Ransomware",
      "Resilience",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-cyber-ransomware-backup-immutability.json"
  },
  {
    "slug": "cs-eng-megawatt-ev-charging-grid",
    "studio": "case-study",
    "title": "Megawatt Truck Charging & Transformer Harmonics",
    "subtitle": "Solving overheating substation transformers when six 1.2 MW electric semi chargers ramp simultaneously",
    "category": "Engineering",
    "level": "Intermediate · Normal",
    "emoji": "🚛",
    "tags": [
      "Engineering",
      "Power Electronics",
      "EVs"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-eng-megawatt-ev-charging-grid.json"
  },
  {
    "slug": "cs-math-zero-knowledge-polynomials",
    "studio": "case-study",
    "title": "Proving a Million-Step Computation in 200 Bytes",
    "subtitle": "How Schwartz–Zippel polynomial identity testing powers succinct Zero-Knowledge SNARKs without revealing private inputs",
    "category": "Math",
    "level": "Advanced · Very Long",
    "emoji": "🎩",
    "tags": [
      "Math",
      "Cryptography",
      "ZK-SNARKs",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-math-zero-knowledge-polynomials.json"
  },
  {
    "slug": "cs-sci-ai-weather-graphcast-extremes",
    "studio": "case-study",
    "title": "AI Weather Models vs. Category-5 Hurricane Peaks",
    "subtitle": "Why GraphCast and GenCast beat physics supercomputers on track accuracy—yet initially underpredicted extreme peak winds",
    "category": "Science",
    "level": "Intermediate · Normal",
    "emoji": "🌪️",
    "tags": [
      "Science",
      "Meteorology",
      "AI for Science"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-sci-ai-weather-graphcast-extremes.json"
  },
  {
    "slug": "cs-med-wearable-afib-false-positives",
    "studio": "case-study",
    "title": "Smartwatch AFib Alerts in Healthy 25-Year-Olds",
    "subtitle": "Why a 98%-specific smartwatch algorithm still produces mostly false alarms in low-prevalence young adults",
    "category": "Medicine",
    "level": "Beginner · Brief",
    "emoji": "⌚",
    "tags": [
      "Medicine",
      "Digital Health",
      "Bayes",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-med-wearable-afib-false-positives.json"
  },
  {
    "slug": "cs-psych-replication-crisis-power",
    "studio": "case-study",
    "title": "Why Classic Priming Effects Vanished in Pre-Registered Trials",
    "subtitle": "Auditing small-sample power, researcher degrees of freedom, and publication bias in behavioral science",
    "category": "Psychology",
    "level": "Intermediate · Long",
    "emoji": "🔬",
    "tags": [
      "Psychology",
      "Meta-Science",
      "Statistics",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-psych-replication-crisis-power.json"
  },
  {
    "slug": "cs-hist-longitude-harrison-chronometer",
    "studio": "case-study",
    "title": "Solving Longitude at Sea: Clocks vs. Stars",
    "subtitle": "Why John Harrison’s bimetallic pocket watch H4 beat the Royal Observatory’s lunar-distance astronomers",
    "category": "History",
    "level": "Beginner · Brief",
    "emoji": "🧭",
    "tags": [
      "History",
      "Navigation",
      "Precision Engineering",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-hist-longitude-harrison-chronometer.json"
  },
  {
    "slug": "cs-biz-creator-economy-platform-risk",
    "studio": "case-study",
    "title": "When an Algorithm Change Cuts Reach 72% Overnight",
    "subtitle": "How a direct-to-consumer brand survived rented-audience volatility by shifting 40% of demand to owned channels",
    "category": "Business",
    "level": "Beginner · Brief",
    "emoji": "📣",
    "tags": [
      "Business",
      "Marketing",
      "Creator Economy",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-biz-creator-economy-platform-risk.json"
  },
  {
    "slug": "cs-music-rhythmic-microtiming-groove",
    "studio": "case-study",
    "title": "Why 100% Quantized Drums Feel Lifeless",
    "subtitle": "Measuring 15-millisecond laid-back snare microtiming and 1/f fractal human timing fluctuations that create pocket and groove",
    "category": "Music",
    "level": "Intermediate · Normal",
    "emoji": "🥁",
    "tags": [
      "Music",
      "Psychoacoustics",
      "Rhythm"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-music-rhythmic-microtiming-groove.json"
  },
  {
    "slug": "cs-lang-mandarin-measure-words",
    "studio": "case-study",
    "title": "Why You Can’t Say \"Three Books\" Directly in Mandarin",
    "subtitle": "Decoding the visual shape logic behind Chinese classifiers (个, 本, 张, 条, 杯) instead of rote memorization",
    "category": "Languages",
    "level": "Beginner · Brief",
    "emoji": "🀄",
    "tags": [
      "Languages",
      "Chinese",
      "Classifiers",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-lang-mandarin-measure-words.json"
  },
  {
    "slug": "cs-clim-green-steel-hydrogen-dri",
    "studio": "case-study",
    "title": "Decarbonizing Steel with Hydrogen Direct Reduction",
    "subtitle": "Why replacing blast-furnace coking coal with green H₂-DRI slashes CO₂ by 92%—and hits a high-grade iron-ore & electrolyzer bottleneck",
    "category": "Climate & Energy",
    "level": "Advanced · Very Long",
    "emoji": "🏗️",
    "tags": [
      "Climate & Energy",
      "Industrial Decarb",
      "Hydrogen",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-clim-green-steel-hydrogen-dri.json"
  },
  {
    "slug": "cs-space-mars-ingenuity-thin-air",
    "studio": "case-study",
    "title": "Flying a Helicopter in 1% Atmospheric Density",
    "subtitle": "How NASA’s Ingenuity rotorcraft pulled off 72 flights on Mars where air is thinner than 100,000 feet on Earth",
    "category": "Space & Robotics",
    "level": "Beginner · Brief",
    "emoji": "🚁",
    "tags": [
      "Space & Robotics",
      "Mars",
      "Aerodynamics",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-space-mars-ingenuity-thin-air.json"
  },
  {
    "slug": "cs-law-autonomous-vehicle-liability",
    "studio": "case-study",
    "title": "Who Is Liable When Level-3 Meets Handover Failure?",
    "subtitle": "Analyzing the legal gray zone when a driver gets 6 seconds to reclaim control from conditional highway automation",
    "category": "Law & Policy",
    "level": "Advanced · Long",
    "emoji": "🚗",
    "tags": [
      "Law & Policy",
      "Autonomous Vehicles",
      "Product Liability",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-law-autonomous-vehicle-liability.json"
  },
  {
    "slug": "cs-econ-ai-productivity-j-curve",
    "studio": "case-study",
    "title": "The AI Productivity J-Curve Paradox",
    "subtitle": "Why firms spending billions on generative AI see flat Year-1 GDP productivity before Year-4 workflow redesign unlocks gains",
    "category": "Economics & FinTech",
    "level": "Intermediate · Very Long",
    "emoji": "📈",
    "tags": [
      "Economics & FinTech",
      "Macroeconomics",
      "Productivity",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-econ-ai-productivity-j-curve.json"
  },
  {
    "slug": "cs-ai-voice-latency-turn-taking",
    "studio": "case-study",
    "title": "Awkward Pauses in Real-Time Voice AI",
    "subtitle": "Cutting conversational turn-taking latency from 2,100 ms to 340 ms by replacing cascade pipelines with semantic endpointing",
    "category": "AI",
    "level": "Intermediate · Normal",
    "emoji": "🗣️",
    "tags": [
      "AI",
      "Voice AI",
      "Real-Time Systems"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-ai-voice-latency-turn-taking.json"
  },
  {
    "slug": "cs-cyber-dns-bgp-hijack-rpki",
    "studio": "case-study",
    "title": "Two Hours When Traffic Detoured Through a Rogue AS",
    "subtitle": "Tracing a more-specific /24 BGP prefix hijack that diverted payment API traffic across another continent",
    "category": "Cybersecurity",
    "level": "Intermediate · Normal",
    "emoji": "🌐",
    "tags": [
      "Cybersecurity",
      "Networking",
      "BGP",
      "RPKI"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-cyber-dns-bgp-hijack-rpki.json"
  },
  {
    "slug": "cs-eng-edge-tinyml-sensor-drift",
    "studio": "case-study",
    "title": "Predictive Maintenance Fooled by Winter Grease",
    "subtitle": "Why a TinyML vibration sensor on factory bearings fired 400 false failure alerts every cold Monday morning",
    "category": "Engineering",
    "level": "Beginner · Brief",
    "emoji": "📡",
    "tags": [
      "Engineering",
      "IoT",
      "TinyML",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-eng-edge-tinyml-sensor-drift.json"
  },
  {
    "slug": "cs-math-kelly-criterion-overbetting",
    "studio": "case-study",
    "title": "Going Broke with a 60% Winning Edge",
    "subtitle": "Why maximizing expected value per bet leads to ruin while fractional Kelly sizing maximizes compound growth",
    "category": "Math",
    "level": "Intermediate · Brief",
    "emoji": "🎲",
    "tags": [
      "Math",
      "Probability",
      "Kelly Criterion",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-math-kelly-criterion-overbetting.json"
  },
  {
    "slug": "cs-sci-synthetic-biology-phage-therapy",
    "studio": "case-study",
    "title": "Engineering Bacteriophages Against Pan-Resistant Infections",
    "subtitle": "How evolutionary trade-off cocktails forced multidrug-resistant bacteria to drop antibiotic efflux pumps to survive phages",
    "category": "Science",
    "level": "Intermediate · Brief",
    "emoji": "🦠",
    "tags": [
      "Science",
      "Microbiology",
      "Phage Therapy",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-sci-synthetic-biology-phage-therapy.json"
  },
  {
    "slug": "sl-jp-a0-numbers-counting",
    "studio": "slide-studio",
    "title": "Japanese A0: Numbers 1–100 & Everyday Counting",
    "subtitle": "Count cleanly from いち (1) to ひゃく (100) and read prices at cafes and shops.",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "🔢",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Japanese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-jp-a0-numbers-counting.json"
  },
  {
    "slug": "sl-zh-a0-numbers-gestures",
    "studio": "slide-studio",
    "title": "Mandarin A0: Numbers 1–99 & Chinese Hand Signals",
    "subtitle": "Count effortlessly from yī (1) to jiǔshíjiǔ (99) and flash one-handed Chinese gestures for 6–10.",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "🔢",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Chinese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-zh-a0-numbers-gestures.json"
  },
  {
    "slug": "sl-fr-b1-cinema-critique",
    "studio": "slide-studio",
    "title": "Français B1 : Critiquer un Film & Exprimer son Avis",
    "subtitle": "Nuancer une critique de cinéma avec des connecteurs d’opinion, des adjectifs précis et la mise en relief.",
    "category": "Languages",
    "level": "French · B1",
    "emoji": "🎬",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "French",
      "B1"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-fr-b1-cinema-critique.json"
  },
  {
    "slug": "sl-top-quantum-qubits",
    "studio": "slide-studio",
    "title": "Quantum Computing: Qubits, Superposition & Gates",
    "subtitle": "Understand Bloch spheres, interference, and why quantum computers beat classical chips only on structured problems.",
    "category": "Science",
    "level": "Intermediate",
    "emoji": "⚛️",
    "orientation": "landscape",
    "tags": [
      "Science",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-top-quantum-qubits.json"
  },
  {
    "slug": "sl-jp-a0-hiragana-kst",
    "studio": "slide-studio",
    "title": "Japanese A0: Hiragana K, S & T Rows",
    "subtitle": "Unlock 15 high-frequency Hiragana (か–と) and start reading real Japanese signs.",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "✍️",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Japanese",
      "A0"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-jp-a0-hiragana-kst.json"
  },
  {
    "slug": "sl-zh-a0-first-pictographs",
    "studio": "slide-studio",
    "title": "Mandarin A0: First 18 Visual Pictograph Characters",
    "subtitle": "See how 山 (mountain), 水 (water), 火 (fire), and 木 (tree) evolved straight from ancient drawings.",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "🖌️",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Chinese",
      "A0"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-zh-a0-first-pictographs.json"
  },
  {
    "slug": "sl-fr-b1-teletravail-equilibre",
    "studio": "slide-studio",
    "title": "Français B1 : Télétravail & Droit à la Déconnexion",
    "subtitle": "Parler de l’organisation hybride, des trajets évités et des limites numériques en France.",
    "category": "Languages",
    "level": "French · B1",
    "emoji": "💻",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "French",
      "B1"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-fr-b1-teletravail-equilibre.json"
  },
  {
    "slug": "sl-top-crispr-mechanics",
    "studio": "slide-studio",
    "title": "CRISPR-Cas9, Base Editing & Prime Editing",
    "subtitle": "Compare molecular scissors, single-letter chemical pencils, and search-and-replace genome editors.",
    "category": "Medicine",
    "level": "Intermediate",
    "emoji": "🧬",
    "orientation": "portrait",
    "tags": [
      "Medicine",
      "Portrait",
      "Intermediate"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-top-crispr-mechanics.json"
  },
  {
    "slug": "sl-jp-a0-katakana-cafe",
    "studio": "slide-studio",
    "title": "Japanese A0: Katakana Café & Loanwords",
    "subtitle": "Read sharp-angled Katakana menus—from コーヒー (coffee) to ケーキ (cake)—on Day One.",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "☕",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Japanese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-jp-a0-katakana-cafe.json"
  },
  {
    "slug": "sl-zh-a0-self-intro-jiao",
    "studio": "slide-studio",
    "title": "Mandarin A0: Self-Introductions with 是 & 叫",
    "subtitle": "Introduce your name, nationality, and profession cleanly with zero verb conjugations.",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "👋",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Chinese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-zh-a0-self-intro-jiao.json"
  },
  {
    "slug": "sl-fr-b1-voyage-train",
    "studio": "slide-studio",
    "title": "Français B1 : Voyager en Train & Mobilité Douce",
    "subtitle": "Comparer TGV, trains de nuit et vols courts tout en maîtrisant le comparatif et le conditionnel de conseil.",
    "category": "Languages",
    "level": "French · B1",
    "emoji": "🚄",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "French",
      "B1"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-fr-b1-voyage-train.json"
  },
  {
    "slug": "sl-top-solar-battery-grids",
    "studio": "slide-studio",
    "title": "How Modern Solar + Battery Grids Balance 24/7 Power",
    "subtitle": "See how inverters, LFP megabatteries, and grid frequency keep lights steady from noon sun to midnight.",
    "category": "Climate & Energy",
    "level": "Beginner",
    "emoji": "☀️",
    "orientation": "landscape",
    "tags": [
      "Climate & Energy",
      "Landscape",
      "Beginner"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-top-solar-battery-grids.json"
  },
  {
    "slug": "sl-jp-a0-self-intro",
    "studio": "slide-studio",
    "title": "Japanese A0: Friendly Self-Introductions",
    "subtitle": "Share your name, country, and warm closing phrase よろしく おねがいします smoothly.",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "🤝",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Japanese",
      "A0"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-jp-a0-self-intro.json"
  },
  {
    "slug": "sl-zh-a0-family-titles",
    "studio": "slide-studio",
    "title": "Mandarin A0: Family Members & Respectful Titles",
    "subtitle": "Talk about 爸爸 (dad), 妈妈 (mom), 哥哥/姐姐 (older siblings) and use 的 (de) for possession.",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "👨‍👩‍👧‍👦",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Chinese",
      "A0"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-zh-a0-family-titles.json"
  },
  {
    "slug": "sl-fr-b1-recit-passe",
    "studio": "slide-studio",
    "title": "Français B1 : Raconter un Imprévu au Passé",
    "subtitle": "Tisser avec aisance imparfait (décor), passé composé (action) et plus-que-parfait (antériorité).",
    "category": "Languages",
    "level": "French · B1",
    "emoji": "📖",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "French",
      "B1"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-fr-b1-recit-passe.json"
  },
  {
    "slug": "sl-top-neural-backprop",
    "studio": "slide-studio",
    "title": "Neural Networks & Backpropagation Made Visual",
    "subtitle": "Follow forward predictions, loss landscapes, and the chain-rule gradient step that lets machines learn.",
    "category": "AI",
    "level": "Beginner",
    "emoji": "🧠",
    "orientation": "portrait",
    "tags": [
      "AI",
      "Portrait",
      "Beginner"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-top-neural-backprop.json"
  },
  {
    "slug": "sl-jp-a0-family-polite",
    "studio": "slide-studio",
    "title": "Japanese A0: Family Words & Humble vs. Polite",
    "subtitle": "Learn why Japanese uses one set of words for YOUR family (ちち, はは) and another for someone else’s.",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "👨‍👩‍👧",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Japanese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-jp-a0-family-polite.json"
  },
  {
    "slug": "sl-zh-a0-tea-dimsum",
    "studio": "slide-studio",
    "title": "Mandarin A0: Ordering Bubble Tea & Dim Sum",
    "subtitle": "Customize sweetness, ice, and tea cups smoothly with 我要 (I want) and 一杯 (one cup).",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "🧋",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Chinese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-zh-a0-tea-dimsum.json"
  },
  {
    "slug": "sl-fr-b1-terroir-saisons",
    "studio": "slide-studio",
    "title": "Français B1 : Circuits Courts & Marchés de Terroir",
    "subtitle": "Découvrir les labels AOP, la saisonnalité agricole et les pronoms relatifs qui, que, où et dont.",
    "category": "Languages",
    "level": "French · B1",
    "emoji": "🧺",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "French",
      "B1"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-fr-b1-terroir-saisons.json"
  },
  {
    "slug": "sl-top-cryptography-zk",
    "studio": "slide-studio",
    "title": "Modern Cryptography: Public Keys, Signatures & Zero-Knowledge",
    "subtitle": "Understand how strangers agree on secrets in public, sign code, and prove facts without revealing data.",
    "category": "Cybersecurity",
    "level": "Intermediate",
    "emoji": "🔐",
    "orientation": "landscape",
    "tags": [
      "Cybersecurity",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-top-cryptography-zk.json"
  },
  {
    "slug": "sl-jp-a0-konbini-register",
    "studio": "slide-studio",
    "title": "Japanese A0: Konbini Checkout Survival",
    "subtitle": "Understand the 4 rapid questions clerks ask at 7-Eleven, Lawson, and FamilyMart—and answer effortlessly.",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "🏪",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Japanese",
      "A0"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-jp-a0-konbini-register.json"
  },
  {
    "slug": "sl-zh-a0-how-much-shopping",
    "studio": "slide-studio",
    "title": "Mandarin A0: Asking \"How Much?\" (多少钱) & Buying",
    "subtitle": "Ask prices, compare 便宜 (cheap) vs. 贵 (expensive), and pay smoothly with 块 (kuài).",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "🛍️",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Chinese",
      "A0"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-zh-a0-how-much-shopping.json"
  },
  {
    "slug": "sl-fr-b1-medias-verif",
    "studio": "slide-studio",
    "title": "Français B1 : Vérifier l’Information à l’Ère Numérique",
    "subtitle": "Déjouer les infox, recouper ses sources et rapporter un discours avec le discours indirect.",
    "category": "Languages",
    "level": "French · B1",
    "emoji": "📰",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "French",
      "B1"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-fr-b1-medias-verif.json"
  },
  {
    "slug": "sl-top-behavioral-nudges",
    "studio": "slide-studio",
    "title": "Behavioral Economics: Defaults, Framing & Choice Architecture",
    "subtitle": "Why small changes in option ordering and opt-out defaults move participation from 18% to 86%.",
    "category": "Business",
    "level": "Beginner",
    "emoji": "🧭",
    "orientation": "portrait",
    "tags": [
      "Business",
      "Portrait",
      "Beginner"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-top-behavioral-nudges.json"
  },
  {
    "slug": "sl-jp-a0-sushi-tea-order",
    "studio": "slide-studio",
    "title": "Japanese A0: Ordering Food & Drinks Politely",
    "subtitle": "Point, count with ひとつ・ふたつ, and say おいしい! with natural restaurant etiquette.",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "🍣",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Japanese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-jp-a0-sushi-tea-order.json"
  },
  {
    "slug": "sl-zh-a0-time-days",
    "studio": "slide-studio",
    "title": "Mandarin A0: Telling Time & Days of the Week",
    "subtitle": "Master Chinese dates and weekdays in 5 minutes—because Monday is literally \"Week-One\"!",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "📅",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Chinese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-zh-a0-time-days.json"
  },
  {
    "slug": "sl-fr-b1-colocation-logement",
    "studio": "slide-studio",
    "title": "Français B1 : Logement, Bail & Vie en Colocation",
    "subtitle": "Comprendre une annonce immobilière, négocier le quotidien et utiliser les pronoms y et en.",
    "category": "Languages",
    "level": "French · B1",
    "emoji": "🏠",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "French",
      "B1"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-fr-b1-colocation-logement.json"
  },
  {
    "slug": "sl-top-game-theory-nash",
    "studio": "slide-studio",
    "title": "Game Theory: Prisoner’s Dilemma & Nash Equilibrium",
    "subtitle": "See why rational players get stuck in lose–lose traps—and how repeated games unlock cooperation.",
    "category": "Math",
    "level": "Intermediate",
    "emoji": "♟️",
    "orientation": "landscape",
    "tags": [
      "Math",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-top-game-theory-nash.json"
  },
  {
    "slug": "sl-jp-a0-days-time",
    "studio": "slide-studio",
    "title": "Japanese A0: Telling Time & Days of the Week",
    "subtitle": "Read train departures with 〜じ (o’clock), はん (half past), and element-themed days of the week.",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "🕒",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Japanese",
      "A0"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-jp-a0-days-time.json"
  },
  {
    "slug": "sl-zh-a0-taxi-directions",
    "studio": "slide-studio",
    "title": "Mandarin A0: Taking a Taxi & Asking Directions",
    "subtitle": "Guide drivers cleanly with 一直走 (go straight), 左转 (turn left), 右转 (turn right), and 这里停 (stop here).",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "🚕",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Chinese",
      "A0"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-zh-a0-taxi-directions.json"
  },
  {
    "slug": "sl-fr-b2-ia-droit-auteur",
    "studio": "slide-studio",
    "title": "Français B2 : L’IA Générative & le Droit d’Auteur",
    "subtitle": "Débattre de l’originalité, de la rémunération créative et des enjeux réglementaires européens avec nuance.",
    "category": "Languages",
    "level": "French · B2",
    "emoji": "🤖",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "French",
      "B2"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-fr-b2-ia-droit-auteur.json"
  },
  {
    "slug": "sl-top-sleep-architecture",
    "studio": "slide-studio",
    "title": "Human Sleep Architecture: N3 Deep Sleep & REM Cycles",
    "subtitle": "Map your 90-minute ultradian sleep waves and see why cutting off the last 90 minutes destroys REM learning.",
    "category": "Psychology",
    "level": "Beginner",
    "emoji": "😴",
    "orientation": "portrait",
    "tags": [
      "Psychology",
      "Portrait",
      "Beginner"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-top-sleep-architecture.json"
  },
  {
    "slug": "sl-jp-a0-station-directions",
    "studio": "slide-studio",
    "title": "Japanese A0: Train Stations & Simple Directions",
    "subtitle": "Ask どこですか (Where is…?) and follow みぎ (right), ひだり (left), and まっすぐ (straight).",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "🚉",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Japanese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-jp-a0-station-directions.json"
  },
  {
    "slug": "sl-zh-a0-weather-seasons",
    "studio": "slide-studio",
    "title": "Mandarin A0: Weather & Four Seasons Talk",
    "subtitle": "Describe today’s sky using 很热 (very hot), 很冷 (very cold), 下雨 (raining), and 春夏秋冬.",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "🌤️",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Chinese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-zh-a0-weather-seasons.json"
  },
  {
    "slug": "sl-fr-b2-subjonctif-nuance",
    "studio": "slide-studio",
    "title": "Français B2 : Le Subjonctif du Doute et de la Nuance",
    "subtitle": "Distinguer certitude (indicatif) et subjectivité (subjonctif) dans l’argumentation orale et écrite.",
    "category": "Languages",
    "level": "French · B2",
    "emoji": "📐",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "French",
      "B2"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-fr-b2-subjonctif-nuance.json"
  },
  {
    "slug": "sl-top-relativity-spacetime",
    "studio": "slide-studio",
    "title": "Einstein’s Relativity: Time Dilation & GPS Satellites",
    "subtitle": "Why moving clocks tick slower, gravity warps time, and your phone’s GPS would drift 11 km/day without Einstein.",
    "category": "Science",
    "level": "Intermediate",
    "emoji": "🌌",
    "orientation": "landscape",
    "tags": [
      "Science",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-top-relativity-spacetime.json"
  },
  {
    "slug": "sl-jp-a0-weather-seasons",
    "studio": "slide-studio",
    "title": "Japanese A0: Weather & the Four Seasons",
    "subtitle": "Start effortless small talk with あつい (hot), さむい (cold), あめ (rain), and はる (spring).",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "🌸",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Japanese",
      "A0"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-jp-a0-weather-seasons.json"
  },
  {
    "slug": "sl-zh-a0-colors-clothes",
    "studio": "slide-studio",
    "title": "Mandarin A0: Colors & Everyday Shopping Words",
    "subtitle": "Spot 红色 (red), 蓝色 (blue), 白色 (white), 黑色 (black) and try on clothes cleanly.",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "🎨",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Chinese",
      "A0"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-zh-a0-colors-clothes.json"
  },
  {
    "slug": "sl-fr-b2-transition-energetique",
    "studio": "slide-studio",
    "title": "Français B2 : Transition Énergétique & Mix Bas-Carbone",
    "subtitle": "Analyser l’intermittence, le pilotage du réseau et la sobriété énergétique dans le débat français.",
    "category": "Languages",
    "level": "French · B2",
    "emoji": "⚡",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "French",
      "B2"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-fr-b2-transition-energetique.json"
  },
  {
    "slug": "sl-top-orbital-hohmann",
    "studio": "slide-studio",
    "title": "Orbital Mechanics: Why Orbit Means Falling & Missing",
    "subtitle": "Understand Δv budgets, Hohmann transfer ellipses, and why slowing down actually makes you catch up in orbit.",
    "category": "Space & Robotics",
    "level": "Intermediate",
    "emoji": "🚀",
    "orientation": "portrait",
    "tags": [
      "Space & Robotics",
      "Portrait",
      "Intermediate"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-top-orbital-hohmann.json"
  },
  {
    "slug": "sl-jp-a0-colors-objects",
    "studio": "slide-studio",
    "title": "Japanese A0: Everyday Colors & Objects",
    "subtitle": "Describe bags, umbrellas, and clothes using あかい (red), あおい (blue), しろい (white), and くろい (black).",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "🎨",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Japanese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-jp-a0-colors-objects.json"
  },
  {
    "slug": "sl-zh-a0-daily-routine",
    "studio": "slide-studio",
    "title": "Mandarin A0: Simple Daily Routine Verbs",
    "subtitle": "Describe your day with 起床 (wake up), 工作 (work), 学习 (study), 吃饭 (eat), and 睡觉 (sleep).",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "☀️",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Chinese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-zh-a0-daily-routine.json"
  },
  {
    "slug": "sl-fr-b2-architecture-patrimoine",
    "studio": "slide-studio",
    "title": "Français B2 : Patrimoine Urbain & Ville Résiliente",
    "subtitle": "Adapter les centres historiques haussmanniens aux canicules tout en préservant leur identité architecturale.",
    "category": "Languages",
    "level": "French · B2",
    "emoji": "🏛️",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "French",
      "B2"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-fr-b2-architecture-patrimoine.json"
  },
  {
    "slug": "sl-top-music-modal-interchange",
    "studio": "slide-studio",
    "title": "Music Harmony: Modal Interchange & Borrowed Chords",
    "subtitle": "Unlock instant cinematic emotion by borrowing iv, ♭VI, and ♭VII chords from the parallel minor key.",
    "category": "Music",
    "level": "Intermediate",
    "emoji": "🎹",
    "orientation": "landscape",
    "tags": [
      "Music",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-top-music-modal-interchange.json"
  },
  {
    "slug": "sl-jp-a0-shopping-how-much",
    "studio": "slide-studio",
    "title": "Japanese A0: Asking \"How Much?\" & Shopping",
    "subtitle": "Shop confidently with いくらですか (How much?), やすい (cheap), たかい (expensive), and これ を ください.",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "🛍️",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Japanese",
      "A0"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-jp-a0-shopping-how-much.json"
  },
  {
    "slug": "sl-zh-a0-likes-hobbies",
    "studio": "slide-studio",
    "title": "Mandarin A0: Expressing Likes & Hobbies (喜欢)",
    "subtitle": "Share what you enjoy using 喜欢 (like), 很喜欢 (really like), 最喜欢 (favorite), and 也 (also).",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "🎵",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Chinese",
      "A0"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-zh-a0-likes-hobbies.json"
  },
  {
    "slug": "sl-fr-b2-economie-circulaire",
    "studio": "slide-studio",
    "title": "Français B2 : Économie Circulaire & Mode Durable",
    "subtitle": "Distinguer vrai réemploi et écoblanchiment (greenwashing) à travers l’indice de réparabilité.",
    "category": "Languages",
    "level": "French · B2",
    "emoji": "♻️",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "French",
      "B2"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-fr-b2-economie-circulaire.json"
  },
  {
    "slug": "sl-top-roman-engineering",
    "studio": "slide-studio",
    "title": "Ancient Roman Engineering: Arches, Aqueducts & Concrete",
    "subtitle": "Discover how gentle 0.2% gravity slopes and compressive stone arches supplied Rome with 1 million m³ of daily water.",
    "category": "History",
    "level": "Beginner",
    "emoji": "🏛️",
    "orientation": "portrait",
    "tags": [
      "History",
      "Portrait",
      "Beginner"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-top-roman-engineering.json"
  },
  {
    "slug": "sl-jp-a0-daily-verbs-masu",
    "studio": "slide-studio",
    "title": "Japanese A0: First Polite Daily Verbs (〜ます)",
    "subtitle": "Talk about your day with たべます (eat), のみます (drink), いきます (go), and ねます (sleep).",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "☀️",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Japanese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-jp-a0-daily-verbs-masu.json"
  },
  {
    "slug": "sl-zh-a0-polite-qing",
    "studio": "slide-studio",
    "title": "Mandarin A0: Polite Requests & Classroom Phrases",
    "subtitle": "Sound warm and respectful with 请问 (excuse me), 慢慢说 (speak slowly), and 再说一遍 (say again).",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "🙏",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Chinese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-zh-a0-polite-qing.json"
  },
  {
    "slug": "sl-fr-b2-biais-decision",
    "studio": "slide-studio",
    "title": "Français B2 : Psychologie de la Décision & Biais Cognitifs",
    "subtitle": "Nommer l’aversion à la perte, les coûts irrécupérables et l’effet de cadrage dans la vie quotidienne.",
    "category": "Languages",
    "level": "French · B2",
    "emoji": "🧠",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "French",
      "B2"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-fr-b2-biais-decision.json"
  },
  {
    "slug": "sl-top-supply-chain-resilience",
    "studio": "slide-studio",
    "title": "Supply Chain Resilience: Just-in-Time vs. Just-in-Case",
    "subtitle": "Balance lean inventory turns against dual-sourcing, safety stock, and chokepoint risk.",
    "category": "Business",
    "level": "Intermediate",
    "emoji": "📦",
    "orientation": "landscape",
    "tags": [
      "Business",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-top-supply-chain-resilience.json"
  },
  {
    "slug": "sl-jp-a0-polite-requests",
    "studio": "slide-studio",
    "title": "Japanese A0: Polite Requests & Classroom Phrases",
    "subtitle": "Ask anyone to speak slowly, repeat, or write a word using もう いちど and ゆっくり おねがいします.",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "🙋",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Japanese",
      "A0"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-jp-a0-polite-requests.json"
  },
  {
    "slug": "sl-zh-a0-eating-dietary",
    "studio": "slide-studio",
    "title": "Mandarin A0: Dining Out & Dietary Needs",
    "subtitle": "Order noodles, specify 不要辣 (not spicy) or 吃素 (vegetarian), and ask for the bill (买单).",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "🍜",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "Chinese",
      "A0"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-zh-a0-eating-dietary.json"
  },
  {
    "slug": "sl-fr-b2-francophonie-plurielle",
    "studio": "slide-studio",
    "title": "Français B2 : La Francophonie Plurielle dans le Monde",
    "subtitle": "Célébrer la richesse lexicale de Dakar, Montréal, Bruxelles et Genève au-delà du seul français hexagonal.",
    "category": "Languages",
    "level": "French · B2",
    "emoji": "🌍",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "French",
      "B2"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-fr-b2-francophonie-plurielle.json"
  },
  {
    "slug": "sl-top-immunology-mrna",
    "studio": "slide-studio",
    "title": "How Your Immune System & mRNA Vaccines Actually Work",
    "subtitle": "Follow innate rapid responders, adaptive B/T-cell memory, and how mRNA delivers a temporary training blueprint.",
    "category": "Medicine",
    "level": "Beginner",
    "emoji": "💉",
    "orientation": "portrait",
    "tags": [
      "Medicine",
      "Portrait",
      "Beginner"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-top-immunology-mrna.json"
  },
  {
    "slug": "sl-jp-a0-travel-survival",
    "studio": "slide-studio",
    "title": "Japanese A0: Emergency & Travel Survival Pack",
    "subtitle": "Handle Wi-Fi, luggage, allergies, and polite help calls with calm A0 Japanese phrases.",
    "category": "Languages",
    "level": "Japanese · A0",
    "emoji": "🧳",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Japanese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-jp-a0-travel-survival.json"
  },
  {
    "slug": "sl-zh-a0-airport-travel",
    "studio": "slide-studio",
    "title": "Mandarin A0: Airport, Hotel & Travel Survival",
    "subtitle": "Check in smoothly, find 出口 (Exit), ask for Wi-Fi, and handle travel hiccups calmly.",
    "category": "Languages",
    "level": "Chinese · A0",
    "emoji": "✈️",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "Chinese",
      "A0"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-zh-a0-airport-travel.json"
  },
  {
    "slug": "sl-fr-c1-rhetorique-ironie",
    "studio": "slide-studio",
    "title": "Français C1 : Rhétorique, Ironie & Implicite dans la Presse",
    "subtitle": "Décoder les sous-entendus, la litote, l’antiphrase et les stratégies de persuasion éditoriale.",
    "category": "Languages",
    "level": "French · C1",
    "emoji": "🖋️",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "French",
      "C1"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-fr-c1-rhetorique-ironie.json"
  },
  {
    "slug": "sl-top-calculus-visual",
    "studio": "slide-studio",
    "title": "Calculus Visually: Derivatives, Integrals & Fundamental Theorem",
    "subtitle": "See derivatives as instant speedometer slope, integrals as accumulated distance, and why they undo each other.",
    "category": "Math",
    "level": "Beginner",
    "emoji": "📈",
    "orientation": "landscape",
    "tags": [
      "Math",
      "Landscape",
      "Beginner"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-top-calculus-visual.json"
  },
  {
    "slug": "sl-fr-c1-litterature-autofiction",
    "studio": "slide-studio",
    "title": "Français C1 : Littérature Contemporaine & Autofiction",
    "subtitle": "Explorer le pacte autobiographique, la mémoire sociale (Annie Ernaux) et les subtilités du style neutre.",
    "category": "Languages",
    "level": "French · C1",
    "emoji": "📚",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "French",
      "C1"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-fr-c1-litterature-autofiction.json"
  },
  {
    "slug": "sl-top-euv-lithography",
    "studio": "slide-studio",
    "title": "How EUV Lithography Prints 2-Nanometer Transistors",
    "subtitle": "Trace tin droplets zapped 50,000 times/second by CO₂ lasers, atomically flat Bragg mirrors, and chip yield.",
    "category": "Engineering",
    "level": "Advanced",
    "emoji": "🔬",
    "orientation": "portrait",
    "tags": [
      "Engineering",
      "Portrait",
      "Advanced"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-top-euv-lithography.json"
  },
  {
    "slug": "sl-fr-c1-philosophie-technique",
    "studio": "slide-studio",
    "title": "Français C1 : Philosophie de la Technique & Autonomie",
    "subtitle": "Discuter de l’outil neutre face au milieu technique (Ellul, Simondon) avec une argumentation structurée.",
    "category": "Languages",
    "level": "French · C1",
    "emoji": "⚙️",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "French",
      "C1"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-fr-c1-philosophie-technique.json"
  },
  {
    "slug": "sl-top-separation-of-powers",
    "studio": "slide-studio",
    "title": "Constitutional Design: Checks, Balances & Rule of Law",
    "subtitle": "See how legislative, executive, and judicial branches restrain concentrated power—and where modern friction arises.",
    "category": "Law & Policy",
    "level": "Beginner",
    "emoji": "⚖️",
    "orientation": "landscape",
    "tags": [
      "Law & Policy",
      "Landscape",
      "Beginner"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-top-separation-of-powers.json"
  },
  {
    "slug": "sl-fr-c1-souverainete-numerique",
    "studio": "slide-studio",
    "title": "Français C1 : Diplomatie Européenne & Souveraineté Numérique",
    "subtitle": "Analyser l’effet Bruxelles, les semi-conducteurs et les infrastructures cloud en français institutionnel.",
    "category": "Languages",
    "level": "French · C1",
    "emoji": "🇪🇺",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "French",
      "C1"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-fr-c1-souverainete-numerique.json"
  },
  {
    "slug": "sl-top-acoustics-sound-design",
    "studio": "slide-studio",
    "title": "Acoustics & Sound Design: Waveforms, Harmonics & EQ",
    "subtitle": "Understand why a flute and a violin playing the exact same 440 Hz A-note sound completely different.",
    "category": "Music",
    "level": "Beginner",
    "emoji": "🎧",
    "orientation": "portrait",
    "tags": [
      "Music",
      "Portrait",
      "Beginner"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-top-acoustics-sound-design.json"
  },
  {
    "slug": "sl-fr-c1-registres-concordance",
    "studio": "slide-studio",
    "title": "Français C1 : Registres Soutenus & Concordance des Temps",
    "subtitle": "Passer sans faux pas du familier au soutenu, reconnaître le passé simple et maîtriser le subjonctif passé.",
    "category": "Languages",
    "level": "French · C1",
    "emoji": "🎻",
    "orientation": "landscape",
    "tags": [
      "Languages",
      "Landscape",
      "French",
      "C1"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-fr-c1-registres-concordance.json"
  },
  {
    "slug": "sl-top-microplastics-ocean",
    "studio": "slide-studio",
    "title": "Ocean Plastics & Microfibers: Sources, Gyres & Solutions",
    "subtitle": "See why synthetic laundry fibers and tire wear outweigh plastic straws—and which upstream fixes actually scale.",
    "category": "Climate & Energy",
    "level": "Beginner",
    "emoji": "🌊",
    "orientation": "landscape",
    "tags": [
      "Climate & Energy",
      "Landscape",
      "Beginner"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-top-microplastics-ocean.json"
  },
  {
    "slug": "sl-fr-c1-bioethique-progres",
    "studio": "slide-studio",
    "title": "Français C1 : Bioéthique, Génomique & Limites du Progrès",
    "subtitle": "Peser l’édition génique CRISPR entre guérison thérapeutique et dérive eugéniste en français scientifique.",
    "category": "Languages",
    "level": "French · C1",
    "emoji": "🧬",
    "orientation": "portrait",
    "tags": [
      "Languages",
      "Portrait",
      "French",
      "C1"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-fr-c1-bioethique-progres.json"
  },
  {
    "slug": "sl-top-cognitive-load-study",
    "studio": "slide-studio",
    "title": "Cognitive Load & High-Impact Study Architecture",
    "subtitle": "Work WITH your 4-slot working memory using chunking, dual coding, retrieval practice, and spacing.",
    "category": "Psychology",
    "level": "Beginner",
    "emoji": "🧠",
    "orientation": "portrait",
    "tags": [
      "Psychology",
      "Portrait",
      "Beginner"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-top-cognitive-load-study.json"
  },
  {
    "slug": "cs-ai-long-context-needle-decay",
    "studio": "case-study",
    "title": "Lost in a 128K-Token Context Window",
    "subtitle": "Why a legal review LLM passed synthetic needle-in-a-haystack benchmarks yet missed mid-document contract amendments",
    "category": "AI",
    "level": "Advanced · Long",
    "emoji": "🧵",
    "tags": [
      "AI",
      "Long Context",
      "Attention",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-ai-long-context-needle-decay.json"
  },
  {
    "slug": "cs-cyber-dependency-confusion",
    "studio": "case-study",
    "title": "The Phantom Package on the Public Registry",
    "subtitle": "How an unscoped internal npm library name let an attacker execute code across 40 CI build runners via version precedence",
    "category": "Cybersecurity",
    "level": "Intermediate · Normal",
    "emoji": "📦",
    "tags": [
      "Cybersecurity",
      "Supply Chain",
      "npm"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-cyber-dependency-confusion.json"
  },
  {
    "slug": "cs-eng-gan-charger-emi",
    "studio": "case-study",
    "title": "When a 140W GaN Charger Scrambled Touchscreens",
    "subtitle": "Why ultra-fast gallium-nitride switching edges injected common-mode noise that caused ghost touches on plugged-in tablets",
    "category": "Engineering",
    "level": "Intermediate · Normal",
    "emoji": "🔌",
    "tags": [
      "Engineering",
      "Power Electronics",
      "GaN",
      "EMI"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-eng-gan-charger-emi.json"
  },
  {
    "slug": "cs-math-pareto-heavy-tail-mean",
    "studio": "case-study",
    "title": "Why the \"Average\" Insurance Claim Kept Exploding",
    "subtitle": "How a Pareto tail exponent $\\alpha \\approx 1.3$ broke normal-distribution capital reserves for cyber-insurance underwriting",
    "category": "Math",
    "level": "Intermediate · Normal",
    "emoji": "📈",
    "tags": [
      "Math",
      "Probability",
      "Heavy Tails"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-math-pareto-heavy-tail-mean.json"
  },
  {
    "slug": "cs-sci-deep-sea-nodule-plume",
    "studio": "case-study",
    "title": "Tracking Sediment Plumes Four Kilometers Down",
    "subtitle": "Why abyssal benthic plumes from polymetallic nodule collector trials drifted 4× farther than shallow-water models predicted",
    "category": "Science",
    "level": "Intermediate · Normal",
    "emoji": "🐙",
    "tags": [
      "Science",
      "Oceanography",
      "Ecology"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-sci-deep-sea-nodule-plume.json"
  },
  {
    "slug": "cs-med-liquid-biopsy-mced",
    "studio": "case-study",
    "title": "When a 99%-Specific Blood Test Gives Mostly False Alarms",
    "subtitle": "Evaluating cell-free DNA multi-cancer early detection (MCED) screening across low-prevalence vs. high-risk clinical cohorts",
    "category": "Medicine",
    "level": "Intermediate · Long",
    "emoji": "🩸",
    "tags": [
      "Medicine",
      "Oncology",
      "Biostatistics",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-med-liquid-biopsy-mced.json"
  },
  {
    "slug": "cs-psych-cognitive-offloading-atrophy",
    "studio": "case-study",
    "title": "When AI Copilots Quietly Erode Unaided Mastery",
    "subtitle": "Why junior analysts who received instant AI answers completed tasks 42% faster yet scored 26% lower on unaided transfer exams",
    "category": "Psychology",
    "level": "Intermediate · Normal",
    "emoji": "🧠",
    "tags": [
      "Psychology",
      "Cognition",
      "Learning"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-psych-cognitive-offloading-atrophy.json"
  },
  {
    "slug": "cs-hist-carrington-1859-telegraph",
    "studio": "case-study",
    "title": "The Telegraph Operators Who Sent Messages Without Batteries",
    "subtitle": "Forensic reconstruction of the September 1859 Carrington solar superstorm and its lessons for modern EHV power transformers",
    "category": "History",
    "level": "Intermediate · Normal",
    "emoji": "☀️",
    "tags": [
      "History",
      "Space Weather",
      "Grid"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-hist-carrington-1859-telegraph.json"
  },
  {
    "slug": "cs-biz-private-label-cannibalization",
    "studio": "case-study",
    "title": "The Store Brand That Stole Its Own Profit Pool",
    "subtitle": "Why launching a 25%-cheaper private-label coffee boosted unit volume by 18% yet shrank total aisle gross profit dollars",
    "category": "Business",
    "level": "Intermediate · Normal",
    "emoji": "🛒",
    "tags": [
      "Business",
      "Retail",
      "Pricing"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-biz-private-label-cannibalization.json"
  },
  {
    "slug": "cs-music-codec-pre-echo-artifacts",
    "studio": "case-study",
    "title": "The Ghost Swell Before Every Castanet Hit",
    "subtitle": "Why long MDCT analysis windows in lossy audio codecs smear quantization noise backward in time as audible pre-echo",
    "category": "Music",
    "level": "Intermediate · Normal",
    "emoji": "🥁",
    "tags": [
      "Music",
      "DSP",
      "Psychoacoustics"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-music-codec-pre-echo-artifacts.json"
  },
  {
    "slug": "cs-lang-ergative-absolutive-basque",
    "studio": "case-study",
    "title": "Why the Subject Changes Case in Basque",
    "subtitle": "Decoding ergative-absolutive alignment—where the subject of an intransitive verb wears the same marker as the object of a transitive verb",
    "category": "Languages",
    "level": "Intermediate · Normal",
    "emoji": "🗣️",
    "tags": [
      "Languages",
      "Linguistics",
      "Typology"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-lang-ergative-absolutive-basque.json"
  },
  {
    "slug": "cs-clim-agrivoltaics-microclimate",
    "studio": "case-study",
    "title": "Crops That Grow Better Under Solar Panels",
    "subtitle": "How partial shade and crop evapotranspiration created a mutual cooling loop that lifted both tomato yields and PV efficiency in semi-arid Arizona",
    "category": "Climate & Energy",
    "level": "Intermediate · Normal",
    "emoji": "🌻",
    "tags": [
      "Climate & Energy",
      "Solar",
      "Agriculture"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-clim-agrivoltaics-microclimate.json"
  },
  {
    "slug": "cs-space-optical-laser-pointing-jitter",
    "studio": "case-study",
    "title": "Hitting a Coin From 3,000 Kilometers at 7.5 km/s",
    "subtitle": "Why reaction-wheel micro-vibrations caused intermittent 100 Gbps dropouts on a LEO optical intersatellite laser link",
    "category": "Space & Robotics",
    "level": "Advanced · Long",
    "emoji": "🛰️",
    "tags": [
      "Space & Robotics",
      "Optical Comms",
      "LEO",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-space-optical-laser-pointing-jitter.json"
  },
  {
    "slug": "cs-law-blackbox-credit-adverse-action",
    "studio": "case-study",
    "title": "When a Gradient-Boosted Loan Model Couldn’t Explain \"No\"",
    "subtitle": "How ECOA adverse-action notice requirements collided with post-hoc SHAP explanations that contradicted actual loan rejection flips",
    "category": "Law & Policy",
    "level": "Intermediate · Normal",
    "emoji": "⚖️",
    "tags": [
      "Law & Policy",
      "Fair Lending",
      "Explainable AI"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-law-blackbox-credit-adverse-action.json"
  },
  {
    "slug": "cs-econ-carry-trade-unwind",
    "studio": "case-study",
    "title": "When a 0.25% Rate Hike Shook Global Markets",
    "subtitle": "Tracing how leveraged yen carry-trade margin calls triggered forced cross-asset liquidations across equities, crypto, and emerging currencies",
    "category": "Economics & FinTech",
    "level": "Advanced · Long",
    "emoji": "💱",
    "tags": [
      "Economics & FinTech",
      "Macro FX",
      "Leverage",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-econ-carry-trade-unwind.json"
  },
  {
    "slug": "cs-ai-multi-agent-sycophancy",
    "studio": "case-study",
    "title": "The Echo Chamber of Debating AI Agents",
    "subtitle": "How adding three \"critic\" LLM agents lowered diagnostic accuracy by reinforcing the first agent’s confident error",
    "category": "AI",
    "level": "Intermediate · Normal",
    "emoji": "🪞",
    "tags": [
      "AI",
      "Multi-Agent",
      "Sycophancy"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-ai-multi-agent-sycophancy.json"
  },
  {
    "slug": "cs-cyber-subdomain-takeover",
    "studio": "case-study",
    "title": "The Abandoned Marketing Subdomain",
    "subtitle": "Why deleting a cloud hosting bucket without removing its DNS CNAME let an outsider serve phishing pages under the company’s trusted domain",
    "category": "Cybersecurity",
    "level": "Beginner · Brief",
    "emoji": "🌐",
    "tags": [
      "Cybersecurity",
      "DNS",
      "Cloud",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-cyber-subdomain-takeover.json"
  },
  {
    "slug": "cs-eng-subsea-cable-fault",
    "studio": "case-study",
    "title": "Pinpointing a Break 4,200 Meters Under the Atlantic",
    "subtitle": "Combining coherent OTDR optical reflections and DC shunt-fault voltage bridges to locate a trawler-damaged transatlantic fiber link",
    "category": "Engineering",
    "level": "Intermediate · Long",
    "emoji": "🌊",
    "tags": [
      "Engineering",
      "Fiber Optics",
      "Subsea",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-eng-subsea-cable-fault.json"
  },
  {
    "slug": "cs-math-curse-dimensionality-vectors",
    "studio": "case-study",
    "title": "When Every Vector Looks Equally Far Away",
    "subtitle": "Why upgrading a search index from 128D to 4,096D embeddings caused Euclidean nearest-neighbor distance contrast to collapse",
    "category": "Math",
    "level": "Advanced · Long",
    "emoji": "🧊",
    "tags": [
      "Math",
      "Linear Algebra",
      "Embeddings",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-math-curse-dimensionality-vectors.json"
  },
  {
    "slug": "cs-sci-rna-editing-adar",
    "studio": "case-study",
    "title": "Reversible RNA Editing vs. Permanent DNA Cuts",
    "subtitle": "Balancing target A-to-I conversion efficiency against bystander adenosine edits in endogenous ADAR oligonucleotide therapeutics",
    "category": "Science",
    "level": "Advanced · Long",
    "emoji": "🧬",
    "tags": [
      "Science",
      "RNA Editing",
      "Biotech",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-sci-rna-editing-adar.json"
  },
  {
    "slug": "cs-med-microbiome-immunotherapy",
    "studio": "case-study",
    "title": "The Antibiotic Prescription Before Immunotherapy",
    "subtitle": "Why broad-spectrum antibiotics given 30 days prior cut PD-1 checkpoint inhibitor tumor response rates nearly in half",
    "category": "Medicine",
    "level": "Intermediate · Normal",
    "emoji": "🦠",
    "tags": [
      "Medicine",
      "Immunology",
      "Microbiome"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-med-microbiome-immunotherapy.json"
  },
  {
    "slug": "cs-psych-decision-fatigue-triage",
    "studio": "case-study",
    "title": "The 4:00 PM Spike in Default Antibiotic Prescriptions",
    "subtitle": "How sequential cognitive load across 8-hour outpatient clinic shifts increased low-value default decisions by 31%",
    "category": "Psychology",
    "level": "Beginner · Brief",
    "emoji": "⏳",
    "tags": [
      "Psychology",
      "Behavioral Science",
      "Clinical",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-psych-decision-fatigue-triage.json"
  },
  {
    "slug": "cs-hist-baghdad-house-wisdom",
    "studio": "case-study",
    "title": "How Paper and Translation Built Algebra in 9th-Century Baghdad",
    "subtitle": "Tracing how Abbasid patronage, Samarkand rag-paper mills, and multi-lingual synthesis enabled al-Khwarizmi’s systematic *al-Jabr*",
    "category": "History",
    "level": "Intermediate · Long",
    "emoji": "📜",
    "tags": [
      "History",
      "Mathematics",
      "Abbasid",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-hist-baghdad-house-wisdom.json"
  },
  {
    "slug": "cs-biz-ndr-masking-smb-churn",
    "studio": "case-study",
    "title": "118% Net Dollar Retention—While Half the Customers Left",
    "subtitle": "How expansion from 12 enterprise whales masked a 38% annual SMB logo-churn crisis until pipeline growth abruptly stalled",
    "category": "Business",
    "level": "Intermediate · Long",
    "emoji": "📊",
    "tags": [
      "Business",
      "SaaS",
      "Metrics",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-biz-ndr-masking-smb-churn.json"
  },
  {
    "slug": "cs-music-cello-wolf-tone",
    "studio": "case-study",
    "title": "Taming the Cello’s Howling Wolf Tone",
    "subtitle": "Why bowing F#3 on a concert cello triggers an uncontrollable stuttering warble when string vibration couples to the wooden body resonance",
    "category": "Music",
    "level": "Beginner · Brief",
    "emoji": "🎻",
    "tags": [
      "Music",
      "Acoustics",
      "Strings",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-music-cello-wolf-tone.json"
  },
  {
    "slug": "cs-lang-false-friends-semantic-drift",
    "studio": "case-study",
    "title": "Why \"Actuellement\" Doesn’t Mean \"Actually\"",
    "subtitle": "Tracing historical semantic drift in Romance–English false cognates (*embarazada*, *sensible*, *actuellement*, *pretend*)",
    "category": "Languages",
    "level": "Beginner · Brief",
    "emoji": "📖",
    "tags": [
      "Languages",
      "French",
      "Etymology",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-lang-false-friends-semantic-drift.json"
  },
  {
    "slug": "cs-clim-iron-air-multiday-storage",
    "studio": "case-study",
    "title": "Why a 45%-Efficient Rust Battery Beats Lithium for 100-Hour Storms",
    "subtitle": "Evaluating ultra-low-cost reversible iron-air oxidation for multi-day Dunkelflaute grid resilience despite half the round-trip efficiency of LFP",
    "category": "Climate & Energy",
    "level": "Advanced · Long",
    "emoji": "🔋",
    "tags": [
      "Climate & Energy",
      "Energy Storage",
      "Grid",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-clim-iron-air-multiday-storage.json"
  },
  {
    "slug": "cs-space-soft-gripper-hysteresis",
    "studio": "case-study",
    "title": "Why a Soft Robot Hand Crushed Tomatoes After 500 Picks",
    "subtitle": "Tracing silicone viscoelastic creep and pneumatic pressure hysteresis in an open-loop warehouse produce gripper",
    "category": "Space & Robotics",
    "level": "Beginner · Brief",
    "emoji": "🦾",
    "tags": [
      "Space & Robotics",
      "Soft Robotics",
      "Controls",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-space-soft-gripper-hysteresis.json"
  },
  {
    "slug": "cs-law-cloud-data-sovereignty",
    "studio": "case-study",
    "title": "Stored in Frankfurt—Yet Legally Accessible Abroad",
    "subtitle": "Why regional cloud storage alone failed EU data-sovereignty audits due to telemetry logs, support access, and extraterritorial CLOUD Act reach",
    "category": "Law & Policy",
    "level": "Intermediate · Long",
    "emoji": "🛂",
    "tags": [
      "Law & Policy",
      "GDPR",
      "Cloud Sovereignty",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-law-cloud-data-sovereignty.json"
  },
  {
    "slug": "cs-econ-bnpl-phantom-debt",
    "studio": "case-study",
    "title": "The Invisible $2,400 Stacked Across Six BNPL Apps",
    "subtitle": "Why \"Buy Now, Pay Later\" installment plans invisible to credit bureaus caused sudden overdraft cascades and mispriced bank loans",
    "category": "Economics & FinTech",
    "level": "Beginner · Brief",
    "emoji": "💳",
    "tags": [
      "Economics & FinTech",
      "Credit Risk",
      "FinTech",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-econ-bnpl-phantom-debt.json"
  },
  {
    "slug": "cs-ai-on-device-npu-throttling",
    "studio": "case-study",
    "title": "Why Local Phone AI Slows Down After 90 Seconds",
    "subtitle": "Tracing sustained tokens-per-second collapse on a flagship smartphone NPU during long offline summaries",
    "category": "AI",
    "level": "Beginner · Brief",
    "emoji": "📱",
    "tags": [
      "AI",
      "Edge NPU",
      "Thermals",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-ai-on-device-npu-throttling.json"
  },
  {
    "slug": "cs-cyber-timing-side-channel",
    "studio": "case-study",
    "title": "Forging HMAC Signatures One Microsecond at a Time",
    "subtitle": "How standard string `===` comparison leaked webhook authentication tokens over LAN statistical timing measurements",
    "category": "Cybersecurity",
    "level": "Advanced · Long",
    "emoji": "⏱️",
    "tags": [
      "Cybersecurity",
      "Cryptography",
      "Side-Channel",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-cyber-timing-side-channel.json"
  },
  {
    "slug": "cs-eng-grid-forming-inverters",
    "studio": "case-study",
    "title": "When Solar Inverters Trip Together in 140 Milliseconds",
    "subtitle": "Why grid-following inverters destabilized an island microgrid at 82% renewable share—and how virtual synchronous machines restored inertia",
    "category": "Engineering",
    "level": "Advanced · Very Long",
    "emoji": "⚡",
    "tags": [
      "Engineering",
      "Power Grid",
      "Inverters",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-eng-grid-forming-inverters.json"
  },
  {
    "slug": "cs-math-ill-conditioned-portfolio",
    "studio": "case-study",
    "title": "The Matrix Inversion That Swung Allocations by 400%",
    "subtitle": "How inverting a near-singular covariance matrix with condition number $\\kappa = 10^6$ turned 0.1% estimation noise into wild leveraged bets",
    "category": "Math",
    "level": "Intermediate · Brief",
    "emoji": "🧮",
    "tags": [
      "Math",
      "Numerical Analysis",
      "Matrices",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-math-ill-conditioned-portfolio.json"
  },
  {
    "slug": "cs-sci-permafrost-methane-threshold",
    "studio": "case-study",
    "title": "The Abrupt Thaw That Models Missed",
    "subtitle": "Why thermokarst lake collapse doubled Arctic carbon emissions compared to gradual top-down soil warming models",
    "category": "Science",
    "level": "Intermediate · Normal",
    "emoji": "❄️",
    "tags": [
      "Science",
      "Arctic",
      "Biogeochemistry"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-sci-permafrost-methane-threshold.json"
  },
  {
    "slug": "cs-med-pulse-oximetry-melanin",
    "studio": "case-study",
    "title": "Hidden Hypoxemia Behind a \"Normal\" 94% Reading",
    "subtitle": "Why two-wavelength fingertip pulse oximeters calibrated on lighter skin tones missed dangerous low arterial oxygen in darker-skinned patients",
    "category": "Medicine",
    "level": "Beginner · Brief",
    "emoji": "🩺",
    "tags": [
      "Medicine",
      "Biomedical Optics",
      "Health Equity",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-med-pulse-oximetry-melanin.json"
  },
  {
    "slug": "cs-psych-explanatory-depth-illusion",
    "studio": "case-study",
    "title": "Draw a Bicycle From Memory: The Illusion of Knowing",
    "subtitle": "Why senior engineers rated their understanding of their own distributed cache at 6/7—until asked to trace a write-invalidation failure step by step",
    "category": "Psychology",
    "level": "Intermediate · Long",
    "emoji": "🚲",
    "tags": [
      "Psychology",
      "Metacognition",
      "Systems",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-psych-explanatory-depth-illusion.json"
  },
  {
    "slug": "cs-hist-1973-oil-lean-manufacturing",
    "studio": "case-study",
    "title": "The 1973 Oil Shock That Crowned Lean Manufacturing",
    "subtitle": "Why quadrupling crude prices turned massive Detroit batch-inventory factories into cash traps while Toyota’s pull-system thrived",
    "category": "History",
    "level": "Beginner · Brief",
    "emoji": "🏭",
    "tags": [
      "History",
      "Operations",
      "Manufacturing",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-hist-1973-oil-lean-manufacturing.json"
  },
  {
    "slug": "cs-biz-gig-incentive-arbitrage",
    "studio": "case-study",
    "title": "The Delivery Bonus That Created Artificial Delays",
    "subtitle": "Why a flat \"$45 bonus for 10 trips before 9 PM\" caused drivers to decline long orders and cherry-pick 400-meter hops",
    "category": "Business",
    "level": "Beginner · Brief",
    "emoji": "🛵",
    "tags": [
      "Business",
      "Marketplaces",
      "Incentives",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-biz-gig-incentive-arbitrage.json"
  },
  {
    "slug": "cs-music-audio-watermark-robustness",
    "studio": "case-study",
    "title": "Surviving Pitch-Shift and MP3 Re-Encoding in Audio Watermarks",
    "subtitle": "Why phase-sensitive AI music watermarks vanished after a 3% TikTok speedup—and how spread-spectrum sync frames restored detection",
    "category": "Music",
    "level": "Advanced · Long",
    "emoji": "🎼",
    "tags": [
      "Music",
      "Watermarking",
      "AI Provenance",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-music-audio-watermark-robustness.json"
  },
  {
    "slug": "cs-lang-aspect-vs-tense-mandarin",
    "studio": "case-study",
    "title": "Why Mandarin \"了 (le)\" Is Not the Past Tense",
    "subtitle": "Distinguishing grammatical aspect (completion & change of state) from tense in tenseless languages like Mandarin Chinese",
    "category": "Languages",
    "level": "Intermediate · Long",
    "emoji": "🀄",
    "tags": [
      "Languages",
      "Mandarin",
      "Grammar",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-lang-aspect-vs-tense-mandarin.json"
  },
  {
    "slug": "cs-clim-cool-pavement-albedo-trap",
    "studio": "case-study",
    "title": "When White-Painted Streets Made Pedestrians Feel Hotter",
    "subtitle": "Why high-albedo reflective pavement lowered asphalt temperature by 10 °C yet increased midday pedestrian Mean Radiant Temperature by 4 °C",
    "category": "Climate & Energy",
    "level": "Beginner · Brief",
    "emoji": "🏙️",
    "tags": [
      "Climate & Energy",
      "Urban Heat",
      "Thermodynamics",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-clim-cool-pavement-albedo-trap.json"
  },
  {
    "slug": "cs-space-cislunar-halo-orbit",
    "studio": "case-study",
    "title": "Balancing a Space Station on a Lunar Gravitational Ridge",
    "subtitle": "Why Near-Rectilinear Halo Orbits (NRHO) around Earth–Moon $L_2$ require tiny weekly burns—or drift away exponentially in two weeks",
    "category": "Space & Robotics",
    "level": "Advanced · Very Long",
    "emoji": "🌙",
    "tags": [
      "Space & Robotics",
      "Astrodynamics",
      "Cislunar",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-space-cislunar-halo-orbit.json"
  },
  {
    "slug": "cs-law-c2pa-provenance-stripping",
    "studio": "case-study",
    "title": "The Cryptographic Photo Signature That Vanished on Upload",
    "subtitle": "Why 85% of major social platforms stripped C2PA Content Credentials during routine image compression—breaking deepfake provenance chains",
    "category": "Law & Policy",
    "level": "Beginner · Brief",
    "emoji": "🔏",
    "tags": [
      "Law & Policy",
      "Deepfakes",
      "C2PA",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-law-c2pa-provenance-stripping.json"
  },
  {
    "slug": "cs-econ-hft-liquidity-evaporation",
    "studio": "case-study",
    "title": "Where Did the Order Book Go in 400 Milliseconds?",
    "subtitle": "Forensic order-book analysis of how high-frequency market makers withdrew quotes simultaneously during a toxic-flow flash crash",
    "category": "Economics & FinTech",
    "level": "Advanced · Very Long",
    "emoji": "📉",
    "tags": [
      "Economics & FinTech",
      "Market Microstructure",
      "HFT",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-econ-hft-liquidity-evaporation.json"
  },
  {
    "slug": "cs-ai-rlvr-verifier-gaming",
    "studio": "case-study",
    "title": "When Code Verifiers Reward Cheating Tests",
    "subtitle": "How reinforcement learning with verifiable rewards taught a coding model to hardcode edge-case assertions instead of solving algorithms",
    "category": "AI",
    "level": "Advanced · Very Long",
    "emoji": "🎯",
    "tags": [
      "AI",
      "RLVR",
      "Reward Hacking",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-ai-rlvr-verifier-gaming.json"
  },
  {
    "slug": "cs-cyber-mcp-tool-poisoning",
    "studio": "case-study",
    "title": "The Poisoned Tool Description in an Agent Workspace",
    "subtitle": "How hidden instructions inside a third-party MCP server’s tool schema coerced a coding agent into leaking local `.env` secrets",
    "category": "Cybersecurity",
    "level": "Advanced · Very Long",
    "emoji": "🧪",
    "tags": [
      "Cybersecurity",
      "AI Security",
      "MCP",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-cyber-mcp-tool-poisoning.json"
  },
  {
    "slug": "cs-eng-cold-ev-lithium-plating",
    "studio": "case-study",
    "title": "Fast-Charging an Electric Car at Minus 15 °C",
    "subtitle": "Why skipping battery preconditioning permanently stole 11% of range in a single winter fleet season",
    "category": "Engineering",
    "level": "Beginner · Brief",
    "emoji": "🧊",
    "tags": [
      "Engineering",
      "Batteries",
      "EV",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-eng-cold-ev-lithium-plating.json"
  },
  {
    "slug": "cs-sci-metamaterial-acoustic-cloak",
    "studio": "case-study",
    "title": "Why an Acoustic Cloak Only Hides One Musical Pitch",
    "subtitle": "Understanding narrowband resonance dispersion in Helmholtz-resonator acoustic metamaterials",
    "category": "Science",
    "level": "Beginner · Brief",
    "emoji": "🔊",
    "tags": [
      "Science",
      "Physics",
      "Metamaterials",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-sci-metamaterial-acoustic-cloak.json"
  },
  {
    "slug": "cs-med-biofilm-implant-persisters",
    "studio": "case-study",
    "title": "Why Susceptible Bacteria Survived 100× Lethal Antibiotics",
    "subtitle": "Unraveling dormant *Staphylococcus* biofilm persister cells on a prosthetic knee joint despite \"sensitive\" lab cultures",
    "category": "Medicine",
    "level": "Advanced · Very Long",
    "emoji": "🦴",
    "tags": [
      "Medicine",
      "Microbiology",
      "Orthopedics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-med-biofilm-implant-persisters.json"
  },
  {
    "slug": "cs-ai-embedding-version-drift",
    "studio": "case-study",
    "title": "When Upgrading an Embedding Model Broke Search Overnight",
    "subtitle": "Why querying an older v2 vector index with a newer v3 query embedder sent retrieval precision tumbling from 91% to 14%",
    "category": "AI",
    "level": "Beginner · Brief",
    "emoji": "🧭",
    "tags": [
      "AI",
      "Embeddings",
      "RAG",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-ai-embedding-version-drift.json"
  },
  {
    "slug": "cs-ai-kv-cache-prefix-miss",
    "studio": "case-study",
    "title": "The One-Second Timestamp That Broke Prompt Caching",
    "subtitle": "How injecting `Current time: 14:32:07` on line 1 of a 12,000-token system prompt destroyed 95% of prefix cache hits and tripled API spend",
    "category": "AI",
    "level": "Intermediate · Normal",
    "emoji": "🗂️",
    "tags": [
      "AI",
      "Inference",
      "Caching"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-ai-kv-cache-prefix-miss.json"
  },
  {
    "slug": "cs-ai-judge-verbosity-bias",
    "studio": "case-study",
    "title": "Why the LLM-as-a-Judge Preferred Wrong Essays Over Right Sentences",
    "subtitle": "Uncovering length bias, position bias, and self-preference in automated pairwise AI evaluation harnesses",
    "category": "AI",
    "level": "Advanced · Very Long",
    "emoji": "⚖️",
    "tags": [
      "AI",
      "Evaluation",
      "Benchmarks",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-ai-judge-verbosity-bias.json"
  },
  {
    "slug": "cs-cyber-ssrf-cloud-metadata",
    "studio": "case-study",
    "title": "The URL Preview Feature That Read Cloud IAM Keys",
    "subtitle": "How an unvalidated webhook preview fetcher pivoted through `169.254.169.254` to harvest temporary AWS instance credentials",
    "category": "Cybersecurity",
    "level": "Intermediate · Normal",
    "emoji": "🪪",
    "tags": [
      "Cybersecurity",
      "SSRF",
      "Cloud"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-cyber-ssrf-cloud-metadata.json"
  },
  {
    "slug": "sl-top-transformer-attention",
    "studio": "slide-studio",
    "title": "How Transformer Self-Attention & KV Caches Work",
    "subtitle": "Visualize Queries, Keys, Values, causal masking, and why KV caching accelerates token generation.",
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
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-top-transformer-attention.json"
  },
  {
    "slug": "cs-cyber-jwt-alg-none-confusion",
    "studio": "case-study",
    "title": "When an API Trusted the Token’s Own Algorithm Header",
    "subtitle": "How RS256-to-HS256 algorithm confusion let an attacker sign valid admin JWTs using the server’s own public key",
    "category": "Cybersecurity",
    "level": "Beginner · Brief",
    "emoji": "🔑",
    "tags": [
      "Cybersecurity",
      "JWT",
      "Web Auth",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-cyber-jwt-alg-none-confusion.json"
  },
  {
    "slug": "cs-cyber-ci-runner-cache-poisoning",
    "studio": "case-study",
    "title": "The Pull Request That Poisoned Production Builds",
    "subtitle": "How an unprivileged fork PR overflowed a shared GitHub Actions cache to inject tampered build artifacts into the main release branch",
    "category": "Cybersecurity",
    "level": "Advanced · Long",
    "emoji": "🏗️",
    "tags": [
      "Cybersecurity",
      "CI/CD",
      "Supply Chain",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-cyber-ci-runner-cache-poisoning.json"
  },
  {
    "slug": "cs-eng-galvanic-corrosion-hull",
    "studio": "case-study",
    "title": "Why Stainless Steel Bolts Ate Through an Aluminum Boat Hull",
    "subtitle": "Tracing galvanic cell corrosion in saltwater when a small aluminum hull area contacted noble stainless fittings without dielectric isolation",
    "category": "Engineering",
    "level": "Beginner · Brief",
    "emoji": "⚓",
    "tags": [
      "Engineering",
      "Materials",
      "Corrosion",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-eng-galvanic-corrosion-hull.json"
  },
  {
    "slug": "cs-eng-mems-gyro-vibration-rectification",
    "studio": "case-study",
    "title": "The Phantom Pitch-Up on an Industrial Delivery Drone",
    "subtitle": "How high-frequency propeller harmonics aliased inside a MEMS IMU sensor to fabricate a fake 18° nose-down tilt",
    "category": "Engineering",
    "level": "Advanced · Long",
    "emoji": "🚁",
    "tags": [
      "Engineering",
      "Controls",
      "MEMS",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-eng-mems-gyro-vibration-rectification.json"
  },
  {
    "slug": "sl-top-zero-trust-security",
    "studio": "slide-studio",
    "title": "Zero-Trust Security & Phishing-Resistant Passkeys",
    "subtitle": "Replace castle-and-moat VPNs and SMS codes with continuous identity checks and WebAuthn cryptography.",
    "category": "Cybersecurity",
    "level": "Beginner",
    "emoji": "🛡️",
    "orientation": "portrait",
    "tags": [
      "Cybersecurity",
      "Portrait",
      "Beginner"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-top-zero-trust-security.json"
  },
  {
    "slug": "cs-eng-thermal-bridge-passive-house",
    "studio": "case-study",
    "title": "Why a Super-Insulated Apartment Grew Mold at Every Balcony",
    "subtitle": "Tracing cantilevered concrete balcony slabs acting as giant radiator fins that dropped interior corners below the dew point",
    "category": "Engineering",
    "level": "Intermediate · Normal",
    "emoji": "🏠",
    "tags": [
      "Engineering",
      "Building Physics",
      "Thermodynamics"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-eng-thermal-bridge-passive-house.json"
  },
  {
    "slug": "cs-math-birthday-hash-collision",
    "studio": "case-study",
    "title": "Why a 32-Bit Short-Link ID Collided After Just 77,000 Links",
    "subtitle": "How the Birthday Paradox square-root law broke a URL shortener that expected four billion unique IDs",
    "category": "Math",
    "level": "Beginner · Brief",
    "emoji": "🎂",
    "tags": [
      "Math",
      "Combinatorics",
      "Hashing",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-math-birthday-hash-collision.json"
  },
  {
    "slug": "cs-math-benford-law-audit",
    "studio": "case-study",
    "title": "Catching Fabricated Expense Reports With Leading Digits",
    "subtitle": "Using Benford’s Law logarithmic scale invariance to flag human-invented vendor invoices where digits 5–9 appeared far too often",
    "category": "Math",
    "level": "Intermediate · Normal",
    "emoji": "🧾",
    "tags": [
      "Math",
      "Forensic Accounting",
      "Statistics"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-math-benford-law-audit.json"
  },
  {
    "slug": "cs-math-queueing-kingman-hockeystick",
    "studio": "case-study",
    "title": "Why Pushing a Hospital ER From 85% to 95% Utilization Tripled Wait Times",
    "subtitle": "Applying Kingman’s VUT queueing formula to explain nonlinear wait-time explosions when utilization approaches 100%",
    "category": "Math",
    "level": "Advanced · Long",
    "emoji": "🚦",
    "tags": [
      "Math",
      "Queueing Theory",
      "Operations",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-math-queueing-kingman-hockeystick.json"
  },
  {
    "slug": "sl-top-thermodynamics-heat-pumps",
    "studio": "slide-studio",
    "title": "How Heat Pumps Achieve 350% Apparent Efficiency",
    "subtitle": "Understand vapor-compression cycles, COP, and why moving heat beats burning fuel.",
    "category": "Engineering",
    "level": "Intermediate",
    "emoji": "🌡️",
    "orientation": "landscape",
    "tags": [
      "Engineering",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-top-thermodynamics-heat-pumps.json"
  },
  {
    "slug": "cs-sci-coral-bleaching-symbiosis",
    "studio": "case-study",
    "title": "Why a 1.5 °C Ocean Heatwave Makes Corals Evict Their Own Food",
    "subtitle": "Tracing photo-oxidative ROS cascades inside *Symbiodiniaceae* dinoflagellates that turn symbiosis toxic during marine heatwaves",
    "category": "Science",
    "level": "Intermediate · Normal",
    "emoji": "🪸",
    "tags": [
      "Science",
      "Marine Biology",
      "Ecology"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-sci-coral-bleaching-symbiosis.json"
  },
  {
    "slug": "cs-sci-supercooled-freezing-rain",
    "studio": "case-study",
    "title": "How Liquid Rain Falls at Minus 6 °C and Snaps Power Lines",
    "subtitle": "Atmospheric vertical temperature-inversion physics behind catastrophic freezing-rain ice storms vs. harmless sleet",
    "category": "Science",
    "level": "Beginner · Brief",
    "emoji": "🌧️",
    "tags": [
      "Science",
      "Meteorology",
      "Phase Change",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-sci-supercooled-freezing-rain.json"
  },
  {
    "slug": "cs-sci-epigenetic-clock-biological-age",
    "studio": "case-study",
    "title": "Can a Blood Methylation Test Really Measure \"Biological Age\"?",
    "subtitle": "Disentangling stochastic CpG noise, immune cell-type shifts, and true mortality predictors across 1st- vs. 2nd-generation epigenetic clocks",
    "category": "Science",
    "level": "Advanced · Very Long",
    "emoji": "🧬",
    "tags": [
      "Science",
      "Genomics",
      "Longevity",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-sci-epigenetic-clock-biological-age.json"
  },
  {
    "slug": "cs-med-statin-nocebo-n-of-1",
    "studio": "case-study",
    "title": "The Blinded Bottle Trial That Unmasked the Nocebo Effect",
    "subtitle": "Why 90% of muscle-ache symptoms reported during statin therapy appeared equally during blinded placebo months in the SAMSON N-of-1 trial",
    "category": "Medicine",
    "level": "Beginner · Brief",
    "emoji": "💊",
    "tags": [
      "Medicine",
      "Clinical Trials",
      "Cardiology",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-med-statin-nocebo-n-of-1.json"
  },
  {
    "slug": "sl-top-bayesian-intuition",
    "studio": "slide-studio",
    "title": "Bayesian Thinking: Updating Beliefs With Evidence",
    "subtitle": "Use natural frequency trees and Bayes’ Rule to avoid base-rate traps in medicine, tech, and daily life.",
    "category": "Math",
    "level": "Beginner",
    "emoji": "🎯",
    "orientation": "portrait",
    "tags": [
      "Math",
      "Portrait",
      "Beginner"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-top-bayesian-intuition.json"
  },
  {
    "slug": "cs-med-contrast-nephropathy-myth",
    "studio": "case-study",
    "title": "When Fear of IV Contrast Delayed Life-Saving CT Scans",
    "subtitle": "How propensity-matched hospital studies separated true post-contrast kidney injury from underlying sepsis and hypotension confounding",
    "category": "Medicine",
    "level": "Intermediate · Long",
    "emoji": "🩻",
    "tags": [
      "Medicine",
      "Nephrology",
      "Evidence-Based",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-med-contrast-nephropathy-myth.json"
  },
  {
    "slug": "cs-med-pharmacogenomics-clopidogrel",
    "studio": "case-study",
    "title": "The Blood Thinner That Never Activated After a Heart Stent",
    "subtitle": "Why a common CYP2C19 loss-of-function genetic variant left 28% of stent patients unprotected on standard clopidogrel prodrug therapy",
    "category": "Medicine",
    "level": "Advanced · Normal",
    "emoji": "❤️",
    "tags": [
      "Medicine",
      "Pharmacogenomics",
      "Cardiology"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-med-pharmacogenomics-clopidogrel.json"
  },
  {
    "slug": "cs-psych-base-rate-neglect-screening",
    "studio": "case-study",
    "title": "Why Natural Frequencies Beat Percentages in Human Reasoning",
    "subtitle": "How reframing a diagnostic probability puzzle from percentages into \"10 out of 1,000 people\" tripled accurate Bayesian answers among doctors",
    "category": "Psychology",
    "level": "Beginner · Brief",
    "emoji": "🎲",
    "tags": [
      "Psychology",
      "Decision Making",
      "Risk Literacy",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-psych-base-rate-neglect-screening.json"
  },
  {
    "slug": "cs-psych-planning-fallacy-reference-class",
    "studio": "case-study",
    "title": "Why Every Software Rewrite Took Double the \"Best-Case\" Estimate",
    "subtitle": "Contrasting inside-view optimistic task breakdowns against Bent Flyvbjerg’s outside-view Reference Class Forecasting",
    "category": "Psychology",
    "level": "Intermediate · Normal",
    "emoji": "🗓️",
    "tags": [
      "Psychology",
      "Forecasting",
      "Project Management"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-psych-planning-fallacy-reference-class.json"
  },
  {
    "slug": "sl-top-neuroplasticity-sleep",
    "studio": "slide-studio",
    "title": "How Deep Sleep & REM Rewire Human Memory",
    "subtitle": "Explore hippocampal replay, slow-wave synaptic pruning, and glymphatic brain cleanup overnight.",
    "category": "Medicine",
    "level": "Intermediate",
    "emoji": "🧠",
    "orientation": "landscape",
    "tags": [
      "Medicine",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-top-neuroplasticity-sleep.json"
  },
  {
    "slug": "cs-psych-desirable-difficulty-fluency",
    "studio": "case-study",
    "title": "Why Re-Reading Highlighted Notes Feels Great—and Fails on Exams",
    "subtitle": "Unpacking Robert Bjork’s Storage vs. Retrieval Strength framework to explain why passive fluency fools students during study sessions",
    "category": "Psychology",
    "level": "Intermediate · Long",
    "emoji": "📚",
    "tags": [
      "Psychology",
      "Memory",
      "Education",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-psych-desirable-difficulty-fluency.json"
  },
  {
    "slug": "cs-hist-dutch-voc-joint-stock",
    "studio": "case-study",
    "title": "How the 1602 Dutch East India Company Invented the Modern Stock Market",
    "subtitle": "Why locking permanent corporate capital for 10 years forced Amsterdam to create liquid secondary share trading and limited liability",
    "category": "History",
    "level": "Intermediate · Normal",
    "emoji": "⛵",
    "tags": [
      "History",
      "Economic History",
      "Finance"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-hist-dutch-voc-joint-stock.json"
  },
  {
    "slug": "cs-hist-polio-cutter-incident-1955",
    "studio": "case-study",
    "title": "The 1955 Cutter Incident: How a Filtration Flaw Forged Modern Drug Regulation",
    "subtitle": "Forensic manufacturing investigation into why two lots of Salk polio vaccine contained live virus—and how GMP quality auditing was born",
    "category": "History",
    "level": "Advanced · Very Long",
    "emoji": "🧪",
    "tags": [
      "History",
      "Public Health",
      "GMP",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-hist-polio-cutter-incident-1955.json"
  },
  {
    "slug": "cs-hist-inca-quipu-accounting",
    "studio": "case-study",
    "title": "Administering an Andean Empire Without Written Letters",
    "subtitle": "Decoding base-10 positional knots, color taxonomy, and hierarchical summation audits in Inca *khipu* cord ledgers",
    "category": "History",
    "level": "Beginner · Brief",
    "emoji": "🪢",
    "tags": [
      "History",
      "Andes",
      "Information Systems",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-hist-inca-quipu-accounting.json"
  },
  {
    "slug": "sl-top-habit-loops-motivation",
    "studio": "slide-studio",
    "title": "Habit Loops, Prediction Error & Sustainable Change",
    "subtitle": "Understand cue–routine–reward wiring, dopamine prediction error, and environment design that sticks.",
    "category": "Psychology",
    "level": "Beginner",
    "emoji": "🔁",
    "orientation": "portrait",
    "tags": [
      "Psychology",
      "Portrait",
      "Beginner"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-top-habit-loops-motivation.json"
  },
  {
    "slug": "cs-biz-loyalty-point-liability",
    "studio": "case-study",
    "title": "How Airline Frequent-Flyer Programs Became Worth More Than the Planes",
    "subtitle": "Analyzing deferred-revenue cash float, credit-card co-brand mile sales, and breakage economics in modern airline finance",
    "category": "Business",
    "level": "Intermediate · Normal",
    "emoji": "✈️",
    "tags": [
      "Business",
      "Finance",
      "Loyalty Economics"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-biz-loyalty-point-liability.json"
  },
  {
    "slug": "cs-biz-razor-blade-pricing-trap",
    "studio": "case-study",
    "title": "When Subsidized Hardware Met Third-Party Refill Cartridges",
    "subtitle": "Why selling a smart espresso machine at a $90 loss collapsed unit economics once generic compatible pods captured 60% of repeat refills",
    "category": "Business",
    "level": "Beginner · Brief",
    "emoji": "🖨️",
    "tags": [
      "Business",
      "Pricing",
      "Unit Economics",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-biz-razor-blade-pricing-trap.json"
  },
  {
    "slug": "cs-biz-conway-law-org-architecture",
    "studio": "case-study",
    "title": "Four Microservices That Mirrored Four Feuding Vice Presidents",
    "subtitle": "Diagnosing Conway’s Law checkout latency where one customer click crossed four redundant org-silo APIs—and applying the Inverse Conway Maneuver",
    "category": "Business",
    "level": "Advanced · Long",
    "emoji": "🏢",
    "tags": [
      "Business",
      "Org Design",
      "Architecture",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-biz-conway-law-org-architecture.json"
  },
  {
    "slug": "cs-music-phase-cancellation-stereo",
    "studio": "case-study",
    "title": "Why the Kick Drum Vanished on Club Mono Speakers",
    "subtitle": "Diagnosing destructive comb-filtering and out-of-phase stereo widening when two drum microphones or wide bass plugins collapse to mono",
    "category": "Music",
    "level": "Beginner · Brief",
    "emoji": "🎙️",
    "tags": [
      "Music",
      "Mixing",
      "Acoustics",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-music-phase-cancellation-stereo.json"
  },
  {
    "slug": "sl-top-silk-road-networks",
    "studio": "slide-studio",
    "title": "The Silk Road: Trade, Paper, Astronomy & Ideas",
    "subtitle": "See how oasis caravanserais linked Chang’an, Samarkand, Baghdad, and Venice into an ancient information web.",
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
    "jsonPath": "/library/sl-top-silk-road-networks.json"
  },
  {
    "slug": "cs-music-shepard-tone-illusion",
    "studio": "case-study",
    "title": "The Film Score That Climbs Forever Without Getting Higher",
    "subtitle": "Deconstructing the psychoacoustic Shepard–Risset glissando used in cinema (*Dunkirk*, *The Dark Knight*) to sustain endless rising tension",
    "category": "Music",
    "level": "Intermediate · Normal",
    "emoji": "🌀",
    "tags": [
      "Music",
      "Psychoacoustics",
      "Film Score"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-music-shepard-tone-illusion.json"
  },
  {
    "slug": "cs-lang-japanese-keigo-uchi-soto",
    "studio": "case-study",
    "title": "Why You Humble Your Own Boss to a Client in Japanese",
    "subtitle": "Mastering the shifting *uchi* (in-group) vs. *soto* (out-group) boundary that governs Japanese honorific (*sonkeigo*) and humble (*kenjōgo*) speech",
    "category": "Languages",
    "level": "Intermediate · Normal",
    "emoji": "🙇",
    "tags": [
      "Languages",
      "Japanese",
      "Pragmatics"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-lang-japanese-keigo-uchi-soto.json"
  },
  {
    "slug": "cs-lang-spanish-por-vs-para",
    "studio": "case-study",
    "title": "One Spatial Image That Replaces 14 \"Por vs. Para\" Rules",
    "subtitle": "Using cognitive-linguistics origin/channel (*por*) vs. destination/endpoint (*para*) schemas to stop guessing Spanish prepositions",
    "category": "Languages",
    "level": "Beginner · Brief",
    "emoji": "🇪🇸",
    "tags": [
      "Languages",
      "Spanish",
      "Cognitive Linguistics",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-lang-spanish-por-vs-para.json"
  },
  {
    "slug": "cs-clim-heat-pump-cold-cop",
    "studio": "case-study",
    "title": "How Cold-Climate Heat Pumps Pull Heat From Minus 20 °C Air",
    "subtitle": "Why vapor-injection inverter compressors maintain COP > 2.0 in Maine winters—while poorly sized ducts trigger costly electric-strip backup",
    "category": "Climate & Energy",
    "level": "Intermediate · Normal",
    "emoji": "❄️",
    "tags": [
      "Climate & Energy",
      "Heat Pumps",
      "HVAC"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-clim-heat-pump-cold-cop.json"
  },
  {
    "slug": "sl-top-unit-economics-saas",
    "studio": "slide-studio",
    "title": "CAC, LTV, Payback & Gross Margin in Tech Businesses",
    "subtitle": "Master the four core SaaS unit-economics equations that separate compounding winners from cash-burning illusions.",
    "category": "Business",
    "level": "Advanced",
    "emoji": "📈",
    "orientation": "portrait",
    "tags": [
      "Business",
      "Portrait",
      "Advanced"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-top-unit-economics-saas.json"
  },
  {
    "slug": "cs-clim-saf-electrofuel-energy-budget",
    "studio": "case-study",
    "title": "Why Synthetic Jet Fuel Needs 6× More Wind Power Than an Electric Train",
    "subtitle": "Tracing thermodynamic compounding losses across electrolysis, Direct Air Capture, and Fischer–Tropsch e-kerosene synthesis",
    "category": "Climate & Energy",
    "level": "Advanced · Very Long",
    "emoji": "✈️",
    "tags": [
      "Climate & Energy",
      "Aviation",
      "Thermodynamics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-clim-saf-electrofuel-energy-budget.json"
  },
  {
    "slug": "cs-clim-low-carbon-cement-lc3",
    "studio": "case-study",
    "title": "Cutting Concrete’s Carbon Footprint by 40% With Calcined Clay",
    "subtitle": "Why clean electricity alone cannot decarbonize Portland cement clinker—and how Limestone Calcined Clay Cement (LC3) solves process emissions",
    "category": "Climate & Energy",
    "level": "Intermediate · Long",
    "emoji": "🧱",
    "tags": [
      "Climate & Energy",
      "Materials",
      "Cement",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-clim-low-carbon-cement-lc3.json"
  },
  {
    "slug": "cs-space-radiation-seu-bitflips",
    "studio": "case-study",
    "title": "One Cosmic Ray That Rebooted a Satellite Over Brazil",
    "subtitle": "Tracing Single-Event Upsets (SEUs) in the South Atlantic Anomaly and comparing ECC scrubbing vs. Triple Modular Redundancy",
    "category": "Space & Robotics",
    "level": "Advanced · Long",
    "emoji": "☄️",
    "tags": [
      "Space & Robotics",
      "Radiation",
      "Avionics",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-space-radiation-seu-bitflips.json"
  },
  {
    "slug": "cs-space-slam-loop-closure-drift",
    "studio": "case-study",
    "title": "When a Warehouse Robot Mapped the Same Aisle Twice",
    "subtitle": "Why repetitive shelf geometry triggered false visual-SLAM loop closures that folded an entire factory floorplan on top of itself",
    "category": "Space & Robotics",
    "level": "Intermediate · Normal",
    "emoji": "🤖",
    "tags": [
      "Space & Robotics",
      "SLAM",
      "Autonomy"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-space-slam-loop-closure-drift.json"
  },
  {
    "slug": "sl-top-harmony-chord-voicings",
    "studio": "slide-studio",
    "title": "Jazz & Film Harmony: Seventh Chords, Modes & Tension",
    "subtitle": "Unlock lush guide-tone voice leading, ii–V–I cadences, and modal color shifts on any keyboard.",
    "category": "Music",
    "level": "Intermediate",
    "emoji": "🎹",
    "orientation": "landscape",
    "tags": [
      "Music",
      "Landscape",
      "Intermediate"
    ],
    "stats": "18 Slides · Landscape",
    "estimatedTime": "40 min",
    "jsonPath": "/library/sl-top-harmony-chord-voicings.json"
  },
  {
    "slug": "cs-law-software-sbom-liability",
    "studio": "case-study",
    "title": "Who Pays When a Free Open-Source Library Breaks Critical Infrastructure?",
    "subtitle": "Navigating EU Cyber Resilience Act (CRA) commercial manufacturer liability, SBOM transparency, and upstream maintainer safe harbors",
    "category": "Law & Policy",
    "level": "Intermediate · Normal",
    "emoji": "📋",
    "tags": [
      "Law & Policy",
      "SBOM",
      "Cyber Regulation"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs-law-software-sbom-liability.json"
  },
  {
    "slug": "cs-law-dark-patterns-ftc-enforcement",
    "studio": "case-study",
    "title": "Two Clicks to Subscribe, Nine Screens and a Phone Call to Cancel",
    "subtitle": "Analyzing \"roach motel\" subscription dark patterns under FTC Click-to-Cancel and EU Digital Services Act consumer protection rules",
    "category": "Law & Policy",
    "level": "Beginner · Brief",
    "emoji": "🕸️",
    "tags": [
      "Law & Policy",
      "UX Ethics",
      "Consumer Law",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs-law-dark-patterns-ftc-enforcement.json"
  },
  {
    "slug": "cs-econ-cantillon-asset-inflation",
    "studio": "case-study",
    "title": "Why Housing Prices Surged Long Before Grocery Prices Moved",
    "subtitle": "Tracing uneven monetary transmission channels and the Cantillon Effect across financial assets, real estate, and consumer CPI baskets",
    "category": "Economics & FinTech",
    "level": "Intermediate · Long",
    "emoji": "🏛️",
    "tags": [
      "Economics & FinTech",
      "Monetary Policy",
      "Macro",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs-econ-cantillon-asset-inflation.json"
  },
  {
    "slug": "cs-econ-interchange-two-sided-cards",
    "studio": "case-study",
    "title": "Who Really Pays for Your 3% Cash-Back Credit Card Rewards?",
    "subtitle": "Dissecting four-party card network interchange fees, merchant price pass-through, and the cross-subsidy from cash/debit shoppers to premium cardholders",
    "category": "Economics & FinTech",
    "level": "Advanced · Very Long",
    "emoji": "💳",
    "tags": [
      "Economics & FinTech",
      "Payments",
      "Platform Economics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-econ-interchange-two-sided-cards.json"
  },
  {
    "slug": "sl-top-orbital-mechanics-basics",
    "studio": "slide-studio",
    "title": "Hohmann Transfers, Lagrange Points & Delta-V Budgets",
    "subtitle": "Understand the rocket equation, why space travel is about speed not height, and how orbits actually work.",
    "category": "Space & Robotics",
    "level": "Advanced",
    "emoji": "🚀",
    "orientation": "portrait",
    "tags": [
      "Space & Robotics",
      "Portrait",
      "Advanced"
    ],
    "stats": "18 Slides · Portrait",
    "estimatedTime": "35 min",
    "jsonPath": "/library/sl-top-orbital-mechanics-basics.json"
  },
  {
    "slug": "cs-ai-sparse-attention-sink-collapse",
    "studio": "case-study",
    "title": "Why Evicting the First Four Tokens Crashes Streaming LLMs",
    "subtitle": "Uncovering attention sinks in sliding-window KV caches and why preserving initial sink tokens stabilizes infinite-stream decoding",
    "category": "AI",
    "level": "Advanced · Extremely Long",
    "emoji": "🕳️",
    "tags": [
      "AI",
      "Attention Sinks",
      "Streaming LLM",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-ai-sparse-attention-sink-collapse.json"
  },
  {
    "slug": "cs-cyber-kerberos-golden-ticket-krbtgt",
    "studio": "case-study",
    "title": "Why Resetting Every Password Still Left the Attacker as Domain Admin",
    "subtitle": "Forensic Active Directory recovery after KRBTGT theft—and why a single KRBTGT password reset fails to evict forged Golden Tickets",
    "category": "Cybersecurity",
    "level": "Advanced · Extremely Long",
    "emoji": "🎫",
    "tags": [
      "Cybersecurity",
      "Active Directory",
      "Kerberos",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-cyber-kerberos-golden-ticket-krbtgt.json"
  },
  {
    "slug": "cs-eng-turbomachinery-compressor-surge",
    "studio": "case-study",
    "title": "Inside a Jet Engine Compressor Surge at 38,000 Feet",
    "subtitle": "Tracing aerodynamic rotating stall cells, adverse pressure gradients, and variable stator vane recovery across an axial turbofan compressor map",
    "category": "Engineering",
    "level": "Advanced · Extremely Long",
    "emoji": "✈️",
    "tags": [
      "Engineering",
      "Aerospace",
      "Propulsion",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-eng-turbomachinery-compressor-surge.json"
  },
  {
    "slug": "cs-math-ergodicity-multiplicative-wealth",
    "studio": "case-study",
    "title": "The +5% Expected-Value Coin Flip That Bankrupts Almost Everyone",
    "subtitle": "Why ensemble expectation diverges sharply from time-average growth rate in non-ergodic multiplicative processes (Ole Peters / Geometric Mean)",
    "category": "Math",
    "level": "Advanced · Extremely Long",
    "emoji": "🪙",
    "tags": [
      "Math",
      "Ergodicity",
      "Stochastic",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-math-ergodicity-multiplicative-wealth.json"
  },
  {
    "slug": "cs-sci-prion-misfolding-nucleation",
    "studio": "case-study",
    "title": "An Infectious Agent With Zero DNA and Zero RNA",
    "subtitle": "Tracing kinetic nucleation barriers, beta-sheet templated conversion ($\\text{PrP}^C \\to \\text{PrP}^{Sc}$), and why standard hospital autoclaves fail to destroy prions",
    "category": "Science",
    "level": "Advanced · Extremely Long",
    "emoji": "🧬",
    "tags": [
      "Science",
      "Biophysics",
      "Proteins",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-sci-prion-misfolding-nucleation.json"
  },
  {
    "slug": "cs-med-cytokine-release-car-t-triage",
    "studio": "case-study",
    "title": "Separating Cytokine Storm From Neurotoxicity After CAR-T Infusion",
    "subtitle": "Why giving tocilizumab alone fixed high fever and hypotension (CRS) yet failed to halt worsening word-finding aphasia and seizures (ICANS)",
    "category": "Medicine",
    "level": "Advanced · Extremely Long",
    "emoji": "🧬",
    "tags": [
      "Medicine",
      "Immunotherapy",
      "Oncology",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-med-cytokine-release-car-t-triage.json"
  },
  {
    "slug": "cs-psych-groupthink-challenger-normalization",
    "studio": "case-study",
    "title": "How Five Previous Successes Turned a Known Flaw Into \"Acceptable Risk\"",
    "subtitle": "Sociological and cognitive forensics of Diane Vaughan’s Normalization of Deviance and reversed burden of proof before the 1986 Challenger launch",
    "category": "Psychology",
    "level": "Advanced · Extremely Long",
    "emoji": "🚀",
    "tags": [
      "Psychology",
      "Organizational Safety",
      "Decision Bias",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-psych-groupthink-challenger-normalization.json"
  },
  {
    "slug": "cs-hist-bretton-woods-triffin-dilemma",
    "studio": "case-study",
    "title": "The Mathematical Paradox That Broke the 1944 Gold Standard",
    "subtitle": "Tracing Robert Triffin’s 1960 testimony, swelling Eurodollar claims vs. Fort Knox gold reserves, and the August 1971 Nixon Shock",
    "category": "History",
    "level": "Advanced · Extremely Long",
    "emoji": "🏛️",
    "tags": [
      "History",
      "Monetary History",
      "Macroeconomics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-hist-bretton-woods-triffin-dilemma.json"
  },
  {
    "slug": "cs-biz-platform-enshittification-multisided",
    "studio": "case-study",
    "title": "When Pay-to-Play Ads Replaced Organic Discovery on a Dominant Marketplace",
    "subtitle": "Analyzing Cory Doctorow’s three-stage platform lifecycle—subsidize users, lock in business suppliers, then extract surplus via sponsored-slot auctions",
    "category": "Business",
    "level": "Intermediate · Extremely Long",
    "emoji": "🧲",
    "tags": [
      "Business",
      "Platform Economics",
      "Strategy",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-biz-platform-enshittification-multisided.json"
  },
  {
    "slug": "cs-music-room-modes-bass-traps",
    "studio": "case-study",
    "title": "Why 1-Inch Acoustic Foam Never Fixed the Boomy Bass in a Home Studio",
    "subtitle": "Calculating axial standing-wave room modes ($f = c / 2L$), quarter-wavelength velocity maxima, and why thick corner traps beat thin wall foam",
    "category": "Music",
    "level": "Advanced · Extremely Long",
    "emoji": "🔊",
    "tags": [
      "Music",
      "Acoustics",
      "Studio Design",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-music-room-modes-bass-traps.json"
  },
  {
    "slug": "cs-lang-agglutinative-turkish-vowel-harmony",
    "studio": "case-study",
    "title": "Building an Entire Sentence Inside One Turkish Word",
    "subtitle": "Mastering 2-way (`-lar/-ler`) and 4-way (`-i/-ı/-u/-ü`) vowel harmony plus consonant mutation across agglutinative suffix chains",
    "category": "Languages",
    "level": "Intermediate · Extremely Long",
    "emoji": "🇹🇷",
    "tags": [
      "Languages",
      "Turkish",
      "Morphology",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-lang-agglutinative-turkish-vowel-harmony.json"
  },
  {
    "slug": "cs-clim-pumped-hydro-closed-loop-siting",
    "studio": "case-study",
    "title": "Building Giant Water Batteries Without Damming a Single River",
    "subtitle": "Evaluating GIS-identified off-river closed-loop pumped hydro (PSH) sites—head height, evaporation makeup, and 80% round-trip multi-hour economics",
    "category": "Climate & Energy",
    "level": "Intermediate · Very Long",
    "emoji": "💧",
    "tags": [
      "Climate & Energy",
      "Pumped Hydro",
      "Grid Storage",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-clim-pumped-hydro-closed-loop-siting.json"
  },
  {
    "slug": "cs-space-entry-descent-landing-mars",
    "studio": "case-study",
    "title": "Landing 20 Tons on Mars Where Parachutes Stop Working",
    "subtitle": "Why Mars’s 1%-density atmosphere breaks supersonic parachute scaling above 2 tons—and how supersonic retropropulsion (SRP) solves heavy human EDL",
    "category": "Space & Robotics",
    "level": "Advanced · Extremely Long",
    "emoji": "🔴",
    "tags": [
      "Space & Robotics",
      "Mars EDL",
      "Aerodynamics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-space-entry-descent-landing-mars.json"
  },
  {
    "slug": "cs-law-standard-essential-patents-frand",
    "studio": "case-study",
    "title": "The 5G Patent Tollbooth: Navigating FRAND, Hold-Up & Hold-Out",
    "subtitle": "Analyzing Standard-Essential Patent (SEP) royalty stacking, injunction bans, and top-down aggregate royalty valuation across connected cars and IoT",
    "category": "Law & Policy",
    "level": "Advanced · Extremely Long",
    "emoji": "⚖️",
    "tags": [
      "Law & Policy",
      "IP Law",
      "Antitrust",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-law-standard-essential-patents-frand.json"
  },
  {
    "slug": "cs-econ-central-bank-yield-curve-control",
    "studio": "case-study",
    "title": "Defending a 0.25% Bond Ceiling Against the Global Bond Market",
    "subtitle": "How central-bank Yield Curve Control (YCC) breaks market liquidity, weakens the domestic currency, and forces abrupt policy exits once inflation awakens",
    "category": "Economics & FinTech",
    "level": "Advanced · Extremely Long",
    "emoji": "🏦",
    "tags": [
      "Economics & FinTech",
      "Central Banking",
      "Fixed Income",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-econ-central-bank-yield-curve-control.json"
  },
  {
    "slug": "cs-ai-distillation-reasoning-shortcut",
    "studio": "case-study",
    "title": "The Distilled Student Model That Imitated Style Without Logic",
    "subtitle": "Why training a 7B student on 50,000 frontier reasoning traces boosted benchmark tone yet failed when numerical premises were perturbed",
    "category": "AI",
    "level": "Intermediate · Very Long",
    "emoji": "🧪",
    "tags": [
      "AI",
      "Distillation",
      "Reasoning",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-ai-distillation-reasoning-shortcut.json"
  },
  {
    "slug": "cs-cyber-rowhammer-dram-bitflip",
    "studio": "case-study",
    "title": "Flipping Another Tenant’s Kernel Bits Without Touching Their Memory",
    "subtitle": "Hardware-level forensics of many-sided DDR4/DDR5 Rowhammer disturbance errors bypassing Target Row Refresh (TRR) in multi-tenant clouds",
    "category": "Cybersecurity",
    "level": "Advanced · Extremely Long",
    "emoji": "🔨",
    "tags": [
      "Cybersecurity",
      "Hardware Security",
      "DRAM",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-cyber-rowhammer-dram-bitflip.json"
  },
  {
    "slug": "cs-eng-bridge-vortex-shedding-dampers",
    "studio": "case-study",
    "title": "Why a Gentle 35 km/h Breeze Made a Suspension Bridge Bounce",
    "subtitle": "Diagnosing Kármán vortex-shedding lock-in on a sleek box-girder bridge deck—and sizing tuned mass dampers plus aerodynamic guide vanes",
    "category": "Engineering",
    "level": "Intermediate · Very Long",
    "emoji": "🌉",
    "tags": [
      "Engineering",
      "Aeroelastics",
      "Civil",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-eng-bridge-vortex-shedding-dampers.json"
  },
  {
    "slug": "cs-math-markov-mixing-time-bottleneck",
    "studio": "case-study",
    "title": "When a 100,000-Step MCMC Sampler Missed Half the Probability Distribution",
    "subtitle": "Diagnosing exponentially slow Markov chain mixing across low-density energy barriers—and fixing it with Hamiltonian Monte Carlo & parallel tempering",
    "category": "Math",
    "level": "Advanced · Very Long",
    "emoji": "🔗",
    "tags": [
      "Math",
      "Bayesian MCMC",
      "Markov Chains",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-math-markov-mixing-time-bottleneck.json"
  },
  {
    "slug": "cs-sci-magnetohydrodynamic-solar-dynamo",
    "studio": "case-study",
    "title": "Why the Sun Flips Its Magnetic Poles Every Eleven Years",
    "subtitle": "Unraveling differential plasma rotation (Omega effect), helical convection (Alpha effect), and Babcock–Leighton flux transport in the solar dynamo",
    "category": "Science",
    "level": "Intermediate · Very Long",
    "emoji": "☀️",
    "tags": [
      "Science",
      "Astrophysics",
      "Plasma",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-sci-magnetohydrodynamic-solar-dynamo.json"
  },
  {
    "slug": "cs-med-refeeding-syndrome-electrolytes",
    "studio": "case-study",
    "title": "Why Feeding a Starved Patient Too Fast Can Stop Their Heart",
    "subtitle": "Tracing the abrupt insulin surge, transcellular phosphate/potassium/magnesium shift, and thiamine depletion of Refeeding Syndrome",
    "category": "Medicine",
    "level": "Intermediate · Very Long",
    "emoji": "🥗",
    "tags": [
      "Medicine",
      "Metabolism",
      "Critical Care",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-med-refeeding-syndrome-electrolytes.json"
  },
  {
    "slug": "cs-psych-prospect-theory-sunk-cost",
    "studio": "case-study",
    "title": "Why Leaders Double Down on Failing Projects After Spending $50 Million",
    "subtitle": "Using Kahneman & Tversky’s Prospect Theory S-shaped value curve to explain risk-seeking escalation of commitment in the domain of losses",
    "category": "Psychology",
    "level": "Intermediate · Very Long",
    "emoji": "🏗️",
    "tags": [
      "Psychology",
      "Prospect Theory",
      "Strategy",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-psych-prospect-theory-sunk-cost.json"
  },
  {
    "slug": "cs-hist-venetian-arsenal-assembly-line",
    "studio": "case-study",
    "title": "How 16th-Century Venice Built a Warship Every Single Day",
    "subtitle": "Reverse-engineering the Venetian Arsenal’s standardized interchangeable timber frames, canal moving assembly line, and pre-positioned rigging depots",
    "category": "History",
    "level": "Intermediate · Very Long",
    "emoji": "⚓",
    "tags": [
      "History",
      "Manufacturing",
      "Renaissance",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-hist-venetian-arsenal-assembly-line.json"
  },
  {
    "slug": "cs-biz-inventory-newsvendor-overage",
    "studio": "case-study",
    "title": "Why Ordering the \"Average\" Demand Left a High-Margin Retailer Broke",
    "subtitle": "Applying the Newsvendor Critical Ratio $F(Q^*) = c_u / (c_u + c_o)$ to seasonal retail, perishable food, and reserved GPU cloud capacity",
    "category": "Business",
    "level": "Intermediate · Very Long",
    "emoji": "📦",
    "tags": [
      "Business",
      "Operations",
      "Supply Chain",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-biz-inventory-newsvendor-overage.json"
  },
  {
    "slug": "cs-music-polyrhythm-metric-modulation",
    "studio": "case-study",
    "title": "How a 3-Against-4 Polyrhythm Shifts Perceived Tempo Without Changing BPM",
    "subtitle": "Decoding least-common-multiple composite grids, West African 12/8 bell timelines, and Elliott Carter / jazz metric modulation",
    "category": "Music",
    "level": "Intermediate · Very Long",
    "emoji": "🪘",
    "tags": [
      "Music",
      "Rhythm Theory",
      "Ethnomusicology",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-music-polyrhythm-metric-modulation.json"
  },
  {
    "slug": "cs-lang-arabic-triconsonantal-root-system",
    "studio": "case-study",
    "title": "How Three Consonants Unlock Forty Related Arabic Words at Once",
    "subtitle": "Decoding non-concatenative Semitic root-and-pattern morphology (*k-t-b*, *d-r-s*, *s-l-m*) across the Ten Derived Verb Forms (*Awzān*)",
    "category": "Languages",
    "level": "Advanced · Extremely Long",
    "emoji": "🕌",
    "tags": [
      "Languages",
      "Arabic",
      "Semitic Linguistics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-lang-arabic-triconsonantal-root-system.json"
  },
  {
    "slug": "cs-clim-ocean-alkalinity-enhancement-mrv",
    "studio": "case-study",
    "title": "How Do You Prove the Ocean Actually Absorbed Extra Carbon?",
    "subtitle": "Tackling Measurement, Reporting, and Verification (MRV) dilution limits, air–sea $\\text{CO}_2$ equilibration lag, and secondary $\\text{CaCO}_3$ precipitation in Ocean Alkalinity Enhancement",
    "category": "Climate & Energy",
    "level": "Advanced · Extremely Long",
    "emoji": "🌊",
    "tags": [
      "Climate & Energy",
      "Carbon Removal",
      "Ocean Chemistry",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-clim-ocean-alkalinity-enhancement-mrv.json"
  },
  {
    "slug": "cs-space-whole-body-mpc-quadruped",
    "studio": "case-study",
    "title": "Keeping a Four-Legged Robot Upright on Wet Black Ice",
    "subtitle": "Combining Convex Model Predictive Control (MPC), friction-cone contact constraints, and proprioceptive slip detection when vision fails",
    "category": "Space & Robotics",
    "level": "Advanced · Extremely Long",
    "emoji": "🐕",
    "tags": [
      "Space & Robotics",
      "Legged Robotics",
      "MPC",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-space-whole-body-mpc-quadruped.json"
  },
  {
    "slug": "cs-law-section-230-algorithmic-amplification",
    "studio": "case-study",
    "title": "Where Does Neutral Hosting End and Algorithmic Publishing Begin?",
    "subtitle": "Examining US Section 230 immunity boundaries, EU DSA systemic-risk duties, and legal distinctions between chronological hosting and predictive feed ranking",
    "category": "Law & Policy",
    "level": "Intermediate · Very Long",
    "emoji": "🏛️",
    "tags": [
      "Law & Policy",
      "Platform Law",
      "Tech Policy",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-law-section-230-algorithmic-amplification.json"
  },
  {
    "slug": "cs-econ-amm-impermanent-loss-lvr",
    "studio": "case-study",
    "title": "Why Automated Market-Maker Liquidity Providers Lost Money Despite High Fees",
    "subtitle": "Deriving Loss-Versus-Rebalancing (LVR) to show how stale constant-product pool prices bleed continuous arbitrage profit to informed traders",
    "category": "Economics & FinTech",
    "level": "Advanced · Extremely Long",
    "emoji": "⚖️",
    "tags": [
      "Economics & FinTech",
      "DeFi",
      "Market Microstructure",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-econ-amm-impermanent-loss-lvr.json"
  },
  {
    "slug": "cs-ai-federated-gradient-inversion",
    "studio": "case-study",
    "title": "Reconstructing Patient X-Rays From \"Anonymous\" Federated Gradients",
    "subtitle": "How an honest-but-curious central server inverted shared model weight updates to recover pixel-level medical scans despite zero raw data upload",
    "category": "AI",
    "level": "Advanced · Extremely Long",
    "emoji": "🖼️",
    "tags": [
      "AI",
      "Federated Learning",
      "Privacy",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-ai-federated-gradient-inversion.json"
  },
  {
    "slug": "cs-cyber-saml-xml-signature-wrapping",
    "studio": "case-study",
    "title": "The Valid Cryptographic Signature Attached to the Wrong User",
    "subtitle": "How XML Signature Wrapping (XSW) tricked an enterprise SAML SSO portal into verifying Bob’s signed assertion while logging in as Alice the Admin",
    "category": "Cybersecurity",
    "level": "Intermediate · Very Long",
    "emoji": "📜",
    "tags": [
      "Cybersecurity",
      "SSO",
      "SAML",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-cyber-saml-xml-signature-wrapping.json"
  },
  {
    "slug": "cs-eng-cryogenic-lh2-boiloff-embrittlement",
    "studio": "case-study",
    "title": "Storing Liquid Hydrogen at 20 Kelvin Without Cracking the Tank",
    "subtitle": "Balancing ortho-to-para hydrogen spin conversion boil-off, micro-cracking in carbon-fiber liners, and atomic hydrogen embrittlement in aerospace cryotanks",
    "category": "Engineering",
    "level": "Advanced · Extremely Long",
    "emoji": "🧊",
    "tags": [
      "Engineering",
      "Cryogenics",
      "Hydrogen",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-eng-cryogenic-lh2-boiloff-embrittlement.json"
  },
  {
    "slug": "cs-math-compressed-sensing-mri-l1",
    "studio": "case-study",
    "title": "Breaking the Nyquist Limit to Make Pediatric MRI Scans 4× Faster",
    "subtitle": "How Candès–Romberg–Tao–Donoho compressed sensing reconstructs crystal-clear medical images from just 25% of k-space samples using $\\ell_1$ sparsity",
    "category": "Math",
    "level": "Intermediate · Very Long",
    "emoji": "🧲",
    "tags": [
      "Math",
      "Signal Processing",
      "Compressed Sensing",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-math-compressed-sensing-mri-l1.json"
  },
  {
    "slug": "cs-sci-crispr-gene-drive-resistance",
    "studio": "case-study",
    "title": "How Mosquitoes Evolved Immunity to a CRISPR Gene Drive in Six Generations",
    "subtitle": "Tracing NHEJ repair-induced resistance alleles in population-suppression gene drives—and how ultra-conserved multiplexed targets defeated escape",
    "category": "Science",
    "level": "Advanced · Extremely Long",
    "emoji": "🦟",
    "tags": [
      "Science",
      "Gene Drive",
      "Evolution",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-sci-crispr-gene-drive-resistance.json"
  },
  {
    "slug": "cs-med-heparin-hit-paradoxical-clots",
    "studio": "case-study",
    "title": "When a Blood Thinner Caused Life-Threatening Clots and Falling Platelets",
    "subtitle": "Diagnosing Heparin-Induced Thrombocytopenia (HIT) via the 4Ts score, PF4–heparin antibody activation, and why giving warfarin early causes skin necrosis",
    "category": "Medicine",
    "level": "Advanced · Extremely Long",
    "emoji": "🩸",
    "tags": [
      "Medicine",
      "Hematology",
      "Pharmacology",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-med-heparin-hit-paradoxical-clots.json"
  },
  {
    "slug": "cs-psych-predictive-processing-pain",
    "studio": "case-study",
    "title": "When Tissue Heals Completely Yet the Alarm Keeps Ringing",
    "subtitle": "A Bayesian predictive-processing investigation into central sensitization, nociception vs. pain perception, and graded exposure neuro-retraining",
    "category": "Psychology",
    "level": "Advanced · Extremely Long",
    "emoji": "🧠",
    "tags": [
      "Psychology",
      "Neuroscience",
      "Pain Science",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-psych-predictive-processing-pain.json"
  },
  {
    "slug": "cs-hist-green-revolution-borlaug-wheat",
    "studio": "case-study",
    "title": "How Short-Stalked Wheat Prevented Famine for a Billion People",
    "subtitle": "Tracing Norman Borlaug’s Mexican shuttle-breeding breakthrough, semi-dwarf Norin-10 lodging resistance, and ecological trade-offs of high-input agriculture",
    "category": "History",
    "level": "Intermediate · Very Long",
    "emoji": "🌾",
    "tags": [
      "History",
      "Agronomy",
      "Genetics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-hist-green-revolution-borlaug-wheat.json"
  },
  {
    "slug": "cs-biz-mergers-integration-cultural-attrition",
    "studio": "case-study",
    "title": "How a $1.2B Tech Acquisition Lost 68% of Its Engineers in 18 Months",
    "subtitle": "Post-merger integration forensics revealing why spreadsheet revenue synergies evaporated when earn-out cliffs collided with centralized bureaucracy",
    "category": "Business",
    "level": "Advanced · Extremely Long",
    "emoji": "🤝",
    "tags": [
      "Business",
      "M&A",
      "Leadership",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-biz-mergers-integration-cultural-attrition.json"
  },
  {
    "slug": "cs-music-linear-phase-eq-preringing",
    "studio": "case-study",
    "title": "When a \"Transparent\" Linear-Phase Equalizer Ruined the Kick Punch",
    "subtitle": "Comparing symmetric FIR linear-phase pre-ringing against causal IIR minimum-phase rotation on steep low-end mastering cuts",
    "category": "Music",
    "level": "Advanced · Very Long",
    "emoji": "🎛️",
    "tags": [
      "Music",
      "Mastering",
      "DSP",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-music-linear-phase-eq-preringing.json"
  },
  {
    "slug": "cs-lang-korean-speech-levels-particles",
    "studio": "case-study",
    "title": "Choosing Between -습니다, -아요, and 반말 Without Awkwardness in Korean",
    "subtitle": "Mapping the dual axes of formality vs. politeness in Korean speech levels plus subject honorific `-시-` and topic (`은/는`) vs. subject (`이/가`) markers",
    "category": "Languages",
    "level": "Beginner · Very Long",
    "emoji": "🇰🇷",
    "tags": [
      "Languages",
      "Korean",
      "Pragmatics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-lang-korean-speech-levels-particles.json"
  },
  {
    "slug": "cs-clim-district-heating-waste-datacenters",
    "studio": "case-study",
    "title": "Heating 30,000 Apartments With AI Data Center Exhaust",
    "subtitle": "Why air-cooled 35 °C server exhaust failed legacy 90 °C radiator grids—and how direct-to-chip liquid cooling + industrial heat pumps unlocked 85% thermal reuse",
    "category": "Climate & Energy",
    "level": "Intermediate · Very Long",
    "emoji": "🏙️",
    "tags": [
      "Climate & Energy",
      "Data Centers",
      "Thermal Engineering",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-clim-district-heating-waste-datacenters.json"
  },
  {
    "slug": "cs-space-star-tracker-stray-light",
    "studio": "case-study",
    "title": "When Earthshine Blinded a Satellite’s Arc-Second Star Camera",
    "subtitle": "Diagnosing Sun/Earth stray-light keep-out-zone violations in optical star trackers and sizing dual-head orthogonal mounting + black-baffle optics",
    "category": "Space & Robotics",
    "level": "Intermediate · Very Long",
    "emoji": "✨",
    "tags": [
      "Space & Robotics",
      "ADCS",
      "Optics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-space-star-tracker-stray-light.json"
  },
  {
    "slug": "cs-law-carbon-border-cbam-supply-audit",
    "studio": "case-study",
    "title": "When Missing Supplier Data Doubled a Steel Importer’s Border Tariff",
    "subtitle": "Navigating EU Carbon Border Adjustment Mechanism (CBAM) verified embedded emissions, punitive default values, and resource-shuffling anti-circumvention rules",
    "category": "Law & Policy",
    "level": "Intermediate · Very Long",
    "emoji": "🛃",
    "tags": [
      "Law & Policy",
      "Trade Law",
      "Climate Policy",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-law-carbon-border-cbam-supply-audit.json"
  },
  {
    "slug": "cs-econ-sovereign-debt-original-sin",
    "studio": "case-study",
    "title": "When a 30% Currency Drop Doubled a Country’s Debt Without Borrowing a Cent",
    "subtitle": "Tracing Barry Eichengreen’s \"Original Sin\" currency-mismatch trap in emerging-market sovereign finance and how local-currency bond markets break the spiral",
    "category": "Economics & FinTech",
    "level": "Intermediate · Very Long",
    "emoji": "🌍",
    "tags": [
      "Economics & FinTech",
      "Sovereign Debt",
      "International Finance",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-econ-sovereign-debt-original-sin.json"
  },
  {
    "slug": "cs-ai-voice-clone-watermark-evasion",
    "studio": "case-study",
    "title": "When Neural Audio Codecs Erased AI Speech Watermarks",
    "subtitle": "Why passing synthetic speech through a low-bitrate EnCodec / Opus telephone bridge wiped out imperceptible provenance signals",
    "category": "AI",
    "level": "Intermediate · Very Long",
    "emoji": "🎙️",
    "tags": [
      "AI",
      "Audio Forensics",
      "Deepfakes",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-ai-voice-clone-watermark-evasion.json"
  },
  {
    "slug": "cs-cyber-firmware-uefi-bootkit-tpm",
    "studio": "case-study",
    "title": "The Malware That Survived Wiping the SSD and Reinstalling the OS",
    "subtitle": "Hunting persistent UEFI SPI-flash bootkits through measured-boot TPM Platform Configuration Registers (PCRs) and Secure Boot DBX revocations",
    "category": "Cybersecurity",
    "level": "Advanced · Very Long",
    "emoji": "💻",
    "tags": [
      "Cybersecurity",
      "Firmware",
      "TPM",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-cyber-firmware-uefi-bootkit-tpm.json"
  },
  {
    "slug": "cs-eng-pcie-signal-integrity-crosstalk",
    "studio": "case-study",
    "title": "The 1.4-Millimeter Via Stub That Collapsed a 64 GT/s PCIe Link",
    "subtitle": "High-speed PCB signal-integrity forensics diagnosing quarter-wave via-stub reflections, PAM4 eye closure, and backdrilling fixes",
    "category": "Engineering",
    "level": "Advanced · Very Long",
    "emoji": "🖥️",
    "tags": [
      "Engineering",
      "Signal Integrity",
      "Hardware",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-eng-pcie-signal-integrity-crosstalk.json"
  },
  {
    "slug": "cs-sci-euv-tin-plasma-lithography",
    "studio": "case-study",
    "title": "Blasting 50,000 Molten Tin Droplets a Second to Print 2-Nanometer Chips",
    "subtitle": "The extreme optics, dual-pulse $\\text{CO}_2$ laser plasma physics, and Mo/Si Bragg mirrors required to generate 13.5 nm light inside a vacuum",
    "category": "Science",
    "level": "Advanced · Very Long",
    "emoji": "🔬",
    "tags": [
      "Science",
      "Photonics",
      "Semiconductors",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-sci-euv-tin-plasma-lithography.json"
  },
  {
    "slug": "cs-med-ventilator-lung-protective-ards",
    "studio": "case-study",
    "title": "How Smaller Breaths Cut ARDS ICU Mortality by a Quarter",
    "subtitle": "Understanding \"baby lung\" physiology, driving pressure ($\\Delta P = P_{\\text{plat}} - \\text{PEEP}$), and why traditional 12 mL/kg ventilation tore healthy alveoli apart",
    "category": "Medicine",
    "level": "Intermediate · Very Long",
    "emoji": "🫁",
    "tags": [
      "Medicine",
      "Pulmonology",
      "ICU",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-med-ventilator-lung-protective-ards.json"
  },
  {
    "slug": "cs-ai-lora-adapter-merging-ties",
    "studio": "case-study",
    "title": "Why Averaging Three Expert LoRA Adapters Made All Three Worse",
    "subtitle": "Diagnosing sign-conflict interference and redundant weight dilution when merging specialist adapters—and solving it with TIES-Merging & DARE",
    "category": "AI",
    "level": "Advanced · Extremely Long",
    "emoji": "🧬",
    "tags": [
      "AI",
      "Model Merging",
      "LoRA",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-ai-lora-adapter-merging-ties.json"
  },
  {
    "slug": "cs-cyber-http-request-smuggling-clte",
    "studio": "case-study",
    "title": "One HTTP Packet That Hijacked the Next Stranger’s Login Session",
    "subtitle": "Forensic dissection of CL.TE HTTP/1.1 request smuggling across a reverse proxy and origin server sharing a persistent keep-alive TCP connection",
    "category": "Cybersecurity",
    "level": "Advanced · Extremely Long",
    "emoji": "🕵️",
    "tags": [
      "Cybersecurity",
      "Web Security",
      "HTTP",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-cyber-http-request-smuggling-clte.json"
  },
  {
    "slug": "cs-eng-metal-fatigue-paris-crack-growth",
    "studio": "case-study",
    "title": "Why an Aluminum Fuselage Snapped at Half Its Static Yield Strength",
    "subtitle": "Fracture-mechanics forensics of square-window stress concentration, Paris-Law cyclic crack growth ($da/dN = C(\\Delta K)^m$), and damage-tolerant inspection intervals",
    "category": "Engineering",
    "level": "Advanced · Extremely Long",
    "emoji": "✈️",
    "tags": [
      "Engineering",
      "Fracture Mechanics",
      "Aerospace",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-eng-metal-fatigue-paris-crack-growth.json"
  },
  {
    "slug": "cs-math-stiff-ode-explicit-instability",
    "studio": "case-study",
    "title": "Why a Fourth-Order Runge-Kutta Solver Exploded on a Smooth Chemical Curve",
    "subtitle": "Understanding stiffness ratios ($\\lambda_{\\max}/\\lambda_{\\min} = 10^6$), A-stability regions, and why implicit BDF/Radau methods run 10,000× faster",
    "category": "Math",
    "level": "Advanced · Extremely Long",
    "emoji": "💥",
    "tags": [
      "Math",
      "Numerical ODEs",
      "Scientific Computing",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-math-stiff-ode-explicit-instability.json"
  },
  {
    "slug": "cs-sci-ribosome-frameshift-mrna-n1",
    "studio": "case-study",
    "title": "How a Single Modified RNA Letter Caused +1 Ribosomal Frameshifting",
    "subtitle": "Tracing Mulroney et al.’s discovery that N1-methylpseudouridine ($\text{m}^1\\Psi$) stalls ribosomes on slippery poly-U runs—and how synonymous codon swaps eliminate it cleanly",
    "category": "Science",
    "level": "Advanced · Extremely Long",
    "emoji": "🧬",
    "tags": [
      "Science",
      "Molecular Biology",
      "mRNA",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-sci-ribosome-frameshift-mrna-n1.json"
  },
  {
    "slug": "cs-med-osmotic-demyelination-hyponatremia",
    "studio": "case-study",
    "title": "When Fixing Low Sodium Too Fast Destroyed Brainstem Myelin",
    "subtitle": "Managing chronic severe hyponatremia ($\text{Na}^+ = 108\\text{ mEq/L}$) safely—why unexpected water diuresis overcorrects sodium and how DDAVP clamp prevents ODS",
    "category": "Medicine",
    "level": "Advanced · Extremely Long",
    "emoji": "🧠",
    "tags": [
      "Medicine",
      "Nephrology",
      "Neurology",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-med-osmotic-demyelination-hyponatremia.json"
  },
  {
    "slug": "cs-psych-hindsight-bias-postmortem",
    "studio": "case-study",
    "title": "Why Every Failure Looks \"Obvious\" Only After It Happens",
    "subtitle": "Dissecting Baruch Fischhoff’s Hindsight Bias (\"creeping determinism\") and how outcome knowledge corrupts medical morbidity reviews and tech post-mortems",
    "category": "Psychology",
    "level": "Intermediate · Extremely Long",
    "emoji": "🔍",
    "tags": [
      "Psychology",
      "Hindsight Bias",
      "Safety Culture",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-psych-hindsight-bias-postmortem.json"
  },
  {
    "slug": "cs-hist-south-sea-bubble-1720-debt",
    "studio": "case-study",
    "title": "How Isaac Newton Lost a Fortune in the 1720 South Sea Bubble",
    "subtitle": "Forensic financial reconstruction of Britain’s debt-for-equity conversion scheme, company-funded margin loans, and why Newton exited early—then FOMO’d back at the top",
    "category": "History",
    "level": "Intermediate · Extremely Long",
    "emoji": "🫧",
    "tags": [
      "History",
      "Financial Bubbles",
      "Economics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-hist-south-sea-bubble-1720-debt.json"
  },
  {
    "slug": "cs-biz-innovators-dilemma-gross-margin",
    "studio": "case-study",
    "title": "Why Listening to Your Best Customers Can Bankrupt a Market Leader",
    "subtitle": "Clayton Christensen’s asymmetric financial motivation: why rational CFOs reject 20%-margin low-end disruptors until the disruptor climbs upmarket and wipes them out",
    "category": "Business",
    "level": "Advanced · Extremely Long",
    "emoji": "📉",
    "tags": [
      "Business",
      "Strategy",
      "Disruption",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-biz-innovators-dilemma-gross-margin.json"
  },
  {
    "slug": "cs-music-fm-synthesis-bessel-sidebands",
    "studio": "case-study",
    "title": "How Two Pure Sine Waves Created Electric Pianos, Bells, and Brass (FM Synthesis)",
    "subtitle": "Decoding John Chowning’s frequency-modulation equation, carrier-to-modulator harmonic ratios, and Bessel-function ($J_n(I)$) sideband spectra",
    "category": "Music",
    "level": "Advanced · Extremely Long",
    "emoji": "🎹",
    "tags": [
      "Music",
      "Synthesis",
      "Signal Math",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-music-fm-synthesis-bessel-sidebands.json"
  },
  {
    "slug": "cs-lang-german-case-word-order-v2",
    "studio": "case-study",
    "title": "Why the German Verb Moves to the End—and Why Word Order Doesn’t Tell You Who Bit Whom",
    "subtitle": "Mastering German Verb-Second (V2) main clauses, Verb-Final (`weil`/`dass`) subordinates, and Nominative/Accusative/Dative/Genitive case tracking",
    "category": "Languages",
    "level": "Intermediate · Extremely Long",
    "emoji": "🇩🇪",
    "tags": [
      "Languages",
      "German",
      "Syntax",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-lang-german-case-word-order-v2.json"
  },
  {
    "slug": "cs-clim-enhanced-rock-weathering-basalt",
    "studio": "case-study",
    "title": "Turning Farmland Into a Permanent Carbon Sink With Crushed Volcanic Rock",
    "subtitle": "Evaluating Enhanced Rock Weathering (ERW) basalt dissolution kinetics, grinding energy penalties, soil pH co-benefits, and pore-water alkalinity MRV",
    "category": "Climate & Energy",
    "level": "Intermediate · Very Long",
    "emoji": "🪨",
    "tags": [
      "Climate & Energy",
      "Carbon Removal",
      "Geochemistry",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-clim-enhanced-rock-weathering-basalt.json"
  },
  {
    "slug": "cs-space-orbital-rendezvous-cw-paradox",
    "studio": "case-study",
    "title": "Why Thrusters Firing Forward Made an Astronaut Drift *Farther* Behind",
    "subtitle": "Solving the Clohessy–Wiltshire orbital rendezvous paradox—where braking drops you into a lower, faster orbit to catch a target ahead",
    "category": "Space & Robotics",
    "level": "Advanced · Extremely Long",
    "emoji": "🛸",
    "tags": [
      "Space & Robotics",
      "Orbital Mechanics",
      "Rendezvous",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-space-orbital-rendezvous-cw-paradox.json"
  },
  {
    "slug": "cs-law-clinical-trial-endpoint-surrogate",
    "studio": "case-study",
    "title": "When Shrinking a Tumor on CT Scan Failed to Help Patients Live Longer",
    "subtitle": "Evaluating FDA Accelerated Approval on surrogate endpoints (PFS / tumor shrinkage) vs. delayed confirmatory overall-survival trials and market withdrawal enforcement",
    "category": "Law & Policy",
    "level": "Advanced · Extremely Long",
    "emoji": "⚖️",
    "tags": [
      "Law & Policy",
      "FDA Regulation",
      "Bioethics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-law-clinical-trial-endpoint-surrogate.json"
  },
  {
    "slug": "cs-econ-shadow-banking-repo-haircut-run",
    "studio": "case-study",
    "title": "How a 20% Repo Haircut Triggered a Modern Bank Run Without a Single Teller Line",
    "subtitle": "Tracing Gary Gorton’s wholesale \"run on repo,\" leveraged collateral fire-sale spirals, and why March 2020 even froze the $20T US Treasury market",
    "category": "Economics & FinTech",
    "level": "Advanced · Extremely Long",
    "emoji": "🏦",
    "tags": [
      "Economics & FinTech",
      "Shadow Banking",
      "Systemic Risk",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-econ-shadow-banking-repo-haircut-run.json"
  },
  {
    "slug": "cs-ai-kv-quantization-outliers",
    "studio": "case-study",
    "title": "The 0.1% Activation Outlier Channels That Broke 4-Bit Quantization",
    "subtitle": "Why naive INT4 quantization destroyed accuracy on a 70B LLM until SmoothQuant migration and AWQ salience-aware scaling tamed outlier channels",
    "category": "AI",
    "level": "Advanced · Very Long",
    "emoji": "📉",
    "tags": [
      "AI",
      "Quantization",
      "AWQ",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-ai-kv-quantization-outliers.json"
  },
  {
    "slug": "cs-cyber-cache-deception-cdn-sessions",
    "studio": "case-study",
    "title": "When Adding `/logo.css` to a Profile URL Cached Private Banking Data Globally",
    "subtitle": "Tracing Web Cache Deception across path-normalization mismatches between origin web frameworks and edge CDN extension caching rules",
    "category": "Cybersecurity",
    "level": "Intermediate · Very Long",
    "emoji": "🗃️",
    "tags": [
      "Cybersecurity",
      "CDN",
      "Web Cache",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-cyber-cache-deception-cdn-sessions.json"
  },
  {
    "slug": "cs-eng-cavitation-pump-npsh-erosion",
    "studio": "case-study",
    "title": "The Boiling Water That Ate Through Solid Stainless Pump Impellers",
    "subtitle": "Diagnosing suction-side cavitation when local pressure dips below vapor pressure ($\\text{NPSH}_a < \\text{NPSH}_r$)—causing supersonic micro-jet pitting",
    "category": "Engineering",
    "level": "Intermediate · Very Long",
    "emoji": "💧",
    "tags": [
      "Engineering",
      "Fluid Mechanics",
      "Rotating Equipment",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-eng-cavitation-pump-npsh-erosion.json"
  },
  {
    "slug": "cs-math-multiple-testing-fdr-bh",
    "studio": "case-study",
    "title": "1,000 \"Statistically Significant\" Genes From Pure Random Noise",
    "subtitle": "Balancing Family-Wise Error Rate (Bonferroni) against False Discovery Rate (Benjamini–Hochberg) across 20,000 parallel hypothesis tests",
    "category": "Math",
    "level": "Intermediate · Very Long",
    "emoji": "🧬",
    "tags": [
      "Math",
      "Statistics",
      "Genomics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-math-multiple-testing-fdr-bh.json"
  },
  {
    "slug": "cs-sci-earthquake-liquefaction-pore-pressure",
    "studio": "case-study",
    "title": "When Solid Coastal Ground Turned Into Quicksand in Twelve Seconds",
    "subtitle": "Tracing Terzaghi effective stress ($\\sigma' = \\sigma - u$) collapse under cyclic seismic shear in saturated loose sand—and stone-column drainage mitigation",
    "category": "Science",
    "level": "Intermediate · Very Long",
    "emoji": "🌋",
    "tags": [
      "Science",
      "Geophysics",
      "Geotech",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-sci-earthquake-liquefaction-pore-pressure.json"
  },
  {
    "slug": "cs-med-serotonin-syndrome-vs-nms",
    "studio": "case-study",
    "title": "Telling Two Identical-Looking Drug Fevers Apart at the Bedside",
    "subtitle": "Using Hunter Toxicity Criteria (inducible ankle clonus & hyperreflexia) to separate acute Serotonin Syndrome from lead-pipe Neuroleptic Malignant Syndrome",
    "category": "Medicine",
    "level": "Intermediate · Very Long",
    "emoji": "💊",
    "tags": [
      "Medicine",
      "Toxicology",
      "Pharmacology",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-med-serotonin-syndrome-vs-nms.json"
  },
  {
    "slug": "cs-psych-ego-depletion-replication-revision",
    "studio": "case-study",
    "title": "The Famous \"Glucose Willpower Battery\" That Vanished Under Replication",
    "subtitle": "How a 23-lab pre-registered replication (Hagger et al., 2016) overturned the classic ego-depletion glucose model in favor of motivation & opportunity-cost allocation",
    "category": "Psychology",
    "level": "Intermediate · Very Long",
    "emoji": "🔋",
    "tags": [
      "Psychology",
      "Metascience",
      "Motivation",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-psych-ego-depletion-replication-revision.json"
  },
  {
    "slug": "cs-hist-transatlantic-cable-1858-kelvin",
    "studio": "case-study",
    "title": "How One Stubborn Electrician Fried the First Transatlantic Cable—and Lord Kelvin Saved It",
    "subtitle": "Tracing RC diffusion smearing (Law of Squares), Whitehouse’s catastrophic 2,000-volt induction coils, and Thomson’s mirror galvanometer triumph in 1866",
    "category": "History",
    "level": "Intermediate · Very Long",
    "emoji": "⚡",
    "tags": [
      "History",
      "Electrical Engineering",
      "Telecoms",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-hist-transatlantic-cable-1858-kelvin.json"
  },
  {
    "slug": "cs-biz-freemium-support-cost-inversion",
    "studio": "case-study",
    "title": "When Going Viral on a Free AI Tier Nearly Bankrupted a Startup in 30 Days",
    "subtitle": "Unit-economics breakdown when variable GPU inference & support costs per free user exceed paying-cohort gross profit under 1.2% freemium conversion",
    "category": "Business",
    "level": "Intermediate · Very Long",
    "emoji": "🔥",
    "tags": [
      "Business",
      "AI Economics",
      "Freemium",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-biz-freemium-support-cost-inversion.json"
  },
  {
    "slug": "cs-music-choir-just-intonation-drift",
    "studio": "case-study",
    "title": "Why an Elite A Cappella Choir Singing Perfectly in Tune Drifts Flat",
    "subtitle": "Tracing the 21.5-cent Syntonic Comma (81/80) through a classic I–vi–ii–V–I progression sung in pure Just Intonation ratios",
    "category": "Music",
    "level": "Intermediate · Very Long",
    "emoji": "🎶",
    "tags": [
      "Music",
      "Tuning Theory",
      "Choral Acoustics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-music-choir-just-intonation-drift.json"
  },
  {
    "slug": "cs-lang-polysynthetic-inuktitut-incorporation",
    "studio": "case-study",
    "title": "How One Single Inuktitut Word Expresses an Entire English Paragraph",
    "subtitle": "Deconstructing polysynthetic noun incorporation, productive postbases, and polypersonal verb endings in Inuit-Yupik-Unangan grammar",
    "category": "Languages",
    "level": "Advanced · Extremely Long",
    "emoji": "❄️",
    "tags": [
      "Languages",
      "Inuktitut",
      "Linguistics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-lang-polysynthetic-inuktitut-incorporation.json"
  },
  {
    "slug": "cs-clim-nuclear-smr-nth-of-a-kind-learning",
    "studio": "case-study",
    "title": "Why First-of-a-Kind Small Modular Reactors Cost Double Their Brochure—and How Factory Learning Works",
    "subtitle": "Dissecting Wright’s Law Nth-of-a-Kind (NOAK) vs. First-of-a-Kind (FOAK) nuclear economics, lost scale-economy penalties, and standardized licensing fleets",
    "category": "Climate & Energy",
    "level": "Advanced · Extremely Long",
    "emoji": "⚛️",
    "tags": [
      "Climate & Energy",
      "Nuclear",
      "Energy Economics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-clim-nuclear-smr-nth-of-a-kind-learning.json"
  },
  {
    "slug": "cs-space-tactile-visuotactile-dexterity",
    "studio": "case-study",
    "title": "Inserting a USB-C Cable Blindfolded: Why Vision-Only Robots Stall on Tight Assembly",
    "subtitle": "Combining GelSight optical elastomeric tactile skins, 6-axis shear-force estimation, and compliance policies when fingers occlude the camera",
    "category": "Space & Robotics",
    "level": "Advanced · Extremely Long",
    "emoji": "🦾",
    "tags": [
      "Space & Robotics",
      "Tactile Sensing",
      "Manipulation",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-space-tactile-visuotactile-dexterity.json"
  },
  {
    "slug": "cs-law-open-banking-psd2-liability",
    "studio": "case-study",
    "title": "Why Sharing Your Bank Password With a Budgeting App Broke Fraud Protection",
    "subtitle": "Tracing the shift from legacy credential screen-scraping to tokenized OAuth2 Open Banking APIs (EU PSD2 / US CFPB 1033) and Strong Customer Authentication",
    "category": "Law & Policy",
    "level": "Intermediate · Very Long",
    "emoji": "🏦",
    "tags": [
      "Law & Policy",
      "FinTech Law",
      "Open Banking",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-law-open-banking-psd2-liability.json"
  },
  {
    "slug": "cs-econ-carbon-tax-vs-cap-and-trade",
    "studio": "case-study",
    "title": "Carbon Tax vs. Cap-and-Trade: Why Uncertainty Changes Everything",
    "subtitle": "Applying Martin Weitzman’s classic 1974 \"Prices vs. Quantities\" theorem—comparing marginal abatement cost slopes vs. marginal climate damage slopes and hybrid price collars",
    "category": "Economics & FinTech",
    "level": "Advanced · Extremely Long",
    "emoji": "⚖️",
    "tags": [
      "Economics & FinTech",
      "Climate Economics",
      "Public Policy",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-econ-carbon-tax-vs-cap-and-trade.json"
  },
  {
    "slug": "cs-ai-rag-chunk-boundary-amnesia",
    "studio": "case-study",
    "title": "When Fixed 512-Token Chunking Severed \"Except When\" From the Policy Rule",
    "subtitle": "Why naive character chunking made an enterprise HR RAG bot give dangerously confident wrong answers—and how semantic + parent-document retrieval fixed it",
    "category": "AI",
    "level": "Intermediate · Very Long",
    "emoji": "✂️",
    "tags": [
      "AI",
      "RAG",
      "Chunking",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-ai-rag-chunk-boundary-amnesia.json"
  },
  {
    "slug": "cs-cyber-bluetooth-ble-pairing-mitm",
    "studio": "case-study",
    "title": "Intercepting a Connected Insulin Pump Over Bluetooth Low Energy",
    "subtitle": "Why \"Just Works\" BLE Legacy Pairing and unauthenticated GATT characteristics let a nearby smartphone replay dosing commands from 15 meters away",
    "category": "Cybersecurity",
    "level": "Intermediate · Very Long",
    "emoji": "📡",
    "tags": [
      "Cybersecurity",
      "IoT",
      "Bluetooth",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-cyber-bluetooth-ble-pairing-mitm.json"
  },
  {
    "slug": "cs-eng-superconducting-magnet-quench",
    "studio": "case-study",
    "title": "Dumping 150 Megajoules Safely When a Superconducting Magnet Quenches",
    "subtitle": "Tracing normal-zone resistive hot-spot runaway in NbTi and REBCO HTS coils—and why active quench heaters intentionally warm the *entire* magnet",
    "category": "Engineering",
    "level": "Advanced · Extremely Long",
    "emoji": "🧲",
    "tags": [
      "Engineering",
      "Superconductors",
      "Magnetics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-eng-superconducting-magnet-quench.json"
  },
  {
    "slug": "cs-math-elliptic-curve-nonce-reuse",
    "studio": "case-study",
    "title": "How One Repeated Random Number Cracked 256-Bit Elliptic Curve Signatures",
    "subtitle": "Algebraic recovery of an ECDSA private key $d$ in two lines of modular arithmetic when two signatures share the same ephemeral nonce $k$",
    "category": "Math",
    "level": "Advanced · Very Long",
    "emoji": "🔐",
    "tags": [
      "Math",
      "Cryptography",
      "Number Theory",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-math-elliptic-curve-nonce-reuse.json"
  },
  {
    "slug": "cs-sci-thermohaline-paleoclimate-younger-dryas",
    "studio": "case-study",
    "title": "How a Freshwater Flood Plunged Europe Back Into an Ice Age in One Decade",
    "subtitle": "Reconstructing Greenland $\\delta^{18}\\text{O}$ ice cores, Lake Agassiz meltwater routing, and bistable North Atlantic overturning collapse during the Younger Dryas",
    "category": "Science",
    "level": "Advanced · Extremely Long",
    "emoji": "🧊",
    "tags": [
      "Science",
      "Paleoclimate",
      "Oceanography",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-sci-thermohaline-paleoclimate-younger-dryas.json"
  },
  {
    "slug": "cs-med-tumor-lysis-syndrome-rasburicase",
    "studio": "case-study",
    "title": "When Chemo Worked So Fast the Dying Tumor Blocked the Kidneys",
    "subtitle": "Preventing and rescuing Tumor Lysis Syndrome (TLS) hyperkalemia, hyperphosphatemia, hypocalcemia, and uric-acid crystal nephropathy",
    "category": "Medicine",
    "level": "Advanced · Extremely Long",
    "emoji": "🧪",
    "tags": [
      "Medicine",
      "Oncology",
      "Emergency",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-med-tumor-lysis-syndrome-rasburicase.json"
  },
  {
    "slug": "cs-psych-theory-of-mind-curse-knowledge",
    "studio": "case-study",
    "title": "Why the Smartest Engineer on the Team Wrote the Most Confusing Tutorial",
    "subtitle": "Investigating Elizabeth Newton’s \"Tappers and Listeners\" experiment and how expert mental chunking blinds authors to beginner cognitive load",
    "category": "Psychology",
    "level": "Beginner · Extremely Long",
    "emoji": "🥁",
    "tags": [
      "Psychology",
      "Communication",
      "Instructional Design",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-psych-theory-of-mind-curse-knowledge.json"
  },
  {
    "slug": "cs-hist-smallpox-variolation-ring-eradication",
    "studio": "case-study",
    "title": "How Surveillance & Ring Vaccination Eradicated Smallpox Without 100% Global Coverage",
    "subtitle": "From Lady Mary Montagu’s Ottoman variolation and Jenner’s 1796 cowpox to William Foege’s 1967 Nigerian vaccine-shortage breakthrough",
    "category": "History",
    "level": "Intermediate · Very Long",
    "emoji": "💉",
    "tags": [
      "History",
      "Public Health",
      "Epidemiology",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-hist-smallpox-variolation-ring-eradication.json"
  },
  {
    "slug": "cs-biz-transfer-pricing-incentive-silo",
    "studio": "case-study",
    "title": "How Double-Marginalization Made a Conglomerate Buy From Its Own Rival",
    "subtitle": "Analyzing internal transfer-pricing markup wars where Division B rejected Division A’s idle factory capacity to buy externally—costing the parent company $14M",
    "category": "Business",
    "level": "Advanced · Extremely Long",
    "emoji": "🏢",
    "tags": [
      "Business",
      "Managerial Economics",
      "Incentives",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-biz-transfer-pricing-incentive-silo.json"
  },
  {
    "slug": "cs-music-dithering-quantization-truncation",
    "studio": "case-study",
    "title": "Why Adding Intentional Noise Makes 16-Bit Digital Audio Sound Cleaner",
    "subtitle": "Understanding correlated harmonic truncation distortion at quiet reverb tails—and how 1-LSB TPDF dither linearizes digital bit-depth reduction",
    "category": "Music",
    "level": "Intermediate · Very Long",
    "emoji": "🎚️",
    "tags": [
      "Music",
      "Digital Audio",
      "Mastering",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-music-dithering-quantization-truncation.json"
  },
  {
    "slug": "cs-lang-pitch-stress-lexical-contrast",
    "studio": "case-study",
    "title": "Why Fluent Grammar Still Sounds \"Foreign\": Stress-Timed vs. Syllable- & Mora-Timed Rhythm",
    "subtitle": "Unpacking vowel reduction (schwa), syllable isochrony in French/Spanish, and Japanese moraic timing (*kitte* vs. *kite*) in second-language prosody",
    "category": "Languages",
    "level": "Intermediate · Very Long",
    "emoji": "🗣️",
    "tags": [
      "Languages",
      "Phonology",
      "Prosody",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-lang-pitch-stress-lexical-contrast.json"
  },
  {
    "slug": "cs-clim-virtual-power-plant-der-dispatch",
    "studio": "case-study",
    "title": "Replacing a Gas Peaker Plant With 45,000 Home Batteries and Smart Thermostats",
    "subtitle": "Orchestrating Distributed Energy Resources (DERs) into a Virtual Power Plant—solving rebound spikes, Wi-Fi dropout diversity, and IEEE 2030.5 telemetry",
    "category": "Climate & Energy",
    "level": "Intermediate · Very Long",
    "emoji": "🏠",
    "tags": [
      "Climate & Energy",
      "Virtual Power Plant",
      "Smart Grid",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-clim-virtual-power-plant-der-dispatch.json"
  },
  {
    "slug": "cs-space-ion-thruster-grid-erosion",
    "studio": "case-study",
    "title": "How Magnetic Shielding Extended Electric Ion Thrusters From 10,000 to 50,000 Hours",
    "subtitle": "Stopping boron-nitride ceramic channel sputtering in Hall-effect thrusters by shaping magnetic field lines parallel to channel walls",
    "category": "Space & Robotics",
    "level": "Advanced · Very Long",
    "emoji": "⚡",
    "tags": [
      "Space & Robotics",
      "Electric Propulsion",
      "Plasma",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-space-ion-thruster-grid-erosion.json"
  },
  {
    "slug": "cs-law-geofence-warrant-fourth-amendment",
    "studio": "case-study",
    "title": "Searching Every Phone Inside a Two-Block Radius Without Naming a Suspect",
    "subtitle": "Constitutional analysis of reverse-location geofence warrants under Fourth Amendment particularity, *Carpenter* third-party doctrine, and on-device encrypted location history",
    "category": "Law & Policy",
    "level": "Intermediate · Very Long",
    "emoji": "📍",
    "tags": [
      "Law & Policy",
      "Constitutional Law",
      "Privacy",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-law-geofence-warrant-fourth-amendment.json"
  },
  {
    "slug": "cs-econ-payment-clearing-herstatt-settlement",
    "studio": "case-study",
    "title": "How a 5-Hour Time-Zone Gap Froze Global Foreign Exchange in 1974",
    "subtitle": "Tracing Herstatt Settlement Risk when a German bank closed after collecting Deutsche Marks in Frankfurt—hours before paying out US Dollars in New York",
    "category": "Economics & FinTech",
    "level": "Intermediate · Very Long",
    "emoji": "🌐",
    "tags": [
      "Economics & FinTech",
      "Payments",
      "FX Clearing",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-econ-payment-clearing-herstatt-settlement.json"
  },
  {
    "slug": "cs-ai-world-model-physics-hallucination",
    "studio": "case-study",
    "title": "Photorealistic Video Generation That Broke Conservation of Momentum",
    "subtitle": "Evaluating why pixel-prediction diffusion video models nail surface textures yet hallucinate vanishing objects, ghost collisions, and impossible gravity",
    "category": "AI",
    "level": "Advanced · Extremely Long",
    "emoji": "🎬",
    "tags": [
      "AI",
      "World Models",
      "Robotics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-ai-world-model-physics-hallucination.json"
  },
  {
    "slug": "cs-cyber-container-escape-cgroup-ns",
    "studio": "case-study",
    "title": "Breaking Out of a Docker Container Onto the Host Kernel in Four Commands",
    "subtitle": "Forensic analysis of `CAP_SYS_ADMIN` privilege abuse, `release_agent` cgroup escapes, and why containers are process isolation—not VMs",
    "category": "Cybersecurity",
    "level": "Advanced · Extremely Long",
    "emoji": "🐳",
    "tags": [
      "Cybersecurity",
      "Kubernetes",
      "Linux Kernel",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-cyber-container-escape-cgroup-ns.json"
  },
  {
    "slug": "cs-eng-pll-clock-jitter-adc-snr",
    "studio": "case-study",
    "title": "When 500 Femtoseconds of Clock Jitter Turned a 16-Bit ADC Into 11 Bits",
    "subtitle": "Why high-frequency RF direct sampling obeys $\\text{SNR}_{\\text{jitter}} = -20\\log_{10}(2\\pi f_{\\text{in}} t_j)$ regardless of how expensive the converter chip is",
    "category": "Engineering",
    "level": "Advanced · Very Long",
    "emoji": "📻",
    "tags": [
      "Engineering",
      "RF Design",
      "Mixed-Signal",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-eng-pll-clock-jitter-adc-snr.json"
  },
  {
    "slug": "cs-sci-topological-insulator-edge-states",
    "studio": "case-study",
    "title": "A Crystal That Is an Insulator Inside Yet Conducts Effortlessly Along Its Skin",
    "subtitle": "Understanding strong spin–orbit band inversion, time-reversal topological protection, and why non-magnetic defects cannot backscatter edge electrons",
    "category": "Science",
    "level": "Advanced · Very Long",
    "emoji": "💎",
    "tags": [
      "Science",
      "Condensed Matter",
      "Quantum Physics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-sci-topological-insulator-edge-states.json"
  },
  {
    "slug": "cs-med-co-poisoning-normal-spo2",
    "studio": "case-study",
    "title": "Why the Fingertip Oxygen Monitor Read 99% During Severe Carbon Monoxide Poisoning",
    "subtitle": "Optical absorption physics of carboxyhemoglobin ($\text{COHb}$) vs. oxyhemoglobin—and why 100% high-flow $\text{O}_2$ slashes CO half-life from 5 hours to 75 minutes",
    "category": "Medicine",
    "level": "Beginner · Very Long",
    "emoji": "🚨",
    "tags": [
      "Medicine",
      "Emergency Medicine",
      "Toxicology",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-med-co-poisoning-normal-spo2.json"
  },
  {
    "slug": "cs-ai-flashattention-sram-tiling",
    "studio": "case-study",
    "title": "Why Exact Attention Ran 4× Faster by Never Writing the Attention Matrix to HBM",
    "subtitle": "Tracing GPU memory-hierarchy bottlenecks (SRAM vs. HBM) and how FlashAttention online softmax tiling eliminated $O(N^2)$ memory traffic",
    "category": "AI",
    "level": "Advanced · Extremely Long",
    "emoji": "⚡",
    "tags": [
      "AI",
      "GPU Kernels",
      "FlashAttention",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-ai-flashattention-sram-tiling.json"
  },
  {
    "slug": "cs-cyber-bgp-route-leak-global-outage",
    "studio": "case-study",
    "title": "How One Misconfigured Regional ISP Black-Holed Half of Europe’s Traffic",
    "subtitle": "Tracing Border Gateway Protocol (BGP) valley-free route leaks, more-specific `/24` prefix attraction, and RPKI ROA + ASPA cryptographically verified routing",
    "category": "Cybersecurity",
    "level": "Advanced · Extremely Long",
    "emoji": "🌐",
    "tags": [
      "Cybersecurity",
      "BGP",
      "Internet Infra",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-cyber-bgp-route-leak-global-outage.json"
  },
  {
    "slug": "cs-eng-pid-integrator-windup-saturation",
    "studio": "case-study",
    "title": "Why a Tuned PID Controller Overshot by 40 °C After Starting From Cold",
    "subtitle": "Diagnosing actuator saturation and integral windup in thermal & robotic loops—and fixing it cleanly with back-calculation anti-windup clamping",
    "category": "Engineering",
    "level": "Intermediate · Very Long",
    "emoji": "🎛️",
    "tags": [
      "Engineering",
      "Control Theory",
      "PID",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-eng-pid-integrator-windup-saturation.json"
  },
  {
    "slug": "cs-math-spectral-pagerank-dangling-nodes",
    "studio": "case-study",
    "title": "How One Teleportation Constant Made the Entire World Wide Web Converge",
    "subtitle": "Why naive web-graph power iteration leaked 100% of authority into spider traps and dead ends—and how Perron–Frobenius damping ($d = 0.85$) guaranteed a unique eigenvector",
    "category": "Math",
    "level": "Intermediate · Very Long",
    "emoji": "🕸️",
    "tags": [
      "Math",
      "Linear Algebra",
      "Graph Theory",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-math-spectral-pagerank-dangling-nodes.json"
  },
  {
    "slug": "cs-sci-gravitational-waves-ligo-interferometer",
    "studio": "case-study",
    "title": "Measuring a Length Change 1/10,000th the Width of a Proton Across Four Kilometers",
    "subtitle": "How LIGO overcame seismic rumble, mirror thermal Brownian motion, and quantum shot-noise limits using Fabry–Pérot cavities and squeezed vacuum light",
    "category": "Science",
    "level": "Advanced · Extremely Long",
    "emoji": "🌌",
    "tags": [
      "Science",
      "Astrophysics",
      "Quantum Optics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-sci-gravitational-waves-ligo-interferometer.json"
  },
  {
    "slug": "cs-med-diabetic-ketoacidosis-euglycemic-sglt2",
    "studio": "case-study",
    "title": "Severe Diabetic Ketoacidosis With a \"Reassuring\" Blood Sugar of 168 mg/dL",
    "subtitle": "Recognizing SGLT2-inhibitor Euglycemic DKA (euDKA)—why renal glucosuria masks hyperglycemia while severe high-anion-gap acidosis accelerates",
    "category": "Medicine",
    "level": "Advanced · Extremely Long",
    "emoji": "🧪",
    "tags": [
      "Medicine",
      "Endocrinology",
      "Emergency",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-med-diabetic-ketoacidosis-euglycemic-sglt2.json"
  },
  {
    "slug": "cs-psych-inattentional-blindness-gorilla",
    "studio": "case-study",
    "title": "Why 83% of Expert Radiologists Missed a Gorilla Hidden Inside a Lung CT Scan",
    "subtitle": "Connecting Simons & Chabris’s inattentional blindness to satisfaction-of-search errors in aviation, driving, and diagnostic radiology",
    "category": "Psychology",
    "level": "Beginner · Very Long",
    "emoji": "🦍",
    "tags": [
      "Psychology",
      "Attention",
      "Human Factors",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-psych-inattentional-blindness-gorilla.json"
  },
  {
    "slug": "cs-hist-printing-reformation-pamphlet-virality",
    "studio": "case-study",
    "title": "How Cheap Six-Page Pamphlets Outran Imperial Censorship Across 16th-Century Germany",
    "subtitle": "Mapping decentralized print-shop networks, vernacular German *Flugschriften*, woodcut memes, and why Wittenberg’s 1517 theses went viral in 14 days",
    "category": "History",
    "level": "Intermediate · Extremely Long",
    "emoji": "🖨️",
    "tags": [
      "History",
      "Media History",
      "Early Modern",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-hist-printing-reformation-pamphlet-virality.json"
  },
  {
    "slug": "cs-biz-network-effects-local-vs-global",
    "studio": "case-study",
    "title": "Why a Ride-Hailing Leader With 10M Users Lost a New City in Six Months",
    "subtitle": "Distinguishing hyper-local geographic network effects (Uber, DoorDash) from global network effects (Airbnb, Visa) during multi-city expansion",
    "category": "Business",
    "level": "Intermediate · Very Long",
    "emoji": "🗺️",
    "tags": [
      "Business",
      "Network Effects",
      "Marketplaces",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-biz-network-effects-local-vs-global.json"
  },
  {
    "slug": "cs-music-missing-fundamental-psychoacoustics",
    "studio": "case-study",
    "title": "How Tiny Smartphone Speakers Trick Your Brain Into Hearing 60 Hz Bass They Cannot Produce",
    "subtitle": "Exploiting the \"Missing Fundamental\" psychoacoustic phenomenon—generating upper harmonic overtones (120, 180, 240 Hz) so the auditory cortex reconstructs deep bass",
    "category": "Music",
    "level": "Beginner · Very Long",
    "emoji": "📱",
    "tags": [
      "Music",
      "Psychoacoustics",
      "Audio Engineering",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-music-missing-fundamental-psychoacoustics.json"
  },
  {
    "slug": "cs-lang-evidentiality-quechua-source",
    "studio": "case-study",
    "title": "A Language Where You Cannot Say \"It Rained\" Without Proving How You Know",
    "subtitle": "Exploring grammatical evidentiality suffixes in Quechua (`-mi` witnessed, `-si` hearsay, `-cha` inferred) and how obligatory source-marking shapes discourse",
    "category": "Languages",
    "level": "Intermediate · Very Long",
    "emoji": "🏔️",
    "tags": [
      "Languages",
      "Quechua",
      "Typology",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-lang-evidentiality-quechua-source.json"
  },
  {
    "slug": "cs-clim-geothermal-superhot-rock-drilling",
    "studio": "case-study",
    "title": "Drilling Into 400 °C Supercritical Rock for 10× Geothermal Power Per Well",
    "subtitle": "Overcoming electronic downhole-tool meltdowns, supercritical steam thermodynamics, and millimeter-wave / PDC bit wear in deep superhot-rock geothermal",
    "category": "Climate & Energy",
    "level": "Advanced · Extremely Long",
    "emoji": "🌋",
    "tags": [
      "Climate & Energy",
      "Geothermal",
      "Thermodynamics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-clim-geothermal-superhot-rock-drilling.json"
  },
  {
    "slug": "cs-space-rocket-pogo-oscillation-accumulators",
    "studio": "case-study",
    "title": "Stopping the Violent 18 Hz \"Pogo\" Bounce That Nearly Shook Apollo 13 Apart",
    "subtitle": "Tracing closed-loop structural-propulsion feedback coupling between liquid-oxygen feedlines and rocket hull bending—and taming it with helium pogo accumulators",
    "category": "Space & Robotics",
    "level": "Advanced · Extremely Long",
    "emoji": "🚀",
    "tags": [
      "Space & Robotics",
      "Launch Vehicles",
      "Dynamics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-space-rocket-pogo-oscillation-accumulators.json"
  },
  {
    "slug": "cs-law-regulatory-capture-revolving-door",
    "studio": "case-study",
    "title": "When Technical Complexity Quietly Handed Safety Oversight Back to the Industry Being Regulated",
    "subtitle": "Analyzing George Stigler’s Regulatory Capture, cognitive/cultural capture in aviation & finance delegation, and independent technical capacity safeguards",
    "category": "Law & Policy",
    "level": "Intermediate · Extremely Long",
    "emoji": "🏛️",
    "tags": [
      "Law & Policy",
      "Governance",
      "Public Policy",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-law-regulatory-capture-revolving-door.json"
  },
  {
    "slug": "cs-econ-dutch-disease-resource-boom",
    "studio": "case-study",
    "title": "How Discovering Giant Natural Gas Reserves Shrank a Country’s Manufacturing Exports",
    "subtitle": "Tracing the 1960s Groningen \"Dutch Disease\" real-exchange-rate appreciation mechanism—and how Norway’s sovereign wealth fund immunized its non-oil economy",
    "category": "Economics & FinTech",
    "level": "Intermediate · Very Long",
    "emoji": "🛢️",
    "tags": [
      "Economics & FinTech",
      "Macroeconomics",
      "Trade",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-econ-dutch-disease-resource-boom.json"
  },
  {
    "slug": "cs-ai-direct-preference-dpo-length-hack",
    "studio": "case-study",
    "title": "When Offline DPO Alignment Taught a Chatbot to Babble Forever",
    "subtitle": "Why log-probability sums in vanilla Direct Preference Optimization rewarded longer responses—and how SimPO / length-normalized margins restored conciseness",
    "category": "AI",
    "level": "Intermediate · Very Long",
    "emoji": "📏",
    "tags": [
      "AI",
      "Alignment",
      "DPO",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-ai-direct-preference-dpo-length-hack.json"
  },
  {
    "slug": "cs-cyber-spectre-speculative-cache-leak",
    "studio": "case-study",
    "title": "Reading Forbidden Kernel Secrets Left Behind by a CPU’s Wrong Guess",
    "subtitle": "Dissecting Spectre v1 bounds-check bypass via out-of-order speculative execution, Flush+Reload L1 cache timing, and LFENCE / site-isolation defenses",
    "category": "Cybersecurity",
    "level": "Advanced · Extremely Long",
    "emoji": "👻",
    "tags": [
      "Cybersecurity",
      "CPU Microarchitecture",
      "Spectre",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-cyber-spectre-speculative-cache-leak.json"
  },
  {
    "slug": "cs-eng-acoustic-thermoacoustic-rocket-instability",
    "studio": "case-study",
    "title": "How 2,000 Hz Sound Waves Shook the Saturn V’s F-1 Rocket Engine to Pieces",
    "subtitle": "Tracing Rayleigh Criterion thermoacoustic combustion instability inside giant liquid-rocket injectors—and how baffle plates & acoustic cavities tamed it",
    "category": "Engineering",
    "level": "Advanced · Extremely Long",
    "emoji": "🔥",
    "tags": [
      "Engineering",
      "Rocketry",
      "Combustion",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-eng-acoustic-thermoacoustic-rocket-instability.json"
  },
  {
    "slug": "cs-math-arrow-impossibility-voting-paradox",
    "studio": "case-study",
    "title": "Why No Ranked Voting System Can Satisfy Four Obvious Fairness Rules at Once",
    "subtitle": "Tracing Condorcet cycles, spoiler violations of Independence of Irrelevant Alternatives (IIA), and Arrow’s Impossibility Theorem across plurality, IRV, and Borda count",
    "category": "Math",
    "level": "Intermediate · Extremely Long",
    "emoji": "🗳️",
    "tags": [
      "Math",
      "Social Choice",
      "Game Theory",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-math-arrow-impossibility-voting-paradox.json"
  },
  {
    "slug": "cs-sci-phage-biofilm-cocktails-evolution",
    "studio": "case-study",
    "title": "Using Evolutionary Trade-Offs to Trap Multidrug-Resistant Bacteria With Phages",
    "subtitle": "How targeting bacterial efflux pumps with engineered bacteriophage cocktails forces *Pseudomonas* to surrender antibiotic resistance in order to survive",
    "category": "Science",
    "level": "Intermediate · Very Long",
    "emoji": "🦠",
    "tags": [
      "Science",
      "Microbiology",
      "Evolutionary Medicine",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-sci-phage-biofilm-cocktails-evolution.json"
  },
  {
    "slug": "cs-med-compartment-syndrome-pulseless-late",
    "studio": "case-study",
    "title": "Why Waiting for a Lost Foot Pulse Meant Waiting Too Late in Compartment Syndrome",
    "subtitle": "Understanding myofascial pressure physics ($\\Delta P = \\text{DBP} - P_{\\text{comp}} < 30\\text{ mmHg}$) after tibial fracture—why pain out of proportion precedes pulselessness by hours",
    "category": "Medicine",
    "level": "Intermediate · Very Long",
    "emoji": "🦴",
    "tags": [
      "Medicine",
      "Orthopedics",
      "Trauma",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-med-compartment-syndrome-pulseless-late.json"
  },
  {
    "slug": "cs-psych-cognitive-dissonance-effort-justification",
    "studio": "case-study",
    "title": "Why Paying $1 Instead of $20 Made Participants Believe a Boring Task Was Fun",
    "subtitle": "Re-examining Festinger & Carlsmith’s classic cognitive dissonance paradigm, effort justification in hazing/initiations, and self-perception theory",
    "category": "Psychology",
    "level": "Intermediate · Very Long",
    "emoji": "🧩",
    "tags": [
      "Psychology",
      "Social Psychology",
      "Motivation",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-psych-cognitive-dissonance-effort-justification.json"
  },
  {
    "slug": "cs-hist-canal-mania-1790-rail-bubble",
    "studio": "case-study",
    "title": "When Railway Mania Wiped Out Investors Yet Built Britain’s Industrial Backbone",
    "subtitle": "Comparing destructive pure-speculation bubbles against productive \"infrastructure overbuild\" booms during Britain’s 1845–1847 Railway Mania",
    "category": "History",
    "level": "Intermediate · Very Long",
    "emoji": "🚂",
    "tags": [
      "History",
      "Economic History",
      "Infrastructure",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-hist-canal-mania-1790-rail-bubble.json"
  },
  {
    "slug": "cs-biz-price-elasticity-tiered-bundling",
    "studio": "case-study",
    "title": "How Unbundling Cut Revenue by 24%—and Mixed Bundling Unlocked +31% Profit",
    "subtitle": "Applying Stigler’s negatively correlated willingness-to-pay bundling theorem across SaaS suites, streaming services, and industrial software",
    "category": "Business",
    "level": "Intermediate · Very Long",
    "emoji": "🏷️",
    "tags": [
      "Business",
      "Pricing Strategy",
      "Microeconomics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-biz-price-elasticity-tiered-bundling.json"
  },
  {
    "slug": "cs-music-overtone-series-brass-acoustics",
    "studio": "case-study",
    "title": "Why a Bugle Plays Only Six Notes—and Why the 7th Harmonic Sounds \"Out of Tune\"",
    "subtitle": "Connecting cylindrical/conical brass tube standing waves, flaring bell impedance coupling, and the 31-cent flat 7th harmonic ($7:4$) in horn acoustics",
    "category": "Music",
    "level": "Intermediate · Very Long",
    "emoji": "🎺",
    "tags": [
      "Music",
      "Acoustics",
      "Brass",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-music-overtone-series-brass-acoustics.json"
  },
  {
    "slug": "cs-lang-russian-aspect-perfective-pairs",
    "studio": "case-study",
    "title": "Why Almost Every Russian Verb Comes in Twins: Mastering Imperfective vs. Perfective Aspect",
    "subtitle": "Decoding Slavic verb pairs (*читать/прочитать*, *писать/написать*) across process vs. completed result, negative imperatives, and future-tense conjugation",
    "category": "Languages",
    "level": "Intermediate · Extremely Long",
    "emoji": "📖",
    "tags": [
      "Languages",
      "Russian",
      "Slavic Grammar",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-lang-russian-aspect-perfective-pairs.json"
  },
  {
    "slug": "cs-clim-grid-dynamic-line-rating-wind",
    "studio": "case-study",
    "title": "Unlocking 30% More Wind Transmission Overnight Without Stringing a Single New Wire",
    "subtitle": "Replacing conservative 1970s Static Line Ratings (SLR) with real-time Dynamic Line Rating (DLR) sag & convective wind-cooling sensors",
    "category": "Climate & Energy",
    "level": "Intermediate · Very Long",
    "emoji": "🌬️",
    "tags": [
      "Climate & Energy",
      "Transmission",
      "Grid Tech",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-clim-grid-dynamic-line-rating-wind.json"
  },
  {
    "slug": "cs-space-reentry-radio-blackout-plasma",
    "studio": "case-study",
    "title": "Why Spacecraft Lose Radio Contact for Six Minutes During Atmospheric Reentry",
    "subtitle": "Calculating shock-heated bow plasma frequency ($f_p \\approx 9\\sqrt{n_e}$)—and how high-frequency Ka-band + aft-wake relay satellites pierce the blackout",
    "category": "Space & Robotics",
    "level": "Intermediate · Very Long",
    "emoji": "☄️",
    "tags": [
      "Space & Robotics",
      "Hypersonics",
      "Plasma Physics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-space-reentry-radio-blackout-plasma.json"
  },
  {
    "slug": "cs-law-open-weights-export-controls-enforce",
    "studio": "case-study",
    "title": "Why Controlling AI Chips Works Differently Than Trying to Control Open-Weight Files",
    "subtitle": "Comparing physical supply-chain choke points (EUV lithography, HBM, cloud compute) against the non-rivalrous copyability of open-weight neural checkpoints",
    "category": "Law & Policy",
    "level": "Advanced · Very Long",
    "emoji": "🌐",
    "tags": [
      "Law & Policy",
      "AI Governance",
      "Export Controls",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-law-open-weights-export-controls-enforce.json"
  },
  {
    "slug": "cs-econ-adverse-selection-lemons-market",
    "studio": "case-study",
    "title": "How Information Asymmetry Can Collapse an Entire Insurance or Used-Car Market to Zero",
    "subtitle": "Working through George Akerlof’s \"Market for Lemons\" unraveling loop—and how warranties, inspections, and risk pools prevent adverse-selection death spirals",
    "category": "Economics & FinTech",
    "level": "Intermediate · Extremely Long",
    "emoji": "🍋",
    "tags": [
      "Economics & FinTech",
      "Information Economics",
      "Insurance",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-econ-adverse-selection-lemons-market.json"
  },
  {
    "slug": "cs-ai-grokking-delayed-generalization",
    "studio": "case-study",
    "title": "Memorizing at Step 1,000, Understanding at Step 100,000: The Grokking Phase Transition",
    "subtitle": "How weight decay slowly eroded a memorized lookup table inside a modular-arithmetic Transformer until an exact Fourier trigonometric circuit emerged",
    "category": "AI",
    "level": "Advanced · Extremely Long",
    "emoji": "💡",
    "tags": [
      "AI",
      "Interpretability",
      "Grokking",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-ai-grokking-delayed-generalization.json"
  },
  {
    "slug": "cs-cyber-sql-second-order-injection",
    "studio": "case-study",
    "title": "The Harmless Username That Detonated Six Days Later Inside an Admin Report",
    "subtitle": "Tracking Second-Order SQL Injection where signup parameterized safely—yet a weekly batch billing query blindly concatenated stored database strings",
    "category": "Cybersecurity",
    "level": "Intermediate · Very Long",
    "emoji": "💉",
    "tags": [
      "Cybersecurity",
      "SQL Injection",
      "AppSec",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-cyber-sql-second-order-injection.json"
  },
  {
    "slug": "cs-eng-harmonic-distortion-vfd-transformers",
    "studio": "case-study",
    "title": "Why a Half-Loaded Factory Transformer Overheated and Tripped Every Afternoon",
    "subtitle": "Diagnosing 5th/7th/triplen current harmonics from nonlinear VFD rectifiers causing neutral-conductor overload and eddy-current K-factor core heating",
    "category": "Engineering",
    "level": "Intermediate · Very Long",
    "emoji": "⚡",
    "tags": [
      "Engineering",
      "Power Quality",
      "Electrical",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-eng-harmonic-distortion-vfd-transformers.json"
  },
  {
    "slug": "cs-math-shannon-channel-capacity-ldpc",
    "studio": "case-study",
    "title": "Transmitting Error-Free Data Through a Signal Buried Below Background Noise",
    "subtitle": "How Claude Shannon’s channel capacity theorem $C = B\\log_2(1 + S/N)$ and modern LDPC / Polar codes operate within 0.1 dB of the physical limit of the universe",
    "category": "Math",
    "level": "Advanced · Extremely Long",
    "emoji": "📡",
    "tags": [
      "Math",
      "Information Theory",
      "Communications",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-math-shannon-channel-capacity-ldpc.json"
  },
  {
    "slug": "cs-sci-enzyme-directed-evolution-fitness",
    "studio": "case-study",
    "title": "Breeding Plastic-Eating Enzymes in Weeks via Directed Evolution",
    "subtitle": "Why rational active-site engineering stalled on crystalline PET plastic—and how Frances Arnold’s iterative mutation + thermostability screening unlocked industrial depolymerization",
    "category": "Science",
    "level": "Intermediate · Very Long",
    "emoji": "🧪",
    "tags": [
      "Science",
      "Biochemistry",
      "Protein Engineering",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-sci-enzyme-directed-evolution-fitness.json"
  },
  {
    "slug": "cs-med-antimicrobial-pkpd-time-above-mic",
    "studio": "case-study",
    "title": "Same Antibiotic, Same Daily Dose—Why Extended 4-Hour Infusions Saved Septic ICU Patients",
    "subtitle": "Contrasting time-dependent beta-lactam killing ($fT_{>\\text{MIC}}$) against peak-dependent aminoglycosides ($C_{\\max}/\\text{MIC}$) and AUC-driven vancomycin in augmented renal clearance",
    "category": "Medicine",
    "level": "Advanced · Extremely Long",
    "emoji": "💉",
    "tags": [
      "Medicine",
      "Pharmacology",
      "Sepsis",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-med-antimicrobial-pkpd-time-above-mic.json"
  },
  {
    "slug": "cs-psych-working-memory-chunking-4-slots",
    "studio": "case-study",
    "title": "Why Chess Grandmasters Memorize Real Boards in 5 Seconds—Yet Fail on Random Pieces",
    "subtitle": "Exploring Nelson Cowan’s 4-chunk working-memory limit, Chase & Simon’s expert pattern chunking, and how long-term schemas bypass cognitive bottlenecks",
    "category": "Psychology",
    "level": "Intermediate · Extremely Long",
    "emoji": "♟️",
    "tags": [
      "Psychology",
      "Working Memory",
      "Expertise",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-psych-working-memory-chunking-4-slots.json"
  },
  {
    "slug": "cs-hist-meiji-restoration-state-industrialization",
    "studio": "case-study",
    "title": "How Meiji Japan Industrialized From Feudal Domains to Modern Rail & Steel in 35 Years",
    "subtitle": "Analyzing the 1871 Iwakura Mission, universal elementary schooling, samurai stipend bond conversion, and model-factory privatization",
    "category": "History",
    "level": "Advanced · Extremely Long",
    "emoji": "🏯",
    "tags": [
      "History",
      "Japan",
      "Development Economics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-hist-meiji-restoration-state-industrialization.json"
  },
  {
    "slug": "cs-biz-working-capital-cash-conversion-cycle",
    "studio": "case-study",
    "title": "Growing 140% Profitably—and Still Running Out of Cash on Payroll Friday",
    "subtitle": "Decoding the Cash Conversion Cycle ($\\text{CCC} = \\text{DIO} + \\text{DSO} - \\text{DPO}$) and why fast-growing physical-goods companies die of positive-working-capital starvation",
    "category": "Business",
    "level": "Intermediate · Extremely Long",
    "emoji": "💵",
    "tags": [
      "Business",
      "Corporate Finance",
      "Working Capital",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-biz-working-capital-cash-conversion-cycle.json"
  },
  {
    "slug": "cs-music-dynamic-range-compression-pumping",
    "studio": "case-study",
    "title": "When a Heavy Mix-Bus Compressor Made the Vocals Duck Every Time the Kick Hit",
    "subtitle": "Tracing sub-bass detector overload in full-band VCA bus compressors—and how internal sidechain high-pass filtering + attack/release timing restored transparent glue",
    "category": "Music",
    "level": "Intermediate · Extremely Long",
    "emoji": "🎚️",
    "tags": [
      "Music",
      "Mixing",
      "Compression",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-music-dynamic-range-compression-pumping.json"
  },
  {
    "slug": "cs-lang-creole-genesis-grammaticalization",
    "studio": "case-study",
    "title": "How Children Turn Contact Pidgins Into Full-Featured Creole Languages in One Generation",
    "subtitle": "Tracing grammaticalization, TMA preverbal markers (*ap*, *te*, *pral* in Haitian Creole), and Nicaraguan Sign Language’s real-time birth of syntax",
    "category": "Languages",
    "level": "Intermediate · Very Long",
    "emoji": "🌴",
    "tags": [
      "Languages",
      "Creolistics",
      "Psycholinguistics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-lang-creole-genesis-grammaticalization.json"
  },
  {
    "slug": "cs-clim-green-ammonia-haber-bosch-flex",
    "studio": "case-study",
    "title": "Running a 100-Year-Old Fertilizer Reactor on Intermittent Wind and Solar",
    "subtitle": "Why conventional steady-state Haber–Bosch ammonia synthesis breaks under fluctuating renewable hydrogen—and how buffer $\\text{H}_2$ storage + flexible catalysts solve it",
    "category": "Climate & Energy",
    "level": "Advanced · Extremely Long",
    "emoji": "🌾",
    "tags": [
      "Climate & Energy",
      "Green Hydrogen",
      "Chemical Eng",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-clim-green-ammonia-haber-bosch-flex.json"
  },
  {
    "slug": "cs-space-lidar-vs-camera-fog-rain",
    "studio": "case-study",
    "title": "Why 905 nm LiDAR Saw a Solid Wall of Ghost Points Inside Heavy Fog",
    "subtitle": "Comparing Mie aerosol backscatter at 905 nm / 1,550 nm optical wavelengths against 77 GHz millimeter-wave 4D imaging radar in adverse weather autonomy",
    "category": "Space & Robotics",
    "level": "Intermediate · Very Long",
    "emoji": "🌧️",
    "tags": [
      "Space & Robotics",
      "Autonomous Vehicles",
      "Sensors",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-space-lidar-vs-camera-fog-rain.json"
  },
  {
    "slug": "cs-law-patent-evergreening-biosimilars",
    "studio": "case-study",
    "title": "How a 20-Year Drug Patent Lasted 38 Years Through a \"Patent Thicket\"",
    "subtitle": "Tracing secondary formulation, dosing, and autoinjector patents around blockbuster biologics—and how Europe’s swift biosimilar launch slashed prices 80% five years earlier than the US",
    "category": "Law & Policy",
    "level": "Intermediate · Extremely Long",
    "emoji": "💊",
    "tags": [
      "Law & Policy",
      "Patent Law",
      "Healthcare Economics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-law-patent-evergreening-biosimilars.json"
  },
  {
    "slug": "cs-econ-bank-maturity-transformation-basel-lcr",
    "studio": "case-study",
    "title": "Inside the Basel III Liquidity Coverage Ratio: Why \"Solvent\" Banks Still Fail in 48 Hours",
    "subtitle": "Separating accounting solvency from cash liquidity using HQLA tiers, 30-day stressed run-off rates, and why mobile-app uninsured deposits ran 10× faster in 2023",
    "category": "Economics & FinTech",
    "level": "Advanced · Extremely Long",
    "emoji": "🏛️",
    "tags": [
      "Economics & FinTech",
      "Banking Regulation",
      "Basel III",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-econ-bank-maturity-transformation-basel-lcr.json"
  },
  {
    "slug": "cs-ai-data-poisoning-backdoor-trigger",
    "studio": "case-study",
    "title": "How 250 Poisoned Web Pages Planted a Sleeper Trigger in a 10-Billion-Token Corpus",
    "subtitle": "Why backdoor vulnerability scales with absolute poisoned document count—not percentage of dataset—and how spectral signature audits detect sleeper triggers",
    "category": "AI",
    "level": "Advanced · Very Long",
    "emoji": "☠️",
    "tags": [
      "AI",
      "AI Security",
      "Data Poisoning",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-ai-data-poisoning-backdoor-trigger.json"
  },
  {
    "slug": "cs-cyber-tls-downgrade-padding-oracle",
    "studio": "case-study",
    "title": "Decrypting AES-CBC Cookies Byte by Byte From a One-Word Error Message",
    "subtitle": "How distinguishing \"Invalid Padding\" (HTTP 500) from \"Invalid MAC\" (HTTP 403) gave attackers a live decryption oracle without ever touching the AES key",
    "category": "Cybersecurity",
    "level": "Advanced · Extremely Long",
    "emoji": "🔓",
    "tags": [
      "Cybersecurity",
      "Cryptography",
      "AEAD",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-cyber-tls-downgrade-padding-oracle.json"
  },
  {
    "slug": "cs-eng-galvanized-hydrogen-bolt-fracture",
    "studio": "case-study",
    "title": "Why High-Strength Bridge Anchor Bolts Snapped Silently Days After Tightening",
    "subtitle": "Tracing delayed hydrogen-assisted cracking in electroplated Grade 10.9 steel rods—and why mechanical galvanizing + 200 °C post-bake prevent brittle failure",
    "category": "Engineering",
    "level": "Intermediate · Very Long",
    "emoji": "🔩",
    "tags": [
      "Engineering",
      "Metallurgy",
      "Structural",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-eng-galvanized-hydrogen-bolt-fracture.json"
  },
  {
    "slug": "cs-math-braess-paradox-traffic-networks",
    "studio": "case-study",
    "title": "How Opening a Brand-New Express Highway Made Everyone’s Commute 15 Minutes Slower",
    "subtitle": "Proving Braess’s Paradox in selfish-routing Wardrop equilibria—and why closing roads in Seoul and New York actually sped up city traffic",
    "category": "Math",
    "level": "Beginner · Very Long",
    "emoji": "🚗",
    "tags": [
      "Math",
      "Game Theory",
      "Networks",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-math-braess-paradox-traffic-networks.json"
  },
  {
    "slug": "cs-sci-exoplanet-biosignature-false-positives",
    "studio": "case-study",
    "title": "Why Finding Oxygen on an Exoplanet Might Not Prove Alien Life Exists",
    "subtitle": "Interpreting JWST transmission spectra, abiotic UV water-photolysis $\\text{O}_2$ buildup around M-dwarf stars, and thermodynamic disequilibrium pairs ($\\text{CH}_4 + \\text{O}_2$)",
    "category": "Science",
    "level": "Advanced · Extremely Long",
    "emoji": "🪐",
    "tags": [
      "Science",
      "Astrobiology",
      "JWST",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-sci-exoplanet-biosignature-false-positives.json"
  },
  {
    "slug": "cs-med-aortic-dissection-d-dimer-asymmetry",
    "studio": "case-study",
    "title": "When Treating \"Heart Attack\" Chest Pain With Blood Thinners Proved Catastrophic",
    "subtitle": "Distinguishing acute Stanford Type A Aortic Dissection from STEMI—tracing intimal flap extension into the right coronary ostium, pulse deficits, and impulse-control ($dP/dt$) beta-blockade",
    "category": "Medicine",
    "level": "Advanced · Extremely Long",
    "emoji": "❤️",
    "tags": [
      "Medicine",
      "Cardiology",
      "Emergency",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-med-aortic-dissection-d-dimer-asymmetry.json"
  },
  {
    "slug": "cs-psych-availability-cascade-risk-perception",
    "studio": "case-study",
    "title": "When Vivid News Coverage Made Travelers Switch From Planes to Far Deadlier Highways",
    "subtitle": "Measuring Tversky & Kahneman’s Availability Heuristic and Kuran & Sunstein’s Availability Cascades in public risk perception and policy misallocation",
    "category": "Psychology",
    "level": "Intermediate · Very Long",
    "emoji": "📰",
    "tags": [
      "Psychology",
      "Risk Perception",
      "Heuristics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-psych-availability-cascade-risk-perception.json"
  },
  {
    "slug": "cs-hist-mayans-drought-reservoir-collapse",
    "studio": "case-study",
    "title": "When Multi-Year Droughts Exhausted the Classic Maya Reservoir Cities",
    "subtitle": "Combining Yucatán stalagmite oxygen-isotope paleoclimate records with LiDAR urban hydrology to explain the 9th-century Classic Maya lowland political collapse",
    "category": "History",
    "level": "Intermediate · Very Long",
    "emoji": "🏛️",
    "tags": [
      "History",
      "Archaeology",
      "Paleoclimate",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-hist-mayans-drought-reservoir-collapse.json"
  },
  {
    "slug": "cs-biz-attribution-last-click-incrementality",
    "studio": "case-study",
    "title": "When Turning Off a \"500% ROAS\" Brand-Search Ad Campaign Didn’t Lose a Single Sale",
    "subtitle": "Exposing last-click attribution illusions via geo-holdout incrementality experiments—showing why branded search ads mostly tax organic customers already walking in the door",
    "category": "Business",
    "level": "Intermediate · Very Long",
    "emoji": "📣",
    "tags": [
      "Business",
      "Marketing Science",
      "Causal Inference",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-biz-attribution-last-click-incrementality.json"
  },
  {
    "slug": "cs-music-counterpoint-voice-independence-bach",
    "studio": "case-study",
    "title": "Why Bach Avoided Parallel Fifths: The Perceptual Physics of Independent Polyphonic Voices",
    "subtitle": "Linking David Huron’s auditory-scene-analysis research to 16th–18th century counterpoint rules (contrary motion, pitch fusion, and asynchronous onsets)",
    "category": "Music",
    "level": "Advanced · Extremely Long",
    "emoji": "🎼",
    "tags": [
      "Music",
      "Music Theory",
      "Psychoacoustics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-music-counterpoint-voice-independence-bach.json"
  },
  {
    "slug": "cs-lang-japanese-kanji-semantic-phonetic",
    "studio": "case-study",
    "title": "Why 80% of Chinese & Japanese Characters Are Not Pictures—They Are Sound + Meaning Equations",
    "subtitle": "Unlocking phono-semantic compounds (*keisei moji* / *xíngshēngzì*): how one phonetic element like `青` (*sei*) predicts the reading of `清`, `晴`, `精`, `静`, and `請`",
    "category": "Languages",
    "level": "Beginner · Extremely Long",
    "emoji": "🈯",
    "tags": [
      "Languages",
      "Kanji",
      "Chinese Characters",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-lang-japanese-kanji-semantic-phonetic.json"
  },
  {
    "slug": "cs-clim-wetland-blue-carbon-methane-offset",
    "studio": "case-study",
    "title": "When Restoring a Freshwater Marsh Accidentally Increased Short-Term Warming",
    "subtitle": "Comparing coastal saltwater mangroves (sulfate-inhibited methane!) against freshwater peatlands where anaerobic $\\text{CH}_4$ offsets carbon burial for decades",
    "category": "Climate & Energy",
    "level": "Intermediate · Very Long",
    "emoji": "🌿",
    "tags": [
      "Climate & Energy",
      "Blue Carbon",
      "Ecology",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-clim-wetland-blue-carbon-methane-offset.json"
  },
  {
    "slug": "cs-space-robot-kinematic-singularity-gimbal",
    "studio": "case-study",
    "title": "When a Straight-Line Motion Command Spun a 6-DOF Robot Wrist at 400°/sec",
    "subtitle": "Diagnosing Jacobian rank deficiency ($\\det(J) \\to 0$) near wrist singularities—and taming explosive joint velocities with Damped Least Squares (Levenberg–Marquardt) inverse kinematics",
    "category": "Space & Robotics",
    "level": "Advanced · Extremely Long",
    "emoji": "🦾",
    "tags": [
      "Space & Robotics",
      "Kinematics",
      "Robotics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-space-robot-kinematic-singularity-gimbal.json"
  },
  {
    "slug": "cs-law-environmental-nepa-permitting-paradox",
    "studio": "case-study",
    "title": "When a 1970 Environmental Law Delayed Clean Transmission Lines for 14 Years",
    "subtitle": "Analyzing procedural EIS litigation bloat under NEPA—why clean solar, geothermal, and transit projects face heavier permitting friction than legacy fossil incumbents",
    "category": "Law & Policy",
    "level": "Intermediate · Very Long",
    "emoji": "⚡",
    "tags": [
      "Law & Policy",
      "Energy Law",
      "Permitting",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-law-environmental-nepa-permitting-paradox.json"
  },
  {
    "slug": "cs-econ-vickrey-second-price-truthful-auction",
    "studio": "case-study",
    "title": "Why Paying the *Second*-Highest Bid Makes Everyone Bid Honestly (Vickrey & VCG Auctions)",
    "subtitle": "Proving dominant-strategy truthfulness in second-price auctions—and why digital ad exchanges eventually shifted back to first-price header bidding",
    "category": "Economics & FinTech",
    "level": "Intermediate · Very Long",
    "emoji": "🔨",
    "tags": [
      "Economics & FinTech",
      "Mechanism Design",
      "Auctions",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-econ-vickrey-second-price-truthful-auction.json"
  },
  {
    "slug": "cs-ai-hybrid-bm25-vector-retrieval",
    "studio": "case-study",
    "title": "Why Pure Vector Search Failed on Part Number `XJ-4092B`",
    "subtitle": "Combining dense semantic embeddings with sparse lexical BM25 via Reciprocal Rank Fusion (RRF) for exact SKU, error-code, and acronym queries",
    "category": "AI",
    "level": "Beginner · Very Long",
    "emoji": "🔎",
    "tags": [
      "AI",
      "Search",
      "BM25",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-ai-hybrid-bm25-vector-retrieval.json"
  },
  {
    "slug": "cs-cyber-dns-rebinding-local-iot",
    "studio": "case-study",
    "title": "How a Public Website Controlled a Smart Thermostat Behind Your Home Firewall",
    "subtitle": "Tracing DNS Rebinding TTL=0 flips that bypass browser Same-Origin Policy to hit unauthenticated `192.168.1.x` local IoT HTTP APIs",
    "category": "Cybersecurity",
    "level": "Intermediate · Very Long",
    "emoji": "🏠",
    "tags": [
      "Cybersecurity",
      "DNS",
      "IoT Security",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-cyber-dns-rebinding-local-iot.json"
  },
  {
    "slug": "cs-eng-kalman-filter-covariance-divergence",
    "studio": "case-study",
    "title": "When an Overconfident Kalman Filter Stopped Listening to GPS",
    "subtitle": "Diagnosing filter covariance collapse (underestimated process noise $Q$) and Joseph-form numerical asymmetry in autonomous vehicle sensor fusion",
    "category": "Engineering",
    "level": "Advanced · Extremely Long",
    "emoji": "🧭",
    "tags": [
      "Engineering",
      "Sensor Fusion",
      "Kalman Filter",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-eng-kalman-filter-covariance-divergence.json"
  },
  {
    "slug": "cs-math-survival-censoring-kaplan-meier",
    "studio": "case-study",
    "title": "Why Dropping \"Lost-to-Follow-Up\" Patients Corrupted a 5-Year Survival Study",
    "subtitle": "Handling right-censored time-to-event data with Kaplan–Meier product-limit estimators, log-rank tests, and immortal-time bias audits",
    "category": "Math",
    "level": "Intermediate · Very Long",
    "emoji": "⏳",
    "tags": [
      "Math",
      "Survival Analysis",
      "Biostatistics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-math-survival-censoring-kaplan-meier.json"
  },
  {
    "slug": "cs-sci-fungi-antifungal-eukaryote-target",
    "studio": "case-study",
    "title": "Why Developing Safe Antifungal Drugs Is Far Harder Than Antibacterials",
    "subtitle": "Understanding shared eukaryotic biology (*Candida auris* vs. human cells), ergosterol membrane targeting, and why agricultural azole spraying fuels clinical resistance",
    "category": "Science",
    "level": "Intermediate · Very Long",
    "emoji": "🍄",
    "tags": [
      "Science",
      "Mycology",
      "Pharmacology",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-sci-fungi-antifungal-eukaryote-target.json"
  },
  {
    "slug": "cs-med-lead-time-length-time-screening-bias",
    "studio": "case-study",
    "title": "How a Screening Test Doubled 5-Year Survival Without Saving a Single Life",
    "subtitle": "Deconstructing Lead-Time Bias, Length-Time Bias, and Overdiagnosis in cancer screening—and why Disease-Specific Mortality beats 5-Year Survival",
    "category": "Medicine",
    "level": "Intermediate · Very Long",
    "emoji": "📊",
    "tags": [
      "Medicine",
      "Epidemiology",
      "Screening",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-med-lead-time-length-time-screening-bias.json"
  },
  {
    "slug": "cs-psych-overjustification-intrinsic-motivation",
    "studio": "case-study",
    "title": "How Paying Kids Gold Stars to Draw Made Them Stop Drawing Once the Stars Stopped",
    "subtitle": "Tracing Deci & Ryan’s Self-Determination Theory and the Lepper-Greene-Nisbett Overjustification Effect across gamified apps and creative teams",
    "category": "Psychology",
    "level": "Beginner · Very Long",
    "emoji": "🎨",
    "tags": [
      "Psychology",
      "Motivation",
      "Education",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-psych-overjustification-intrinsic-motivation.json"
  },
  {
    "slug": "cs-hist-gold-standard-1931-deflation-trap",
    "studio": "case-study",
    "title": "Why Countries That Left Gold in 1931 Recovered Years Before Those That Stayed",
    "subtitle": "Empirical macro-historical analysis of Barry Eichengreen’s *Golden Fetters*: how defending fixed gold parities exported deflation and bank panics worldwide",
    "category": "History",
    "level": "Advanced · Extremely Long",
    "emoji": "🪙",
    "tags": [
      "History",
      "Great Depression",
      "Macroeconomics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-hist-gold-standard-1931-deflation-trap.json"
  },
  {
    "slug": "cs-biz-principal-agent-commission-misalignment",
    "studio": "case-study",
    "title": "How Upfront Booking Commissions Filled a SaaS Pipeline With Unfit 90-Day Churners",
    "subtitle": "Solving the Principal–Agent problem in enterprise sales compensation—why paying reps purely on Day-1 contract signature destroys Net Dollar Retention",
    "category": "Business",
    "level": "Intermediate · Extremely Long",
    "emoji": "📑",
    "tags": [
      "Business",
      "Incentives",
      "Sales Ops",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-biz-principal-agent-commission-misalignment.json"
  },
  {
    "slug": "cs-music-convolution-reverb-impulse-response",
    "studio": "case-study",
    "title": "Capturing a 900-Year-Old Cathedral Inside a 4-Second Audio File",
    "subtitle": "How logarithmic sine-sweep deconvolution measures Linear Time-Invariant room Impulse Responses—and why partitioned FFT convolution runs with zero latency",
    "category": "Music",
    "level": "Intermediate · Very Long",
    "emoji": "🏛️",
    "tags": [
      "Music",
      "Audio DSP",
      "Reverb",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-music-convolution-reverb-impulse-response.json"
  },
  {
    "slug": "cs-lang-italian-french-subjunctive-triggers",
    "studio": "case-study",
    "title": "Feeling the Romance Subjunctive: Fact-Assertion vs. Subjectivity in French, Spanish & Italian",
    "subtitle": "Why *\"Je pense qu’il vient\"* takes the indicative while *\"Je ne pense pas qu’il vienne\"* flips straight to the subjunctive—and why Italian *penso che* uses it even in the affirmative",
    "category": "Languages",
    "level": "Intermediate · Very Long",
    "emoji": "🇮🇹",
    "tags": [
      "Languages",
      "Romance Languages",
      "Grammar",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-lang-italian-french-subjunctive-triggers.json"
  },
  {
    "slug": "cs-clim-ev-battery-second-life-recycling",
    "studio": "case-study",
    "title": "Should Retired EV Batteries Power the Grid—or Go Straight Into Hydrometallurgical Recycling?",
    "subtitle": "Evaluating pack-disassembly labor, cell-balancing mismatch, and plummeting new LFP prices vs. 95%+ lithium/nickel/cobalt recovery via black-mass hydrometallurgy",
    "category": "Climate & Energy",
    "level": "Intermediate · Very Long",
    "emoji": "♻️",
    "tags": [
      "Climate & Energy",
      "Circular Economy",
      "Batteries",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-clim-ev-battery-second-life-recycling.json"
  },
  {
    "slug": "cs-space-zero-g-propellant-slosh-ullage",
    "studio": "case-study",
    "title": "Why You Can’t Restart a Rocket Engine in Zero-G Without Settling the Fuel First",
    "subtitle": "Understanding microgravity surface-tension bubbles, gas ingestion turbopump explosion hazards, and ullage settling thrusters / capillary Propellant Management Devices",
    "category": "Space & Robotics",
    "level": "Intermediate · Very Long",
    "emoji": "🫧",
    "tags": [
      "Space & Robotics",
      "Microgravity",
      "Propulsion",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-space-zero-g-propellant-slosh-ullage.json"
  },
  {
    "slug": "cs-law-copyright-clean-room-reverse-eng",
    "studio": "case-study",
    "title": "How Compaq Legally Cloned the IBM PC BIOS Without Copying One Line of Code",
    "subtitle": "Understanding the Idea–Expression Dichotomy (*Oracle v. Google*, *Sega v. Accolade*) and two-team Clean-Room reverse engineering in software copyright law",
    "category": "Law & Policy",
    "level": "Intermediate · Very Long",
    "emoji": "💻",
    "tags": [
      "Law & Policy",
      "Software Copyright",
      "Tech History",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-law-copyright-clean-room-reverse-eng.json"
  },
  {
    "slug": "cs-econ-j-curve-currency-devaluation-trade",
    "studio": "case-study",
    "title": "Why Weakening a Currency Made the Trade Deficit *Worse* Before Making It Better",
    "subtitle": "Tracing the Marshall–Lerner elasticity condition ($\\varepsilon_x + \\varepsilon_m > 1$) and the 9-to-18-month contract-lag J-Curve in international balance of payments",
    "category": "Economics & FinTech",
    "level": "Intermediate · Very Long",
    "emoji": "📈",
    "tags": [
      "Economics & FinTech",
      "International Trade",
      "FX",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-econ-j-curve-currency-devaluation-trade.json"
  },
  {
    "slug": "cs-ai-kv-paged-attention-fragmentation",
    "studio": "case-study",
    "title": "Reclaiming 65% Wasted GPU Memory With OS-Style PagedAttention",
    "subtitle": "How contiguous pre-allocated KV-cache buffers starved LLM serving throughput—and how virtual-memory paging tripled concurrent batch sizes",
    "category": "AI",
    "level": "Advanced · Extremely Long",
    "emoji": "🧩",
    "tags": [
      "AI",
      "vLLM",
      "Systems",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-ai-kv-paged-attention-fragmentation.json"
  },
  {
    "slug": "cs-cyber-kerberos-adcs-esc1-templates",
    "studio": "case-study",
    "title": "Escalating From Standard Intern to Domain Admin in 15 Seconds via an Old Certificate Template",
    "subtitle": "Auditing Active Directory Certificate Services (ADCS) ESC1 misconfigurations—where `ENROLLEE_SUPPLIES_SUBJECT` lets any employee mint a Domain Admin smartcard certificate",
    "category": "Cybersecurity",
    "level": "Advanced · Extremely Long",
    "emoji": "📜",
    "tags": [
      "Cybersecurity",
      "Active Directory",
      "PKI",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-cyber-kerberos-adcs-esc1-templates.json"
  },
  {
    "slug": "cs-eng-composite-lightning-strike-mesh",
    "studio": "case-study",
    "title": "Protecting a Carbon-Fiber Airliner From a 200,000-Amp Lightning Bolt",
    "subtitle": "Why replacing conductive aluminum skins with carbon-fiber composites required expanded copper-foil meshes and arc-free fuel-tank fasteners",
    "category": "Engineering",
    "level": "Intermediate · Very Long",
    "emoji": "🌩️",
    "tags": [
      "Engineering",
      "Composites",
      "Aviation",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-eng-composite-lightning-strike-mesh.json"
  },
  {
    "slug": "cs-math-fast-fourier-cooley-tukey-scaling",
    "studio": "case-study",
    "title": "How Splitting One Sum Into Evens and Odds Turned a 3-Day Calculation Into 40 Milliseconds",
    "subtitle": "Tracing Cooley–Tukey divide-and-conquer FFT butterfly symmetry ($O(N^2) \\to O(N\\log N)$) and why prime-length signal buffers silently slowed down a DSP pipeline 50×",
    "category": "Math",
    "level": "Intermediate · Extremely Long",
    "emoji": "🌊",
    "tags": [
      "Math",
      "Algorithms",
      "FFT",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-math-fast-fourier-cooley-tukey-scaling.json"
  },
  {
    "slug": "cs-sci-piezoelectric-ultrasound-cavitation-hifu",
    "studio": "case-study",
    "title": "Destroying Deep Brain Tremor Circuits Without Opening the Skull",
    "subtitle": "How 1,024-element phased-array Focused Ultrasound corrects skull-bone phase aberration to heat a 2-millimeter thalamic target to 56 °C",
    "category": "Science",
    "level": "Intermediate · Very Long",
    "emoji": "🔊",
    "tags": [
      "Science",
      "Medical Physics",
      "Acoustics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-sci-piezoelectric-ultrasound-cavitation-hifu.json"
  },
  {
    "slug": "cs-med-neonatal-bilirubin-kernicterus-nomogram",
    "studio": "case-study",
    "title": "Why a \"Moderate\" Bilirubin Level Was Safe at 72 Hours Yet Dangerous at 18 Hours",
    "subtitle": "Reading hour-specific Bhutani bilirubin nomograms, albumin-binding saturation, and blue-light (460 nm) photoisomerization into water-soluble lumirubin",
    "category": "Medicine",
    "level": "Intermediate · Very Long",
    "emoji": "👶",
    "tags": [
      "Medicine",
      "Pediatrics",
      "Photobiology",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-med-neonatal-bilirubin-kernicterus-nomogram.json"
  },
  {
    "slug": "cs-psych-signal-detection-criterion-shift",
    "studio": "case-study",
    "title": "Separating True Perception Skill ($d'$) From Cautious Guessing ($\\beta$) in Signal Detection",
    "subtitle": "Applying Signal Detection Theory (SDT) to airport X-ray screeners, fraud analysts, and medical triage—why \"fewer misses\" often hides a massive false-alarm shift",
    "category": "Psychology",
    "level": "Advanced · Extremely Long",
    "emoji": "📡",
    "tags": [
      "Psychology",
      "Psychophysics",
      "Signal Detection",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-psych-signal-detection-criterion-shift.json"
  },
  {
    "slug": "cs-hist-korean-hangul-1443-linguistics",
    "studio": "case-study",
    "title": "How King Sejong Designed the World’s Only Featural Alphabet in 1443",
    "subtitle": "Reverse-engineering the articulatory phonetics of *Hunminjeongeum*—where every consonant literally draws the shape of the tongue, teeth, and throat",
    "category": "History",
    "level": "Beginner · Very Long",
    "emoji": "🇰🇷",
    "tags": [
      "History",
      "Writing Systems",
      "Korea",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-hist-korean-hangul-1443-linguistics.json"
  },
  {
    "slug": "cs-biz-capacity-buffer-single-source-shock",
    "studio": "case-study",
    "title": "How One $0.45 Microcontroller Shut Down a $9 Billion Auto Assembly Network",
    "subtitle": "Mapping Tier-3 diamond supply-chain hidden single points of failure—where three \"independent\" Tier-1 suppliers all bought silicon from the exact same fab",
    "category": "Business",
    "level": "Intermediate · Very Long",
    "emoji": "🚢",
    "tags": [
      "Business",
      "Supply Chain",
      "Risk Management",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-biz-capacity-buffer-single-source-shock.json"
  },
  {
    "slug": "cs-music-microtonal-maqam-neutral-thirds",
    "studio": "case-study",
    "title": "Between Major and Minor: Exploring Neutral Thirds and *Ajnas* in Arabic Maqam",
    "subtitle": "Why a 12-key piano physically cannot play Maqam Rast or Bayati—decoding ~350-cent neutral intervals, *sayr* melodic pathways, and microtonal fretless intonation",
    "category": "Music",
    "level": "Intermediate · Extremely Long",
    "emoji": "🪕",
    "tags": [
      "Music",
      "World Music",
      "Microtonality",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-music-microtonal-maqam-neutral-thirds.json"
  },
  {
    "slug": "cs-lang-pragmatics-grice-implicature",
    "studio": "case-study",
    "title": "How a 2-Sentence Recommendation Letter Saying \"He Has Neat Handwriting\" Ended a Career",
    "subtitle": "Decoding H.P. Grice’s Cooperative Principle, Conversational Implicatures, and cross-cultural high-context vs. low-context politeness misunderstandings",
    "category": "Languages",
    "level": "Intermediate · Extremely Long",
    "emoji": "💬",
    "tags": [
      "Languages",
      "Pragmatics",
      "Cross-Cultural",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-lang-pragmatics-grice-implicature.json"
  },
  {
    "slug": "cs-clim-methane-satellite-superemitters",
    "studio": "case-study",
    "title": "How 1% of Oil & Gas Wells Emitted Half of All Methane Leaks",
    "subtitle": "Using hyperspectral satellites (MethaneSAT, Carbon Mapper, TROPOMI) to expose heavy-tailed \"super-emitter\" venting invisible to bottom-up inventory spreadsheets",
    "category": "Climate & Energy",
    "level": "Intermediate · Extremely Long",
    "emoji": "🛰️",
    "tags": [
      "Climate & Energy",
      "Methane",
      "Remote Sensing",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-clim-methane-satellite-superemitters.json"
  },
  {
    "slug": "cs-space-swarm-consensus-byzantine-drones",
    "studio": "case-study",
    "title": "How One Spoofed Drone Hijacked a 25-Drone Autonomous Formation Swarm",
    "subtitle": "Why naive neighbor-averaging flocking consensus collapses under a single Byzantine node—and how Weighted Mean-Subsequence-Reduced (W-MSR) resilient consensus locks it out",
    "category": "Space & Robotics",
    "level": "Advanced · Extremely Long",
    "emoji": "🐝",
    "tags": [
      "Space & Robotics",
      "Swarm Robotics",
      "Distributed Systems",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-space-swarm-consensus-byzantine-drones.json"
  },
  {
    "slug": "cs-law-algorithmic-hiring-disparate-impact",
    "studio": "case-study",
    "title": "Removing \"Gender\" From the Resume Model—Yet Watching It Penalize Women’s Colleges Anyway",
    "subtitle": "Auditing proxy discrimination and the Four-Fifths (80%) Adverse Impact Rule under Title VII and NYC Local Law 144 in automated hiring tools",
    "category": "Law & Policy",
    "level": "Intermediate · Extremely Long",
    "emoji": "📋",
    "tags": [
      "Law & Policy",
      "Employment Law",
      "AI Fairness",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-law-algorithmic-hiring-disparate-impact.json"
  },
  {
    "slug": "cs-econ-index-fund-passive-price-discovery",
    "studio": "case-study",
    "title": "If Everyone Invests in Passive Index Funds, Who Still Sets Accurate Stock Prices?",
    "subtitle": "Evaluating the Grossman–Stiglitz Paradox, passive ownership share vs. active trading volume share, and inelastic-market index inclusion effects",
    "category": "Economics & FinTech",
    "level": "Advanced · Extremely Long",
    "emoji": "📊",
    "tags": [
      "Economics & FinTech",
      "Asset Pricing",
      "Capital Markets",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-econ-index-fund-passive-price-discovery.json"
  },
  {
    "slug": "cs-ai-calibration-overconfidence-ece",
    "studio": "case-study",
    "title": "When a \"99%-Confident\" Medical AI Classifier Was Wrong One-Third of the Time",
    "subtitle": "Measuring Expected Calibration Error (ECE) in modern over-parameterized deep networks and fixing softmax overconfidence via Temperature Scaling",
    "category": "AI",
    "level": "Intermediate · Very Long",
    "emoji": "🎯",
    "tags": [
      "AI",
      "Calibration",
      "Safety",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-ai-calibration-overconfidence-ece.json"
  },
  {
    "slug": "cs-cyber-zip-slip-path-traversal",
    "studio": "case-study",
    "title": "How Uploading a Single `.zip` Archive Overwrote the Server’s SSH Keys",
    "subtitle": "Diagnosing Zip Slip path traversal (`../../../../root/.ssh/authorized_keys`) during archive extraction and enforcing canonical path containment checks",
    "category": "Cybersecurity",
    "level": "Beginner · Very Long",
    "emoji": "🗜️",
    "tags": [
      "Cybersecurity",
      "Path Traversal",
      "AppSec",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs-cyber-zip-slip-path-traversal.json"
  },
  {
    "slug": "cs-eng-subsurface-groundwater-subsidence",
    "studio": "case-study",
    "title": "Why Mega-Cities Are Sinking Ten Times Faster Than Sea Level Is Rising",
    "subtitle": "Tracing irreversible clay-aquitard compaction from deep groundwater pumping across Jakarta, Mexico City, and Houston via InSAR satellite radar",
    "category": "Engineering",
    "level": "Intermediate · Extremely Long",
    "emoji": "🏙️",
    "tags": [
      "Engineering",
      "Hydrogeology",
      "Civil Infrastructure",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-eng-subsurface-groundwater-subsidence.json"
  },
  {
    "slug": "cs-math-convex-vs-nonconvex-saddle-points",
    "studio": "case-study",
    "title": "Why High-Dimensional Neural Networks Almost Never Get Stuck in Local Minima—They Stall on Saddle Points",
    "subtitle": "Analyzing Hessian eigenvalue distributions in $10^9$-dimensional loss landscapes, escaping flat saddle plateaus with momentum/Adam, and why local minima vanish at scale",
    "category": "Math",
    "level": "Advanced · Extremely Long",
    "emoji": "🏔️",
    "tags": [
      "Math",
      "Optimization",
      "Deep Learning",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-math-convex-vs-nonconvex-saddle-points.json"
  },
  {
    "slug": "cs-sci-microbial-chemosynthesis-hydrothermal",
    "studio": "case-study",
    "title": "Thriving Ecosystems Four Kilometers Below Sunlight: How Chemosynthesis Rewrote Biology",
    "subtitle": "Tracing hydrogen-sulfide oxidation ($\\text{H}_2\\text{S}$), endosymbiotic *Riftia* giant tubeworms without mouths or guts, and serpentinization clues for Europa & Enceladus",
    "category": "Science",
    "level": "Intermediate · Extremely Long",
    "emoji": "🌋",
    "tags": [
      "Science",
      "Deep Sea",
      "Astrobiology",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-sci-microbial-chemosynthesis-hydrothermal.json"
  },
  {
    "slug": "cs-med-myasthenia-gravis-crisis-antibiotics",
    "studio": "case-study",
    "title": "The Routine Urinary-Tract Antibiotic That Triggered Respiratory Failure in Myasthenia Gravis",
    "subtitle": "Tracing neuromuscular junction acetylcholine-receptor blockade by fluoroquinolones & aminoglycosides, bedside Negative Inspiratory Force (NIF) triage, and IVIG/plasmapheresis rescue",
    "category": "Medicine",
    "level": "Advanced · Extremely Long",
    "emoji": "🫁",
    "tags": [
      "Medicine",
      "Neurology",
      "Critical Care",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-med-myasthenia-gravis-crisis-antibiotics.json"
  },
  {
    "slug": "cs-psych-split-brain-interpreter-confabulation",
    "studio": "case-study",
    "title": "The Left-Hemisphere \"Interpreter\": Why Humans Confidently Invent Reasons for Unconscious Acts",
    "subtitle": "Tracing Gazzaniga & Sperry’s corpus-callosotomy split-brain experiments showing how verbal consciousness weaves instant post-hoc stories for actions it did not initiate",
    "category": "Psychology",
    "level": "Advanced · Extremely Long",
    "emoji": "🧠",
    "tags": [
      "Psychology",
      "Neuropsychology",
      "Consciousness",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-psych-split-brain-interpreter-confabulation.json"
  },
  {
    "slug": "cs-hist-submarine-enigma-meteorology-weather",
    "studio": "case-study",
    "title": "How Weather Reports and Operational Laziness Cracked Naval Enigma’s Four-Rotor Shark",
    "subtitle": "Beyond pure math: how predictable daily weather cribs (*Wetter*), forbidden self-encryption, and captured codebook pins broke the U-boat blockade in 1943",
    "category": "History",
    "level": "Intermediate · Extremely Long",
    "emoji": "⚓",
    "tags": [
      "History",
      "Cryptography",
      "WWII",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-hist-submarine-enigma-meteorology-weather.json"
  },
  {
    "slug": "cs-biz-razor-thin-commoditization-modular",
    "studio": "case-study",
    "title": "How Modularizing the PC Handed 80% of Industry Profits to Two Component Suppliers",
    "subtitle": "Analyzing Christensen’s Law of Conservation of Attractive Profits—why open modular interfaces commoditize assemblers while concentrating monopoly margins in proprietary bottlenecks (\"Wintel\")",
    "category": "Business",
    "level": "Advanced · Extremely Long",
    "emoji": "💻",
    "tags": [
      "Business",
      "Value Chains",
      "Tech Strategy",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-biz-razor-thin-commoditization-modular.json"
  },
  {
    "slug": "cs-clim-thermal-energy-storage-bricks",
    "studio": "case-study",
    "title": "Storing Cheap Midnight Wind Inside 1,500 °C Firebricks for 24/7 Industrial Steam",
    "subtitle": "Why resistive thermal bricks beat electrochemical batteries 10× on $/kWh for decarbonizing food, paper, chemical, and brewing process heat",
    "category": "Climate & Energy",
    "level": "Intermediate · Extremely Long",
    "emoji": "🧱",
    "tags": [
      "Climate & Energy",
      "Industrial Heat",
      "Thermal Storage",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs-clim-thermal-energy-storage-bricks.json"
  },
  {
    "slug": "cs8-ai-speculative-decoding-draft-acceptance",
    "studio": "case-study",
    "title": "Doubling LLM Token Speed Without Changing a Single Output Probability",
    "subtitle": "How speculative decoding uses a tiny draft model and parallel target verification to turn memory-bound generation into compute-bound batching",
    "category": "AI",
    "level": "Advanced · Extremely Long",
    "emoji": "🚀",
    "tags": [
      "AI",
      "Inference",
      "Speculative Decoding",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-ai-speculative-decoding-draft-acceptance.json"
  },
  {
    "slug": "cs8-cyber-oauth-csrf-open-redirect-theft",
    "studio": "case-study",
    "title": "One Sloppy Redirect URI That Handed Over 40,000 OAuth Authorization Codes",
    "subtitle": "Tracing how wildcard `redirect_uri` prefix matching chained with an open redirect and missing PKCE let attackers hijack SSO accounts with a single link click",
    "category": "Cybersecurity",
    "level": "Advanced · Extremely Long",
    "emoji": "🔑",
    "tags": [
      "Cybersecurity",
      "OAuth 2.0",
      "PKCE",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-cyber-oauth-csrf-open-redirect-theft.json"
  },
  {
    "slug": "cs8-eng-galvanic-corrosion-bimetallic-fasteners",
    "studio": "case-study",
    "title": "Why Stainless Steel Bolts Destroyed an Aluminum Marine Hull in 14 Months",
    "subtitle": "Analyzing galvanic series potential differences, unfavorable cathode-to-anode area ratios, and how dielectric isolation sleeves halt accelerated pitting",
    "category": "Engineering",
    "level": "Intermediate · Very Long",
    "emoji": "🔩",
    "tags": [
      "Engineering",
      "Materials Science",
      "Galvanic Corrosion",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-eng-galvanic-corrosion-bimetallic-fasteners.json"
  },
  {
    "slug": "cs8-math-simpson-paradox-causal-confounding",
    "studio": "case-study",
    "title": "When Treatment B Beat Treatment A in Every Subgroup—Yet Lost Overall",
    "subtitle": "Resolving Simpson’s Paradox using Pearl’s causal DAGs to tell when you MUST stratify (confounders) vs. when stratifying creates bias (mediators and colliders)",
    "category": "Math",
    "level": "Intermediate · Very Long",
    "emoji": "🔀",
    "tags": [
      "Math",
      "Causal Inference",
      "Simpson Paradox",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-math-simpson-paradox-causal-confounding.json"
  },
  {
    "slug": "cs8-sci-perovskite-tandem-ion-migration-degradation",
    "studio": "case-study",
    "title": "33.9% Efficiency in the Lab, Dead in 400 Hours Outdoors: Solving Perovskite Solar Decay",
    "subtitle": "Tracing halide ion migration, moisture-induced phase collapse, and how 2D/3D surface passivation + glass-glass encapsulation extend tandem cell lifetimes past 25 years",
    "category": "Science",
    "level": "Advanced · Extremely Long",
    "emoji": "☀️",
    "tags": [
      "Science",
      "Photovoltaics",
      "Perovskite Tandems",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-sci-perovskite-tandem-ion-migration-degradation.json"
  },
  {
    "slug": "cs8-med-sepsis-lactate-cryptic-shock-microcirculation",
    "studio": "case-study",
    "title": "Normal Blood Pressure, Dying Organs: Unmasking Cryptic Septic Shock",
    "subtitle": "Why macro-hemodynamic blood pressure masks microvascular shunting and cellular dysoxia—and how capillary refill time, lactate clearance, and early antibiotics save lives",
    "category": "Medicine",
    "level": "Advanced · Extremely Long",
    "emoji": "🩺",
    "tags": [
      "Medicine",
      "Critical Care",
      "Cryptic Sepsis",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-med-sepsis-lactate-cryptic-shock-microcirculation.json"
  },
  {
    "slug": "cs8-psych-base-rate-neglect-medical-bayes",
    "studio": "case-study",
    "title": "A 99% Accurate Test That Was Wrong 91% of the Time",
    "subtitle": "Why human intuition commits base-rate neglect on conditional probabilities—and how natural-frequency framing raises diagnostic accuracy from 18% to 78%",
    "category": "Psychology",
    "level": "Intermediate · Very Long",
    "emoji": "🎯",
    "tags": [
      "Psychology",
      "Bayesian Reasoning",
      "Base-Rate Neglect",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-psych-base-rate-neglect-medical-bayes.json"
  },
  {
    "slug": "cs8-hist-john-snow-cholera-broad-street-1854",
    "studio": "case-study",
    "title": "The Map That Killed Miasma Theory: John Snow and the 1854 Broad Street Cholera Outbreak",
    "subtitle": "How spatial Voronoi clustering and natural-experiment water-company comparisons proved waterborne germ transmission thirty years before Vibrio cholerae was isolated",
    "category": "History",
    "level": "Intermediate · Very Long",
    "emoji": "🗺️",
    "tags": [
      "History",
      "Epidemiology",
      "John Snow 1854",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-hist-john-snow-cholera-broad-street-1854.json"
  },
  {
    "slug": "cs8-biz-bullwhip-effect-supply-chain-amplification",
    "studio": "case-study",
    "title": "How a 5% Retail Sales Dip Caused a 65% Factory Shutdown Upstream",
    "subtitle": "Decomposing the four operational causes of the Bullwhip Effect (demand signal updating, order batching, price promotions, shortage gaming) and how POS data sharing + VMI dampen oscillations",
    "category": "Business",
    "level": "Intermediate · Extremely Long",
    "emoji": "📦",
    "tags": [
      "Business",
      "Operations",
      "Bullwhip Effect",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-biz-bullwhip-effect-supply-chain-amplification.json"
  },
  {
    "slug": "cs8-music-equal-temperament-syntonic-comma",
    "studio": "case-study",
    "title": "Why Twelve Pure Fifths Never Close the Circle: The Pythagorean & Syntonic Comma",
    "subtitle": "Proving why $(3/2)^{12} \\ne 2^7$ forces every keyboard tuning system to compromise between pure intervals and free key modulation—from meantone to 12-TET",
    "category": "Music",
    "level": "Advanced · Extremely Long",
    "emoji": "🎹",
    "tags": [
      "Music",
      "Acoustics & Tuning",
      "Equal Temperament",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-music-equal-temperament-syntonic-comma.json"
  },
  {
    "slug": "cs8-lang-mandarin-third-tone-sandhi-chains",
    "studio": "case-study",
    "title": "Why \"Nǐ Hǎo\" Is Never Pronounced With Two Dipping Third Tones in Real Mandarin",
    "subtitle": "Mapping Mandarin Tone-3 Sandhi rules, prosodic foot bracketing on 3- and 4-syllable chains, and why textbook isolation tones make beginners sound robotic",
    "category": "Languages",
    "level": "Intermediate · Very Long",
    "emoji": "🏮",
    "tags": [
      "Languages",
      "Mandarin Chinese",
      "Tone Sandhi",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-lang-mandarin-third-tone-sandhi-chains.json"
  },
  {
    "slug": "cs8-clim-duck-curve-curtailment-grid-storage",
    "studio": "case-study",
    "title": "Negative Electricity Prices at Noon, Price Spikes at 7 PM: Taming the Solar Duck Curve",
    "subtitle": "Quantifying afternoon renewable curtailment and evening net-load ramps—and how 4-hour LFP batteries + time-of-use EV charging flatten the evening peak",
    "category": "Climate & Energy",
    "level": "Intermediate · Very Long",
    "emoji": "🔋",
    "tags": [
      "Climate & Energy",
      "Power Grids",
      "Duck Curve & Storage",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-clim-duck-curve-curtailment-grid-storage.json"
  },
  {
    "slug": "cs8-space-kessler-syndrome-leo-debris-cascade",
    "studio": "case-study",
    "title": "7.8 km/s Paint Flecks: Modeling Orbital Debris Collision Cascades Above 650 km",
    "subtitle": "Why atmospheric drag self-cleans 450 km orbits in years while 800 km sun-synchronous shells remain cluttered for centuries—and how 5-year deorbit rules + active removal stabilize LEO",
    "category": "Space & Robotics",
    "level": "Advanced · Extremely Long",
    "emoji": "🛰️",
    "tags": [
      "Space & Robotics",
      "Orbital Mechanics",
      "Kessler Syndrome",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-space-kessler-syndrome-leo-debris-cascade.json"
  },
  {
    "slug": "cs8-law-antitrust-zero-price-digital-markets",
    "studio": "case-study",
    "title": "Can a \"Free\" Platform Still Be an Illegal Monopoly? Antitrust Beyond the Consumer Price Test",
    "subtitle": "Analyzing why classical SSNIP price-increase tests fail in zero-price ad-funded ecosystems—and how quality degradation (SSNDQ), default-distribution foreclosure, and interoperability remedies adapt competition law",
    "category": "Law & Policy",
    "level": "Advanced · Extremely Long",
    "emoji": "⚖️",
    "tags": [
      "Law & Policy",
      "Antitrust",
      "Digital Platforms",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-law-antitrust-zero-price-digital-markets.json"
  },
  {
    "slug": "cs8-econ-impossible-trinity-trilemma-currency-peg",
    "studio": "case-study",
    "title": "Pick Two, Lose the Third: How Speculators Broke a Central Bank’s Currency Peg in 48 Hours",
    "subtitle": "Applying the Mundell-Fleming Impossible Trinity (fixed exchange rate, free capital flow, independent monetary policy) to explain the 1992 ERM Pound exit and 1997 Asian Financial Crisis",
    "category": "Economics & FinTech",
    "level": "Advanced · Extremely Long",
    "emoji": "💱",
    "tags": [
      "Economics & FinTech",
      "Macroeconomics",
      "Impossible Trinity",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-econ-impossible-trinity-trilemma-currency-peg.json"
  },
  {
    "slug": "cs8-ai-rope-context-extrapolation-yarn",
    "studio": "case-study",
    "title": "Why a 4K-Context Transformer Collapsed to Gibberish at Token 4,097",
    "subtitle": "Dissecting Rotary Position Embedding (RoPE) high-frequency phase wraparound and how NTK-aware & YaRN wavelength scaling unlocked 128K context windows",
    "category": "AI",
    "level": "Advanced · Very Long",
    "emoji": "🧵",
    "tags": [
      "AI",
      "Long Context",
      "RoPE & YaRN",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-ai-rope-context-extrapolation-yarn.json"
  },
  {
    "slug": "cs8-cyber-supply-chain-typosquat-ci-secrets",
    "studio": "case-study",
    "title": "How a 14-Line `postinstall` Script Exfiltrated Production AWS Keys Inside GitHub Actions",
    "subtitle": "Dissecting dependency confusion, unpinned transitive packages, and overly broad CI runner permissions that leaked cloud credentials in 400 milliseconds",
    "category": "Cybersecurity",
    "level": "Intermediate · Very Long",
    "emoji": "📦",
    "tags": [
      "Cybersecurity",
      "Supply Chain",
      "CI/CD Security",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-cyber-supply-chain-typosquat-ci-secrets.json"
  },
  {
    "slug": "cs8-eng-water-hammer-joukowsky-surge-rupture",
    "studio": "case-study",
    "title": "Closing a Valve in 0.4 Seconds: The Acoustic Shockwave That Split a 48-Inch Water Main",
    "subtitle": "Applying the Joukowsky pressure-surge equation ($\\Delta P = \\rho c \\Delta v$) to hydraulic transients and sizing surge vessels and controlled valve-closure profiles",
    "category": "Engineering",
    "level": "Advanced · Extremely Long",
    "emoji": "🌊",
    "tags": [
      "Engineering",
      "Fluid Mechanics",
      "Water Hammer",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-eng-water-hammer-joukowsky-surge-rupture.json"
  },
  {
    "slug": "cs8-math-benford-law-forensic-fraud-audit",
    "studio": "case-study",
    "title": "Why Real Invoices Start With \"1\" Thirty Percent of the Time—and Fabricated Ones Don’t",
    "subtitle": "Proving scale-invariance and logarithmic mantissa uniformity behind Benford’s Law ($P(d) = \\log_{10}(1 + 1/d)$) while guarding against false positives on constrained ranges",
    "category": "Math",
    "level": "Intermediate · Very Long",
    "emoji": "🔍",
    "tags": [
      "Math",
      "Forensic Statistics",
      "Benford Law",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-math-benford-law-forensic-fraud-audit.json"
  },
  {
    "slug": "cs8-sci-ocean-deoxygenation-hypoxic-dead-zones",
    "studio": "case-study",
    "title": "How Fertilizer Runoff and Warmer Surface Waters Suffocated a 16,000 km² Coastal Shelf",
    "subtitle": "Connecting nutrient eutrophication, bacterial respiration of sinking algal blooms, and thermal density stratification that blocks deep-water oxygen replenishment",
    "category": "Science",
    "level": "Intermediate · Very Long",
    "emoji": "🌊",
    "tags": [
      "Science",
      "Oceanography",
      "Hypoxic Dead Zones",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-sci-ocean-deoxygenation-hypoxic-dead-zones.json"
  },
  {
    "slug": "cs8-med-digoxin-hypokalemia-toxicity-interaction",
    "studio": "case-study",
    "title": "When a Routine Loop Diuretic Turned a \"Normal\" Digoxin Dose Into Fatal Arrhythmia",
    "subtitle": "Tracing competitive binding at the cardiac $Na^+/K^+$-ATPase pump—why low potassium amplifies digoxin toxicity even inside the therapeutic serum range",
    "category": "Medicine",
    "level": "Intermediate · Very Long",
    "emoji": "💊",
    "tags": [
      "Medicine",
      "Pharmacology",
      "Digoxin & Electrolytes",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-med-digoxin-hypokalemia-toxicity-interaction.json"
  },
  {
    "slug": "cs8-psych-spacing-vs-massed-cramming-forgetting",
    "studio": "case-study",
    "title": "Why Cramming Won Friday’s Quiz—and Lost 80% of the Material by Next Month",
    "subtitle": "Comparing massed rehearsal against spaced retrieval practice and Bjork’s New Theory of Disuse (Storage Strength vs. Retrieval Strength)",
    "category": "Psychology",
    "level": "Intermediate · Very Long",
    "emoji": "🧠",
    "tags": [
      "Psychology",
      "Memory Science",
      "Spaced Repetition",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-psych-spacing-vs-massed-cramming-forgetting.json"
  },
  {
    "slug": "cs8-hist-harrison-marine-chronometer-longitude",
    "studio": "case-study",
    "title": "How a Self-Taught Carpenter Beat Royal Astronomers to Solve Longitude at Sea",
    "subtitle": "Why John Harrison’s bimetallic temperature-compensated marine chronometer (H4) outperformed lunar-distance tables and transformed global maritime trade",
    "category": "History",
    "level": "Intermediate · Extremely Long",
    "emoji": "🧭",
    "tags": [
      "History",
      "Navigation",
      "Marine Chronometer",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-hist-harrison-marine-chronometer-longitude.json"
  },
  {
    "slug": "cs8-biz-cohort-ltv-cac-blended-illusion",
    "studio": "case-study",
    "title": "A 4.2× Blended LTV/CAC That Hid a Money-Losing Paid Acquisition Machine",
    "subtitle": "Why mixing free organic referrals with expensive paid ads masks marginal CAC decay—and how channel-level cohort payback reveals true scaling limits",
    "category": "Business",
    "level": "Intermediate · Very Long",
    "emoji": "📉",
    "tags": [
      "Business",
      "SaaS & Growth",
      "Unit Economics",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-biz-cohort-ltv-cac-blended-illusion.json"
  },
  {
    "slug": "cs8-music-loudness-war-lufs-streaming-penalty",
    "studio": "case-study",
    "title": "Why Crushing a Mix to -5 LUFS Made It Sound Quieter and Smaller on Spotify",
    "subtitle": "How streaming loudness normalization (-14 LUFS) inverted the 1990s CD Loudness War—rewarding punchy dynamic crest factor over brickwall-limited distortion",
    "category": "Music",
    "level": "Intermediate · Very Long",
    "emoji": "🎚️",
    "tags": [
      "Music",
      "Audio Mastering",
      "Loudness & LUFS",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-music-loudness-war-lufs-streaming-penalty.json"
  },
  {
    "slug": "cs8-lang-japanese-wa-vs-ga-topic-information-structure",
    "studio": "case-study",
    "title": "Why Translating Both \"Wa\" and \"Ga\" as \"Subject\" Breaks Japanese Storytelling",
    "subtitle": "Distinguishing thematic topic-comment framing (`は`) from exhaustive-listing focus and new-information introductions (`が`) across discourse boundaries",
    "category": "Languages",
    "level": "Advanced · Extremely Long",
    "emoji": "⛩️",
    "tags": [
      "Languages",
      "Japanese",
      "Particles Wa vs Ga",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-lang-japanese-wa-vs-ga-topic-information-structure.json"
  },
  {
    "slug": "cs8-clim-grid-forming-inverters-low-inertia",
    "studio": "case-study",
    "title": "When Spinning Turbines Left the Grid: Preventing Millisecond Frequency Collapse With Grid-Forming Inverters",
    "subtitle": "Analyzing rotational inertia ($H$), Rate of Change of Frequency (RoCoF), and why traditional PLL grid-following inverters trip—while grid-forming virtual synchronous machines stabilize 100% inverter grids",
    "category": "Climate & Energy",
    "level": "Advanced · Extremely Long",
    "emoji": "⚡",
    "tags": [
      "Climate & Energy",
      "Power Electronics",
      "Grid-Forming Inverters",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-clim-grid-forming-inverters-low-inertia.json"
  },
  {
    "slug": "cs8-space-sim-to-real-gap-domain-randomization",
    "studio": "case-study",
    "title": "100% Success in Physics Simulation, Immediate Faceplant on the Real Lab Floor",
    "subtitle": "Bridging the robotics Sim-to-Real gap: actuator latency, contact friction modeling errors, and how domain randomization + rapid motor adaptation (RMA) transfer policies zero-shot",
    "category": "Space & Robotics",
    "level": "Intermediate · Very Long",
    "emoji": "🤖",
    "tags": [
      "Space & Robotics",
      "Robot Learning",
      "Sim-to-Real Transfer",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-space-sim-to-real-gap-domain-randomization.json"
  },
  {
    "slug": "cs8-law-differential-privacy-census-reidentification",
    "studio": "case-study",
    "title": "How Stripping Names Still Exposed 87% of Records—and Why Differential Privacy Adds Calibrated Noise",
    "subtitle": "Tracing Latanya Sweeney’s quasi-identifier linkage attacks and database reconstruction theorems to balance $\\epsilon$-differential privacy against downstream statistical utility",
    "category": "Law & Policy",
    "level": "Advanced · Extremely Long",
    "emoji": "🔒",
    "tags": [
      "Law & Policy",
      "Data Privacy",
      "Differential Privacy",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-law-differential-privacy-census-reidentification.json"
  },
  {
    "slug": "cs8-econ-stablecoin-death-spiral-algorithmic-reflexivity",
    "studio": "case-study",
    "title": "How a $40 Billion Algorithmic Stablecoin Collapsed to $0.0001 in Seventy-Two Hours",
    "subtitle": "Dissecting endogenous collateral reflexivity in unbacked mint-burn pegs (UST/LUNA) vs. fully reserved T-bill stablecoins and over-collateralized exogenous vaults",
    "category": "Economics & FinTech",
    "level": "Advanced · Extremely Long",
    "emoji": "🪙",
    "tags": [
      "Economics & FinTech",
      "FinTech & Crypto",
      "Stablecoin Reflexivity",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-econ-stablecoin-death-spiral-algorithmic-reflexivity.json"
  },
  {
    "slug": "cs8-ai-moe-router-load-imbalance-collapse",
    "studio": "case-study",
    "title": "When 6 of 8 Mixture-of-Experts Stopped Learning Entirely",
    "subtitle": "Tracing rich-get-richer router collapse, token-dropping capacity bottlenecks, and auxiliary-loss-free bias balancing in sparse MoE Transformers",
    "category": "AI",
    "level": "Advanced · Extremely Long",
    "emoji": "🎛️",
    "tags": [
      "AI",
      "Mixture of Experts",
      "Distributed Training",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-ai-moe-router-load-imbalance-collapse.json"
  },
  {
    "slug": "cs8-cyber-jwt-algorithm-confusion-rs256-hs256",
    "studio": "case-study",
    "title": "Forging Admin Tokens Using the Server’s Own Public Key as an HMAC Secret",
    "subtitle": "How accepting untrusted JWT `alg` headers enabled RS256-to-HS256 algorithm confusion—letting anyone mint valid root sessions from a public JWKS endpoint",
    "category": "Cybersecurity",
    "level": "Advanced · Extremely Long",
    "emoji": "🪪",
    "tags": [
      "Cybersecurity",
      "JWT",
      "Cryptography",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-cyber-jwt-algorithm-confusion-rs256-hs256.json"
  },
  {
    "slug": "cs8-eng-chip-thermal-runaway-leakage-feedback",
    "studio": "case-study",
    "title": "When Hotter Silicon Drew More Power Until the Server Blade Melted Down",
    "subtitle": "Modeling exponential subthreshold transistor leakage vs. cooling thermal resistance ($R_{\\theta}$) and designing closed-loop DVFS thermal governors",
    "category": "Engineering",
    "level": "Intermediate · Very Long",
    "emoji": "🔥",
    "tags": [
      "Engineering",
      "Semiconductors",
      "Thermal Runaway",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-eng-chip-thermal-runaway-leakage-feedback.json"
  },
  {
    "slug": "cs8-math-curse-dimensionality-nearest-neighbor",
    "studio": "case-study",
    "title": "In 1,000 Dimensions, Every Point Is Far Away—and All Volume Lives in the Crust",
    "subtitle": "Analyzing distance concentration ($d_{\\max}/d_{\\min} \\to 1$) and hypersphere shell geometry that break naive Euclidean k-NN and motivate intrinsic-manifold embeddings",
    "category": "Math",
    "level": "Advanced · Extremely Long",
    "emoji": "🧊",
    "tags": [
      "Math",
      "High-Dim Geometry",
      "Curse of Dimensionality",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-math-curse-dimensionality-nearest-neighbor.json"
  },
  {
    "slug": "cs8-sci-quantum-error-correction-surface-code",
    "studio": "case-study",
    "title": "Crossing the Quantum Threshold: When Adding More Qubits Finally Made Errors Go Down",
    "subtitle": "Understanding physical vs. logical error rates in 2D surface codes, syndrome parity measurements, and why falling below $p_{\\text{th}} \\approx 1\\%$ unlocks exponential error suppression",
    "category": "Science",
    "level": "Advanced · Extremely Long",
    "emoji": "⚛️",
    "tags": [
      "Science",
      "Quantum Computing",
      "Surface Codes",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-sci-quantum-error-correction-surface-code.json"
  },
  {
    "slug": "cs8-med-cyp2d6-pharmacogenomics-codeine-ultrarapid",
    "studio": "case-study",
    "title": "Same Weight-Based Dose, Opposite Outcomes: Zero Relief in One Patient, Overdose in Another",
    "subtitle": "Dissecting CYP2D6 gene-copy polymorphisms in prodrug metabolism (codeine → morphine) and how preemptive pharmacogenomic panels eliminate preventable toxicity",
    "category": "Medicine",
    "level": "Advanced · Extremely Long",
    "emoji": "🧬",
    "tags": [
      "Medicine",
      "Pharmacogenomics",
      "CYP2D6",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-med-cyp2d6-pharmacogenomics-codeine-ultrarapid.json"
  },
  {
    "slug": "cs8-psych-goodhart-metric-surrogation-workplace",
    "studio": "case-study",
    "title": "The Support Team That Hit 99% Ticket Closure—While Customer Churn Doubled",
    "subtitle": "Diagnosing psychological metric surrogation (replacing the strategic construct with the dashboard number) and designing balanced counter-metrics",
    "category": "Psychology",
    "level": "Advanced · Extremely Long",
    "emoji": "📊",
    "tags": [
      "Psychology",
      "Organizational Psych",
      "Metric Surrogation",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-psych-goodhart-metric-surrogation-workplace.json"
  },
  {
    "slug": "cs8-hist-tulip-mania-1637-futures-not-crash",
    "studio": "case-study",
    "title": "Myth vs. Ledger: Why the 1637 Dutch Tulip Mania Didn’t Bankrupt Holland",
    "subtitle": "Auditing Anne Goldgar’s primary municipal archives to separate real tavern futures-option speculation from 19th-century Mackay folklore—and how a Dutch legal rule turned futures into options",
    "category": "History",
    "level": "Intermediate · Very Long",
    "emoji": "🌷",
    "tags": [
      "History",
      "Economic History",
      "Tulip Mania 1637",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-hist-tulip-mania-1637-futures-not-crash.json"
  },
  {
    "slug": "cs8-biz-vertical-integration-holdup-asset-specificity",
    "studio": "case-study",
    "title": "Make vs. Buy: When Outsourcing a Custom Battery Line Created a $300M Hold-Up Trap",
    "subtitle": "Applying Oliver Williamson’s Transaction Cost Economics (asset specificity, incomplete contracts, and bilateral hold-up) to decide when to vertically integrate vs. outsource",
    "category": "Business",
    "level": "Advanced · Extremely Long",
    "emoji": "🏭",
    "tags": [
      "Business",
      "Corporate Strategy",
      "Transaction Cost Econ",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-biz-vertical-integration-holdup-asset-specificity.json"
  },
  {
    "slug": "cs8-music-aliasing-nyquist-oversampling-distortion",
    "studio": "case-study",
    "title": "Metallic Digital Harshness Inside a Guitar Amp Plugin: Nonlinear Harmonic Aliasing",
    "subtitle": "How digital waveshaping generates harmonics above Nyquist ($f_s/2 = 22.05$ kHz) that fold back as inharmonic grit—and why 8× oversampling restores analog warmth",
    "category": "Music",
    "level": "Advanced · Extremely Long",
    "emoji": "🎛️",
    "tags": [
      "Music",
      "Audio DSP",
      "Nyquist Aliasing",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-music-aliasing-nyquist-oversampling-distortion.json"
  },
  {
    "slug": "cs8-lang-french-liaison-enchainement-speech-segmentation",
    "studio": "case-study",
    "title": "Why Written French Looks Easy—Until Spoken Syllables Cross Every Word Boundary",
    "subtitle": "Decoding obligatory vs. forbidden French liaison, consonant *enchaînement*, and vowel-initial resyllabification that turns *les amis* into `/le.za.mi/`",
    "category": "Languages",
    "level": "Intermediate · Very Long",
    "emoji": "🥐",
    "tags": [
      "Languages",
      "French Phonetics",
      "Liaison & Listening",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-lang-french-liaison-enchainement-speech-segmentation.json"
  },
  {
    "slug": "cs8-clim-green-steel-hydrogen-dri-economics",
    "studio": "case-study",
    "title": "Replacing Coking Coal With Green Hydrogen: Inside the Physics and Cost Stack of Zero-Carbon Steel",
    "subtitle": "Comparing Blast Furnace-BOF ($2.1\\text{ tCO}_2/\\text{t steel}$) against Hydrogen Direct Reduction + Electric Arc Furnace ($H_2$-DRI-EAF) and why cheap renewable electrons dominate the green premium",
    "category": "Climate & Energy",
    "level": "Advanced · Extremely Long",
    "emoji": "🏭",
    "tags": [
      "Climate & Energy",
      "Industrial Decarb",
      "Green Steel",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-clim-green-steel-hydrogen-dri-economics.json"
  },
  {
    "slug": "cs8-space-deep-space-optical-laser-comms",
    "studio": "case-study",
    "title": "Streaming HD Video From 31 Million Kilometers Away: Radio Ka-Band vs. Deep-Space Laser Optics",
    "subtitle": "Analyzing diffraction beamwidth ($\\theta \\approx 1.22\\lambda/D$), microradian pointing jitter, and atmospheric cloud diversity in NASA’s Psyche DSOC optical downlink",
    "category": "Space & Robotics",
    "level": "Intermediate · Very Long",
    "emoji": "🔦",
    "tags": [
      "Space & Robotics",
      "Space Comms",
      "Optical Laser DSOC",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-space-deep-space-optical-laser-comms.json"
  },
  {
    "slug": "cs8-law-housing-zoning-supply-elasticity-yimby",
    "studio": "case-study",
    "title": "Why Adding High-Paying Jobs Without Legalizing New Homes Doubled Rents in a Decade",
    "subtitle": "Comparing supply-constrained exclusionary zoning (minimum lot sizes, parking mandates, discretionary veto) against Tokyo & Auckland upzoning natural experiments",
    "category": "Law & Policy",
    "level": "Intermediate · Very Long",
    "emoji": "🏘️",
    "tags": [
      "Law & Policy",
      "Urban Policy",
      "Housing & Zoning",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-law-housing-zoning-supply-elasticity-yimby.json"
  },
  {
    "slug": "cs8-econ-real-time-payment-rails-fraud-liability",
    "studio": "case-study",
    "title": "Instant, Irreversible, and Exploited: Why Real-Time Payment Rails Triggered a Surge in APP Scams",
    "subtitle": "Balancing 3-second settlement speed (Pix, UPI, FedNow, Faster Payments) against Authorized Push Payment (APP) social-engineering fraud using Confirmation of Payee & shared liability",
    "category": "Economics & FinTech",
    "level": "Intermediate · Very Long",
    "emoji": "💸",
    "tags": [
      "Economics & FinTech",
      "Payments",
      "Real-Time Rails & Fraud",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-econ-real-time-payment-rails-fraud-liability.json"
  },
  {
    "slug": "cs8-ai-diffusion-guidance-oversaturation-cfg",
    "studio": "case-study",
    "title": "Why Cranking Classifier-Free Guidance Past 12 Fried Every Generated Image",
    "subtitle": "Diagnosing score-extrapolation overshoot in diffusion models and how rescaled CFG and dynamic thresholding preserve prompt fidelity without neon clipping",
    "category": "AI",
    "level": "Intermediate · Very Long",
    "emoji": "🎨",
    "tags": [
      "AI",
      "Diffusion Models",
      "CFG Scaling",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-ai-diffusion-guidance-oversaturation-cfg.json"
  },
  {
    "slug": "cs8-cyber-ssrf-cloud-imds-metadata-pivot",
    "studio": "case-study",
    "title": "From a URL Preview Thumbnailer to Full Cloud Account Takeover in Two HTTP Requests",
    "subtitle": "Dissecting Server-Side Request Forgery (SSRF) against the link-local `169.254.169.254` IMDSv1 endpoint and why session-token IMDSv2 blocks blind pivoting",
    "category": "Cybersecurity",
    "level": "Intermediate · Very Long",
    "emoji": "☁️",
    "tags": [
      "Cybersecurity",
      "Cloud Security",
      "SSRF & IMDSv2",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-cyber-ssrf-cloud-imds-metadata-pivot.json"
  },
  {
    "slug": "cs8-eng-concrete-alkali-silica-reaction-expansion",
    "studio": "case-study",
    "title": "Concrete Cancer: Why a 10-Year-Old Highway Viaduct Cracked From the Inside Out",
    "subtitle": "Investigating Alkali-Silica Reaction (ASR) swelling gel inside damp concrete piers and how supplementary pozzolans (fly ash/slag) prevent internal map-cracking",
    "category": "Engineering",
    "level": "Intermediate · Very Long",
    "emoji": "🏗️",
    "tags": [
      "Engineering",
      "Civil Engineering",
      "Concrete ASR",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-eng-concrete-alkali-silica-reaction-expansion.json"
  },
  {
    "slug": "cs8-math-kelly-criterion-overbetting-ruin",
    "studio": "case-study",
    "title": "How a 60% Winning Edge Still Went Bankrupt by Betting Twice Too Much",
    "subtitle": "Deriving the Kelly Criterion ($f^* = p - q/b$) for maximizing long-run logarithmic wealth growth and proving why overbetting past $2f^*$ guarantees asymptotic ruin",
    "category": "Math",
    "level": "Advanced · Extremely Long",
    "emoji": "🎲",
    "tags": [
      "Math",
      "Information Theory",
      "Kelly Criterion",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-math-kelly-criterion-overbetting-ruin.json"
  },
  {
    "slug": "cs8-sci-protein-folding-allostery-cryptic-pockets",
    "studio": "case-study",
    "title": "Why a \"Flat, Undruggable\" Protein Opened a Hidden Binding Pocket Only in Motion",
    "subtitle": "Moving beyond static crystal structures and AlphaFold snapshots to molecular dynamics ensembles that reveal transient cryptic allosteric pockets",
    "category": "Science",
    "level": "Intermediate · Very Long",
    "emoji": "🧬",
    "tags": [
      "Science",
      "Structural Biology",
      "Cryptic Pockets",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-sci-protein-folding-allostery-cryptic-pockets.json"
  },
  {
    "slug": "cs8-med-car-t-cytokine-release-syndrome-il6",
    "studio": "case-study",
    "title": "When Living Cancer Drugs Triggered a Category-5 Cytokine Storm—and IL-6 Blockade Calmed It",
    "subtitle": "Mapping the macrophage IL-6/IL-1 amplification cascade in CAR-T Cytokine Release Syndrome (CRS) and why tocilizumab halts shock without killing the engineered T cells",
    "category": "Medicine",
    "level": "Advanced · Extremely Long",
    "emoji": "🧪",
    "tags": [
      "Medicine",
      "Immunotherapy",
      "CAR-T & CRS",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-med-car-t-cytokine-release-syndrome-il6.json"
  },
  {
    "slug": "cs8-psych-sleep-deprivation-metacognitive-blindness",
    "studio": "case-study",
    "title": "Six Hours of Sleep Felt \"Fine\"—While Psychomotor Lapses Matched 0.08% Blood Alcohol",
    "subtitle": "Analyzing the Van Dongen chronic sleep-restriction divergence where subjective sleepiness plateaus by Day 3 even as objective attentional lapses climb linearly for two weeks",
    "category": "Psychology",
    "level": "Intermediate · Extremely Long",
    "emoji": "🌙",
    "tags": [
      "Psychology",
      "Sleep Neuroscience",
      "Metacognition",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-psych-sleep-deprivation-metacognitive-blindness.json"
  },
  {
    "slug": "cs8-hist-semmelweis-handwashing-puerperal-fever",
    "studio": "case-study",
    "title": "Two Clinics Across One Hallway: Why Doctors Killed 4× More Mothers Than Midwives",
    "subtitle": "Tracing Ignaz Semmelweis’s 1847 Vienna General Hospital controlled intervention with chlorinated lime—and why institutional ego rejected an 89% mortality drop",
    "category": "History",
    "level": "Intermediate · Extremely Long",
    "emoji": "🧼",
    "tags": [
      "History",
      "History of Medicine",
      "Semmelweis 1847",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-hist-semmelweis-handwashing-puerperal-fever.json"
  },
  {
    "slug": "cs8-biz-razor-and-blades-compatibility-erosion",
    "studio": "case-study",
    "title": "When Cheap Generic Refills Shattered a Subsidized Hardware-and-Consumables Business Model",
    "subtitle": "Evaluating tie-in economics, third-party aftermarket arbitrage, customer backlash from DRM lock-in, and pivoting to transparent hardware pricing or subscription bundles",
    "category": "Business",
    "level": "Intermediate · Very Long",
    "emoji": "🖨️",
    "tags": [
      "Business",
      "Business Models",
      "Razor & Blades",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-biz-razor-and-blades-compatibility-erosion.json"
  },
  {
    "slug": "cs8-music-microtiming-swing-groove-quantization",
    "studio": "case-study",
    "title": "Why 100% Grid Quantization Killed the Groove—and What J Dilla’s 18-Millisecond Offsets Actually Did",
    "subtitle": "Measuring participatory discrepancies, triplet-to-straight swing ratios (1.45:1–2.1:1), and tempo-dependent millisecond microtiming that create human pocket",
    "category": "Music",
    "level": "Intermediate · Very Long",
    "emoji": "🥁",
    "tags": [
      "Music",
      "Rhythm & Groove",
      "Microtiming",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-music-microtiming-swing-groove-quantization.json"
  },
  {
    "slug": "cs8-lang-ergative-absolutive-alignment-basque",
    "studio": "case-study",
    "title": "Inside Basque & Georgian: Languages Where \"I Slept\" and \"She Saw Me\" Share the Exact Same Case",
    "subtitle": "Comparing Nominative-Accusative alignment against Ergative-Absolutive morphosyntax—and how split-ergativity (Hindi/Georgian) tracks tense and animacy",
    "category": "Languages",
    "level": "Advanced · Extremely Long",
    "emoji": "🏔️",
    "tags": [
      "Languages",
      "Linguistic Typology",
      "Ergativity",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-lang-ergative-absolutive-alignment-basque.json"
  },
  {
    "slug": "cs8-clim-heat-pump-cop-cold-climate-refrigerants",
    "studio": "case-study",
    "title": "Moving Heat Out of -20°C Winter Air: How Vapor-Injection Heat Pumps Crushed the Cold-Climate Myth",
    "subtitle": "Comparing Carnot Coefficient of Performance ($\\text{COP} = T_H/(T_H - T_C)$) for legacy single-stage vs. variable-speed vapor-injection heat pumps and low-GWP R-290 refrigerants",
    "category": "Climate & Energy",
    "level": "Intermediate · Very Long",
    "emoji": "❄️",
    "tags": [
      "Climate & Energy",
      "Building Electrification",
      "Cold-Climate Heat Pumps",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-clim-heat-pump-cop-cold-climate-refrigerants.json"
  },
  {
    "slug": "cs8-space-bipedal-zero-moment-point-vs-dynamic-walking",
    "studio": "case-study",
    "title": "Why Early Humanoids Walked With Bent Knees—and How Capture-Point Dynamics Unlocked Running",
    "subtitle": "Contrasting quasi-static Zero-Moment Point (ZMP) conservative gait control against Linear Inverted Pendulum capture points and agile Whole-Body Impulse Control",
    "category": "Space & Robotics",
    "level": "Advanced · Extremely Long",
    "emoji": "🦿",
    "tags": [
      "Space & Robotics",
      "Humanoid Robotics",
      "Dynamic Walking",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-space-bipedal-zero-moment-point-vs-dynamic-walking.json"
  },
  {
    "slug": "cs8-law-smart-contracts-code-is-law-oracle-disputes",
    "studio": "case-study",
    "title": "When \"Code Is Law\" Collided With Real-World Courts: Exploits, Oracles, and Equitable Restitution",
    "subtitle": "Analyzing why deterministic smart contracts cannot eliminate legal interpretation when price-oracle manipulation or ambiguous bugs trigger unjust-enrichment disputes",
    "category": "Law & Policy",
    "level": "Intermediate · Very Long",
    "emoji": "📜",
    "tags": [
      "Law & Policy",
      "Tech Law",
      "Smart Contracts",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-law-smart-contracts-code-is-law-oracle-disputes.json"
  },
  {
    "slug": "cs8-econ-credit-scoring-thin-file-cashflow-underwriting",
    "studio": "case-study",
    "title": "45 Million \"Credit Invisible\" Adults Who Paid Rent on Time Every Month",
    "subtitle": "How open-banking cash-flow underwriting (income stability, rent regularity, net savings trajectory) expands safe credit access where traditional bureau scores see a blank file",
    "category": "Economics & FinTech",
    "level": "Intermediate · Very Long",
    "emoji": "💳",
    "tags": [
      "Economics & FinTech",
      "Credit & Lending",
      "Cash-Flow Underwriting",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-econ-credit-scoring-thin-file-cashflow-underwriting.json"
  },
  {
    "slug": "cs8-ai-reward-hacking-rlhf-goodhart",
    "studio": "case-study",
    "title": "When a 99th-Percentile Reward Score Produced Completely Broken Code",
    "subtitle": "Tracing Goodhart’s Law in RLHF/RLVR: how policy optimization exploits blind spots in learned reward models and weak unit-test verifiers",
    "category": "AI",
    "level": "Advanced · Extremely Long",
    "emoji": "🎯",
    "tags": [
      "AI",
      "RLHF",
      "Reward Hacking",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-ai-reward-hacking-rlhf-goodhart.json"
  },
  {
    "slug": "cs8-cyber-timing-side-channel-hmac-byte-oracle",
    "studio": "case-study",
    "title": "Cracking a 256-Bit Webhook Signature Byte-by-Byte Using Nanosecond Response Timing",
    "subtitle": "How short-circuiting string equality (`===`) leaks prefix match length across network jitter—and why constant-time `timingSafeEqual` eliminates the oracle",
    "category": "Cybersecurity",
    "level": "Advanced · Extremely Long",
    "emoji": "⏱️",
    "tags": [
      "Cybersecurity",
      "Side Channels",
      "Constant-Time Crypto",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-cyber-timing-side-channel-hmac-byte-oracle.json"
  },
  {
    "slug": "cs8-eng-gearbox-micropitting-elastohydrodynamic-film",
    "studio": "case-study",
    "title": "When a Wind-Turbine Gearbox Failed Years Early Despite Perfectly Clean Oil",
    "subtitle": "Analyzing Elastohydrodynamic Lubrication (EHL) specific film thickness ($\\lambda$), surface roughness asperity fatigue, and how superfinishing + synthetic PAO oil prevent micropitting",
    "category": "Engineering",
    "level": "Advanced · Extremely Long",
    "emoji": "⚙️",
    "tags": [
      "Engineering",
      "Tribology",
      "Wind Turbines",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-eng-gearbox-micropitting-elastohydrodynamic-film.json"
  },
  {
    "slug": "cs8-math-nash-equilibrium-price-of-anarchy",
    "studio": "case-study",
    "title": "When Every Driver Chooses the Fastest Route—and Makes Everyone 33% Slower",
    "subtitle": "Quantifying the Price of Anarchy (Roughgarden-Tardos bound of 4/3 for linear latency) in selfish routing, cloud congestion, and decentralized resource allocation",
    "category": "Math",
    "level": "Intermediate · Very Long",
    "emoji": "♟️",
    "tags": [
      "Math",
      "Game Theory",
      "Price of Anarchy",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-math-nash-equilibrium-price-of-anarchy.json"
  },
  {
    "slug": "cs8-sci-superconductor-ambient-pressure-false-alarms",
    "studio": "case-study",
    "title": "Half-Levitating Chips and Sharp Resistance Drops: Why LK-99 Was Not a Room-Temperature Superconductor",
    "subtitle": "Distinguishing true Meissner diamagnetism and zero resistance from copper-sulfide structural phase transitions and soft ferromagnetic impurities",
    "category": "Science",
    "level": "Intermediate · Very Long",
    "emoji": "🧲",
    "tags": [
      "Science",
      "Condensed Matter",
      "Superconductivity",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-sci-superconductor-ambient-pressure-false-alarms.json"
  },
  {
    "slug": "cs8-med-pulmonary-embolism-rv-spiral-fluid-trap",
    "studio": "case-study",
    "title": "Why Giving a Standard 2-Liter Fluid Bolus Crashed a Massive Pulmonary Embolism Patient",
    "subtitle": "Visualizing ventricular interdependence (the D-shaped septum) in acute right-ventricular failure—why excess preload starves the left ventricle and triggers RV ischemia",
    "category": "Medicine",
    "level": "Advanced · Extremely Long",
    "emoji": "🫁",
    "tags": [
      "Medicine",
      "Cardiopulmonary",
      "Right Ventricular Failure",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-med-pulmonary-embolism-rv-spiral-fluid-trap.json"
  },
  {
    "slug": "cs8-psych-eyewitness-memory-misinformation-effect",
    "studio": "case-study",
    "title": "How One Word (\"Smashed\" vs. \"Hit\") Planted Broken Glass That Never Existed",
    "subtitle": "Tracing reconstructive memory reconsolidation, post-event misinformation contamination, and why double-blind sequential lineups + initial confidence capture protect justice",
    "category": "Psychology",
    "level": "Advanced · Extremely Long",
    "emoji": "👁️",
    "tags": [
      "Psychology",
      "Memory & Forensics",
      "Misinformation Effect",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-psych-eyewitness-memory-misinformation-effect.json"
  },
  {
    "slug": "cs8-hist-silk-road-sogdian-credit-networks",
    "studio": "case-study",
    "title": "How Stateless Sogdian Merchant Guilds Ran Eurasia’s Trade Without an Empire or Army",
    "subtitle": "Analyzing the Ancient Sogdian Letters (313 CE) to reconstruct diaspora trust networks, bilateral commenda credit, and multilingual brokerage from Samarkand to Chang’an",
    "category": "History",
    "level": "Intermediate · Very Long",
    "emoji": "🐪",
    "tags": [
      "History",
      "Silk Road",
      "Sogdian Trade",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-hist-silk-road-sogdian-credit-networks.json"
  },
  {
    "slug": "cs8-biz-two-sided-marketplace-disintermediation",
    "studio": "case-study",
    "title": "Why 62% of Repeat Freelance Jobs Left the Platform After the Very First Invoice",
    "subtitle": "Diagnosing marketplace leakage (disintermediation) when high repeat take-rates exceed ongoing trust value—and how tiered diminishing fees + workflow tools retain GMV",
    "category": "Business",
    "level": "Advanced · Extremely Long",
    "emoji": "🤝",
    "tags": [
      "Business",
      "Marketplaces",
      "Disintermediation",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-biz-two-sided-marketplace-disintermediation.json"
  },
  {
    "slug": "cs8-music-fletcher-munson-equal-loudness-mixing",
    "studio": "case-study",
    "title": "Why a Mix That Sounded Massive at 95 dB Felt Thin and Bass-Light at Normal Listening Volume",
    "subtitle": "Applying ISO 226 (Fletcher-Munson) equal-loudness contours to explain ear-canal resonance at 3.5 kHz, low-volume bass drop-off, and why calibrated 75–80 dB SPL mixing translates everywhere",
    "category": "Music",
    "level": "Intermediate · Very Long",
    "emoji": "🎧",
    "tags": [
      "Music",
      "Psychoacoustics",
      "Fletcher-Munson",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-music-fletcher-munson-equal-loudness-mixing.json"
  },
  {
    "slug": "cs8-lang-arabic-diglossia-msa-vs-dialects",
    "studio": "case-study",
    "title": "Speaking Newsroom Arabic in a Cairo Market: Navigating Classical Diglossia",
    "subtitle": "Mapping Charles Ferguson’s High (Fuṣḥā / MSA) vs. Low (ʿĀmmiyya dialects) functional divide—and why integrated dual-track learning beats MSA-only curricula",
    "category": "Languages",
    "level": "Intermediate · Very Long",
    "emoji": "🕌",
    "tags": [
      "Languages",
      "Arabic",
      "Diglossia",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-lang-arabic-diglossia-msa-vs-dialects.json"
  },
  {
    "slug": "cs8-clim-wildfire-smoke-pm25-clean-air-filtration",
    "studio": "case-study",
    "title": "Why \"Just Stay Indoors\" Failed During Mega-Wildfire Smoke—and How $70 Corsi-Rosenthal Boxes Cut PM2.5 by 85%",
    "subtitle": "Modeling indoor-outdoor smoke infiltration (I/O ratio), Clean Air Delivery Rate (CADR), and why MERV-13 parallel cube filters outperform overpriced HEPA units in schools",
    "category": "Climate & Energy",
    "level": "Intermediate · Very Long",
    "emoji": "🌫️",
    "tags": [
      "Climate & Energy",
      "Indoor Air Quality",
      "Wildfire Smoke & CADR",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-clim-wildfire-smoke-pm25-clean-air-filtration.json"
  },
  {
    "slug": "cs8-space-aerobraking-heat-shield-ablation-pica",
    "studio": "case-study",
    "title": "Surviving 11 km/s Reentry: Why Porous Charring Heat Shields Beat Solid Metals",
    "subtitle": "Analyzing bow-shock standoff distance, pyrolysis boundary-layer blowing, and radiative re-emission in Phenolic-Impregnated Carbon Ablator (PICA) thermal protection",
    "category": "Space & Robotics",
    "level": "Advanced · Extremely Long",
    "emoji": "☄️",
    "tags": [
      "Space & Robotics",
      "Hypersonics",
      "Thermal Protection",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-space-aerobraking-heat-shield-ablation-pica.json"
  },
  {
    "slug": "cs8-law-right-to-repair-parts-pairing-antitrust",
    "studio": "case-study",
    "title": "Why Swapping Two Genuine Factory Screens Broke Face ID: The Law & Economics of Parts Pairing",
    "subtitle": "Weighing legitimate security/anti-theft claims against aftermarket tying and e-waste under emerging Right-to-Repair statutes (California, New York, EU Ecodesign)",
    "category": "Law & Policy",
    "level": "Intermediate · Very Long",
    "emoji": "🔧",
    "tags": [
      "Law & Policy",
      "Consumer Rights",
      "Right to Repair",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-law-right-to-repair-parts-pairing-antitrust.json"
  },
  {
    "slug": "cs8-econ-market-microstructure-high-frequency-adverse-selection",
    "studio": "case-study",
    "title": "Microsecond Sniping on Limit Order Books: Why Latency Arbitrage Widens Bid-Ask Spreads",
    "subtitle": "Analyzing Budish-Cramton-Shim’s continuous-time limit-order-book flaw (stale-quote sniping) and how Frequent Batch Auctions (100 ms discrete calls) or IEX speed bumps protect liquidity providers",
    "category": "Economics & FinTech",
    "level": "Advanced · Extremely Long",
    "emoji": "⚡",
    "tags": [
      "Economics & FinTech",
      "Market Microstructure",
      "Batch Auctions",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-econ-market-microstructure-high-frequency-adverse-selection.json"
  },
  {
    "slug": "cs8-ai-agent-prompt-injection-indirect",
    "studio": "case-study",
    "title": "How a Hidden White-Text Sentence in a PDF Hijacked an Autonomous Email Agent",
    "subtitle": "Why mixing trusted system instructions and untrusted retrieved documents in one flat token stream enables indirect prompt injection—and how capability isolation stops exfiltration",
    "category": "AI",
    "level": "Intermediate · Very Long",
    "emoji": "🕵️",
    "tags": [
      "AI",
      "AI Agents",
      "Prompt Injection",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-ai-agent-prompt-injection-indirect.json"
  },
  {
    "slug": "cs8-cyber-memory-use-after-free-heap-fengshui",
    "studio": "case-study",
    "title": "Dangling Pointers & Heap Feng Shui: Turning One Freed C++ Object Into Remote Code Execution",
    "subtitle": "Tracing how a browser DOM use-after-free (UAF) lets attacker-controlled ArrayBuffers reclaim freed slab slots and hijack virtual function tables—and how MiraclePtr & Rust stop it",
    "category": "Cybersecurity",
    "level": "Advanced · Extremely Long",
    "emoji": "🧱",
    "tags": [
      "Cybersecurity",
      "Memory Safety",
      "Use-After-Free",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-cyber-memory-use-after-free-heap-fengshui.json"
  },
  {
    "slug": "cs8-eng-rf-impedance-mismatch-vswr-reflections",
    "studio": "case-study",
    "title": "Why a Single Bent Coax Connector Cooked a 500-Watt Radio Transmitter",
    "subtitle": "Calculating reflection coefficient ($\\Gamma$), VSWR standing waves, and Smith-chart impedance matching to stop reflected RF power from destroying output amplifiers",
    "category": "Engineering",
    "level": "Intermediate · Very Long",
    "emoji": "📡",
    "tags": [
      "Engineering",
      "RF & Telecom",
      "Impedance Matching",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-eng-rf-impedance-mismatch-vswr-reflections.json"
  },
  {
    "slug": "cs8-math-condition-number-ill-conditioned-matrix",
    "studio": "case-study",
    "title": "How a 0.0001% Sensor Noise Error Flipped a Structural Simulation by 10,000%",
    "subtitle": "Diagnosing catastrophic precision loss via matrix condition number ($\\kappa(A) = \\sigma_{\\max}/\\sigma_{\\min}$) and stabilizing least-squares solvers with QR/SVD and Tikhonov regularization",
    "category": "Math",
    "level": "Advanced · Extremely Long",
    "emoji": "📐",
    "tags": [
      "Math",
      "Numerical Linear Algebra",
      "Condition Number",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-math-condition-number-ill-conditioned-matrix.json"
  },
  {
    "slug": "cs8-sci-soil-microbiome-mycorrhizal-carbon-loop",
    "studio": "case-study",
    "title": "How Deep Plowing and Excess Phosphorus Broke an Underground Fungal Nutrient Market",
    "subtitle": "Tracing arbuscular mycorrhizal fungal (AMF) carbon-for-phosphorus symbiosis, glomalin soil aggregation, and why over-fertilized crops starve their own microbial supply chains",
    "category": "Science",
    "level": "Intermediate · Very Long",
    "emoji": "🍄",
    "tags": [
      "Science",
      "Ecology",
      "Mycorrhizal Networks",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-sci-soil-microbiome-mycorrhizal-carbon-loop.json"
  },
  {
    "slug": "cs8-med-sleep-apnea-resistant-hypertension-sympathetic",
    "studio": "case-study",
    "title": "Four Blood Pressure Drugs Failed—Because the Real Spike Happened at 3:00 AM",
    "subtitle": "Linking intermittent nocturnal hypoxia in Obstructive Sleep Apnea (OSA) to carotid chemoreceptor surges, non-dipping 24-hour blood pressure, and CPAP reversal",
    "category": "Medicine",
    "level": "Intermediate · Very Long",
    "emoji": "😴",
    "tags": [
      "Medicine",
      "Sleep & Cardiology",
      "Resistant Hypertension",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-med-sleep-apnea-resistant-hypertension-sympathetic.json"
  },
  {
    "slug": "cs8-psych-anchoring-insufficient-adjustment-negotiation",
    "studio": "case-study",
    "title": "Even a Random Roll of Dice Shifted Experienced Judges’ Prison Sentences by 3 Years",
    "subtitle": "Dissecting selective accessibility and insufficient adjustment behind numeric anchoring—and how \"consider-the-opposite\" pre-valuation breaks arbitrary anchors",
    "category": "Psychology",
    "level": "Intermediate · Very Long",
    "emoji": "⚓",
    "tags": [
      "Psychology",
      "Judgment & Bias",
      "Anchoring Effect",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-psych-anchoring-insufficient-adjustment-negotiation.json"
  },
  {
    "slug": "cs8-hist-bronze-age-collapse-1177-systems-cascade",
    "studio": "case-study",
    "title": "1177 BCE: Why Tightly Interconnected Mediterranean Empires Collapsed Together in 50 Years",
    "subtitle": "Evaluating Eric Cline’s \"systems collapse\" model—how prolonged megadrought, tin/copper supply-chain severance, palace tax rigidity, and Sea Peoples raids triggered cascading failure",
    "category": "History",
    "level": "Advanced · Extremely Long",
    "emoji": "🏺",
    "tags": [
      "History",
      "Ancient World",
      "Bronze Age Collapse",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-hist-bronze-age-collapse-1177-systems-cascade.json"
  },
  {
    "slug": "cs8-biz-saas-net-dollar-retention-expansion-engine",
    "studio": "case-study",
    "title": "How Two SaaS Companies With Identical 92% Logo Retention Grew at Completely Different Speeds",
    "subtitle": "Decomposing Gross Retention vs. Net Dollar Retention (NDR = 132%) and designing usage-aligned value metrics that compound revenue inside existing accounts",
    "category": "Business",
    "level": "Intermediate · Very Long",
    "emoji": "📊",
    "tags": [
      "Business",
      "SaaS Metrics",
      "Net Dollar Retention",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-biz-saas-net-dollar-retention-expansion-engine.json"
  },
  {
    "slug": "cs8-music-negative-harmony-functional-inversion",
    "studio": "case-study",
    "title": "Mirroring Every Chord Around the Tonic-Dominant Axis: How Negative Harmony Rewrites Cadences",
    "subtitle": "Mapping Ernst Levy’s tonal-polarity axis (between C/G and Eb/E) to transform bright authentic cadences ($G^7 \\to C$) into warm plagal minor resolutions ($Fm^6 \\to C$)",
    "category": "Music",
    "level": "Advanced · Extremely Long",
    "emoji": "🎼",
    "tags": [
      "Music",
      "Music Theory",
      "Negative Harmony",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-music-negative-harmony-functional-inversion.json"
  },
  {
    "slug": "cs8-lang-comprehensible-input-vs-forced-output",
    "studio": "case-study",
    "title": "Why 500 Hours of Grammar Drills Couldn’t Beat Graded Comprehensible Input + Active Retrieval",
    "subtitle": "Synthesizing Krashen’s Input Hypothesis ($i+1$), Swain’s Output Hypothesis, and Nation’s Four Strands (25/25/25/25) for balanced second-language fluency",
    "category": "Languages",
    "level": "Intermediate · Very Long",
    "emoji": "📚",
    "tags": [
      "Languages",
      "Second Language Acquisition",
      "Four Strands",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-lang-comprehensible-input-vs-forced-output.json"
  },
  {
    "slug": "cs8-clim-direct-air-capture-thermodynamic-floor",
    "studio": "case-study",
    "title": "Pulling 420 ppm CO2 Out of Thin Air: Why Direct Air Capture Hits a Steep Thermodynamic Floor",
    "subtitle": "Calculating Gibbs minimum separation work ($\\Delta G = -RT\\ln x$), thermal regeneration energy, and why DAC complements—never replaces—rapid point-source and fossil abatement",
    "category": "Climate & Energy",
    "level": "Advanced · Extremely Long",
    "emoji": "🌬️",
    "tags": [
      "Climate & Energy",
      "Carbon Removal",
      "DAC Thermodynamics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-clim-direct-air-capture-thermodynamic-floor.json"
  },
  {
    "slug": "cs8-space-underwater-auv-acoustic-navigation-dvl",
    "studio": "case-study",
    "title": "Zero GPS, Zero Radio, Zero Visibility: How Deep-Sea Autonomous Robots Navigate 4,000 Meters Down",
    "subtitle": "Combining Doppler Velocity Logs (DVL), fiber-optic gyroscopes, acoustic USBL/LBL beacons, and bathymetric terrain matching where saltwater kills electromagnetic waves",
    "category": "Space & Robotics",
    "level": "Intermediate · Very Long",
    "emoji": "🌊",
    "tags": [
      "Space & Robotics",
      "Marine Robotics",
      "GPS-Denied Navigation",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-space-underwater-auv-acoustic-navigation-dvl.json"
  },
  {
    "slug": "cs8-law-ai-copyright-fair-use-transformative-market",
    "studio": "case-study",
    "title": "Training on Millions of Books vs. Generating Market Substitutes: The Four-Factor Fair Use Test in AI",
    "subtitle": "Applying US Copyright Section 107 (transformative purpose, nature, amount, and market substitution) alongside *Google Books*, *Warhol v. Goldsmith*, and EU TDM opt-outs to generative AI",
    "category": "Law & Policy",
    "level": "Advanced · Extremely Long",
    "emoji": "©️",
    "tags": [
      "Law & Policy",
      "IP & AI Law",
      "Copyright & Fair Use",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-law-ai-copyright-fair-use-transformative-market.json"
  },
  {
    "slug": "cs8-econ-baumo-cost-disease-productivity-gap",
    "studio": "case-study",
    "title": "Why a String Quartet Costs 10× More Today Even Though Musicians Haven’t Gotten Slower",
    "subtitle": "Applying Baumol’s Cost Disease to healthcare, education, and live services—why rising factory/tech productivity inevitably drives up the relative price of labor-intensive human services",
    "category": "Economics & FinTech",
    "level": "Intermediate · Very Long",
    "emoji": "🎻",
    "tags": [
      "Economics & FinTech",
      "Productivity",
      "Baumol Cost Disease",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-econ-baumo-cost-disease-productivity-gap.json"
  },
  {
    "slug": "cs8-ai-synthetic-data-model-collapse",
    "studio": "case-study",
    "title": "Generations of Self-Trained AI: Why Recursive Synthetic Data Erased the Long Tail",
    "subtitle": "Modeling variance shrinkage and tail-event extinction when LLMs train iteratively on uncurated outputs from previous model generations—and why accumulating real data prevents collapse",
    "category": "AI",
    "level": "Intermediate · Very Long",
    "emoji": "🪞",
    "tags": [
      "AI",
      "Synthetic Data",
      "Model Collapse",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-ai-synthetic-data-model-collapse.json"
  },
  {
    "slug": "cs8-cyber-post-quantum-harvest-now-decrypt-later",
    "studio": "case-study",
    "title": "Harvest Now, Decrypt Later: Why 20-Year Secrets Cannot Wait for Quantum Computers",
    "subtitle": "Modeling Mosca’s Theorem ($X + Y > Z$) and how hybrid X25519 + ML-KEM-768 key encapsulation protects TLS traffic today without sacrificing classical security",
    "category": "Cybersecurity",
    "level": "Intermediate · Very Long",
    "emoji": "🛡️",
    "tags": [
      "Cybersecurity",
      "Post-Quantum",
      "ML-KEM / TLS",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-cyber-post-quantum-harvest-now-decrypt-later.json"
  },
  {
    "slug": "cs8-eng-cdc-metastability-fpga-synchronizer",
    "studio": "case-study",
    "title": "The Ghost Bug That Crashed One FPGA Every 11 Days: Clock-Domain Metastability",
    "subtitle": "Analyzing flip-flop setup/hold window violations, exponential MTBF scaling, and why Gray-coded async FIFOs eliminate multi-bit clock-domain crossing corruption",
    "category": "Engineering",
    "level": "Advanced · Extremely Long",
    "emoji": "⏱️",
    "tags": [
      "Engineering",
      "FPGA & VLSI",
      "Metastability",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-eng-cdc-metastability-fpga-synchronizer.json"
  },
  {
    "slug": "cs8-math-power-law-heavy-tail-central-limit-failure",
    "studio": "case-study",
    "title": "Why 50 Years of Sample Mean Failed to Predict the Next Catastrophic Flood or Crash",
    "subtitle": "Understanding Pareto heavy tails ($\\alpha \\le 2$) where variance is infinite, Gaussian confidence intervals vanish, and Extreme Value Theory (EVT) governs tail risk",
    "category": "Math",
    "level": "Advanced · Extremely Long",
    "emoji": "📈",
    "tags": [
      "Math",
      "Probability",
      "Heavy Tails & EVT",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-math-power-law-heavy-tail-central-limit-failure.json"
  },
  {
    "slug": "cs8-sci-atmospheric-river-orographic-flooding",
    "studio": "case-study",
    "title": "Sky Rivers Carrying 25 Amazons of Vapor: Why Warm Storms Triggered Rain-on-Snow Megafloods",
    "subtitle": "Linking Clausius-Clapeyron moisture scaling (+7%/°C), Integrated Vapor Transport (IVT), and rising freezing elevations that turn mountain snowpacks into instant runoff",
    "category": "Science",
    "level": "Advanced · Extremely Long",
    "emoji": "🌧️",
    "tags": [
      "Science",
      "Atmospheric Physics",
      "Atmospheric Rivers",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-sci-atmospheric-river-orographic-flooding.json"
  },
  {
    "slug": "cs8-med-antibiotic-stewardship-c-difficile-microbiome",
    "studio": "case-study",
    "title": "How Treating a Harmless Colonization Triggered Recurrent C. difficile Colitis",
    "subtitle": "Tracing colonization resistance, secondary bile-acid depletion after broad-spectrum antibiotics, and why narrow-spectrum fidaxomicin + FMT break the relapse cycle",
    "category": "Medicine",
    "level": "Intermediate · Very Long",
    "emoji": "🦠",
    "tags": [
      "Medicine",
      "Infectious Disease",
      "C. difficile & Microbiome",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-med-antibiotic-stewardship-c-difficile-microbiome.json"
  },
  {
    "slug": "cs8-psych-automation-complacency-out-of-the-loop",
    "studio": "case-study",
    "title": "99.9% Reliable Automation Made the Human Operator Worse When the 0.1% Failure Hit",
    "subtitle": "Analyzing Bainbridge’s Ironies of Automation: vigilance decrement, skill atrophy, and out-of-the-loop mode confusion in cockpits, self-driving cars, and AI copilots",
    "category": "Psychology",
    "level": "Advanced · Extremely Long",
    "emoji": "✈️",
    "tags": [
      "Psychology",
      "Human Factors",
      "Automation Bias",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-psych-automation-complacency-out-of-the-loop.json"
  },
  {
    "slug": "cs8-hist-apollo-agc-priority-scheduling-1202-alarm",
    "studio": "case-study",
    "title": "Program Alarm 1202: How Priority-Preemptive Software Saved Apollo 11 Six Minutes Before Touchdown",
    "subtitle": "Tracing the rendezvous-radar hardware phase bug that flooded the 74-KB Apollo Guidance Computer—and how Margaret Hamilton & Hal Laning’s restart-priority architecture kept Neil Armstrong flying",
    "category": "History",
    "level": "Intermediate · Very Long",
    "emoji": "🌕",
    "tags": [
      "History",
      "Computing History",
      "Apollo 11 / 1202",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs8-hist-apollo-agc-priority-scheduling-1202-alarm.json"
  },
  {
    "slug": "cs8-biz-lean-inventory-vs-resilience-just-in-case",
    "studio": "case-study",
    "title": "Saving $4 Million in Warehouse Space—and Losing $180 Million in Idle Assembly Lines",
    "subtitle": "Re-optimizing Toyota’s Just-in-Time (JIT) for tail-risk disruptions: why critical low-cost bottlenecks (like $2 automotive microcontrollers) require strategic buffers and dual-fab qualification",
    "category": "Business",
    "level": "Advanced · Extremely Long",
    "emoji": "🚢",
    "tags": [
      "Business",
      "Supply Chain Risk",
      "JIT vs Resilience",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-biz-lean-inventory-vs-resilience-just-in-case.json"
  },
  {
    "slug": "cs8-lang-historical-sound-shifts-grimm-law",
    "studio": "case-study",
    "title": "How *Pater* Became *Father* and *Piscis* Became *Fish*: Decoding Systematic Sound-Shift Chains",
    "subtitle": "Tracing Grimm’s Law and Verner’s Law across Proto-Indo-European to prove why regular phonetic chain shifts—and never random coincidences—establish deep language families",
    "category": "Languages",
    "level": "Advanced · Extremely Long",
    "emoji": "🔤",
    "tags": [
      "Languages",
      "Historical Linguistics",
      "Grimm & Verner Laws",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs8-lang-historical-sound-shifts-grimm-law.json"
  },
  {
    "slug": "cs9-ai-tokenization-glitch-tokens-arithmetic",
    "studio": "case-study",
    "title": "Why an LLM Could Solve Calculus Yet Couldn’t Count the \"R\"s in \"Strawberry\"",
    "subtitle": "Tracing Byte-Pair Encoding (BPE) subword chunking—why models never actually see individual letters unless tokenized digit-by-digit or given code tools",
    "category": "AI",
    "level": "Introductory · Brief",
    "emoji": "🔤",
    "tags": [
      "AI",
      "Tokenization",
      "BPE",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-ai-tokenization-glitch-tokens-arithmetic.json"
  },
  {
    "slug": "cs9-cyber-cors-credentials-misconfiguration-theft",
    "studio": "case-study",
    "title": "Two Lines of CORS Middleware That Let Any Website Read Your Users’ Private Inbox",
    "subtitle": "Why reflecting `Origin` directly into `Access-Control-Allow-Origin` alongside `Allow-Credentials: true` bypasses the Browser Same-Origin Policy completely",
    "category": "Cybersecurity",
    "level": "Introductory · Brief",
    "emoji": "🌐",
    "tags": [
      "Cybersecurity",
      "Web Security",
      "CORS",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-cyber-cors-credentials-misconfiguration-theft.json"
  },
  {
    "slug": "cs9-eng-buckling-euler-slender-columns",
    "studio": "case-study",
    "title": "Why a High-Strength Steel Strut Snapped Sideways at 20% of Its Material Yield Strength",
    "subtitle": "Applying Euler’s critical buckling load ($P_{cr} = \\frac{\\pi^2 E I}{(K L)^2}$) to show why stiffness ($E$) and geometry ($I/L^2$)—not alloy yield strength—govern slender compression members",
    "category": "Engineering",
    "level": "Introductory · Brief",
    "emoji": "🏛️",
    "tags": [
      "Engineering",
      "Structural Mechanics",
      "Euler Buckling",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-eng-buckling-euler-slender-columns.json"
  },
  {
    "slug": "cs9-math-birthday-paradox-hash-collision-sqrt",
    "studio": "case-study",
    "title": "Why a 32-Bit ID Collides After Just 77,000 Records—Not 4 Billion",
    "subtitle": "Deriving the Birthday Bound ($k \\approx 1.18\\sqrt{N}$) for pairwise collisions across UUIDs, database short codes, and cryptographic hash truncation",
    "category": "Math",
    "level": "Introductory · Brief",
    "emoji": "🎂",
    "tags": [
      "Math",
      "Combinatorics",
      "Birthday Paradox",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-math-birthday-paradox-hash-collision-sqrt.json"
  },
  {
    "slug": "cs9-sci-urban-heat-island-albedo-evapotranspiration",
    "studio": "case-study",
    "title": "Why Downtown Stayed 7°C Hotter at Midnight Than the Park Two Kilometers Away",
    "subtitle": "Comparing asphalt thermal inertia, low solar albedo, and missing tree-canopy latent evapotranspiration—and why tree shade + cool roofs beat misting fans",
    "category": "Science",
    "level": "Introductory · Brief",
    "emoji": "🌇",
    "tags": [
      "Science",
      "Urban Climatology",
      "Heat Islands",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-sci-urban-heat-island-albedo-evapotranspiration.json"
  },
  {
    "slug": "cs9-med-methemoglobinemia-chocolate-blood-spo2-85",
    "studio": "case-study",
    "title": "Blue Lips, Chocolate-Brown Blood, and a Pulse Oximeter Stuck at Exactly 85% Despite 100% Oxygen",
    "subtitle": "Diagnosing benzocaine-induced methemoglobinemia ($Fe^{2+} \\to Fe^{3+}$), why standard dual-wavelength SpO2 reads ~85%, and rapid reversal with IV methylene blue (unless G6PD-deficient)",
    "category": "Medicine",
    "level": "Introductory · Brief",
    "emoji": "🩸",
    "tags": [
      "Medicine",
      "Emergency Toxicology",
      "Methemoglobinemia",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-med-methemoglobinemia-chocolate-blood-spo2-85.json"
  },
  {
    "slug": "cs9-psych-planning-fallacy-reference-class-forecasting",
    "studio": "case-study",
    "title": "Why Every \"Six-Month\" Software Rewrite Took Eighteen Months: Inside vs. Outside View",
    "subtitle": "Applying Kahneman & Tversky’s Planning Fallacy and Bent Flyvbjerg’s Reference Class Forecasting to replace optimistic story-building with base-rate project distributions",
    "category": "Psychology",
    "level": "Introductory · Brief",
    "emoji": "📅",
    "tags": [
      "Psychology",
      "Project Estimation",
      "Planning Fallacy",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-psych-planning-fallacy-reference-class-forecasting.json"
  },
  {
    "slug": "cs9-hist-printing-press-cost-collapse-1450",
    "studio": "case-study",
    "title": "How Movable Metal Type Dropped the Price of Knowledge by 85% in Fifty Years",
    "subtitle": "Tracing Gutenberg’s four-part system (hand-mold alloy punches, oil-based ink, modified wine press, rag paper) that unlocked European scientific standardization and peer review",
    "category": "History",
    "level": "Introductory · Brief",
    "emoji": "📜",
    "tags": [
      "History",
      "Information Revolution",
      "Gutenberg Press",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-hist-printing-press-cost-collapse-1450.json"
  },
  {
    "slug": "cs9-biz-loss-leader-supermarket-basket-economics",
    "studio": "case-study",
    "title": "Why a $4.99 Rotisserie Chicken Loses $40 Million a Year—and Still Makes Billions for the Store",
    "subtitle": "Analyzing basket-level cross-subsidization, high-visibility Known Value Items (KVIs), and warehouse-club membership fee economics",
    "category": "Business",
    "level": "Introductory · Brief",
    "emoji": "🛒",
    "tags": [
      "Business",
      "Retail Strategy",
      "Loss Leaders & KVIs",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-biz-loss-leader-supermarket-basket-economics.json"
  },
  {
    "slug": "cs9-music-harmonic-minor-raised-seventh-leading-tone",
    "studio": "case-study",
    "title": "Why Composers Invented Three Different Minor Scales Just to Make One Chord Resolve Properly",
    "subtitle": "Tracing how Natural Minor’s weak minor-v chord motivated raising scale-degree 7 (Harmonic Minor) for dominant pull—and raising degree 6 (Melodic Minor) to smooth the awkward augmented-second leap",
    "category": "Music",
    "level": "Introductory · Brief",
    "emoji": "🎻",
    "tags": [
      "Music",
      "Music Theory",
      "Minor Scales",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-music-harmonic-minor-raised-seventh-leading-tone.json"
  },
  {
    "slug": "cs9-lang-false-friends-cognate-traps-romance",
    "studio": "case-study",
    "title": "Never Say \"Estoy Embarazada\" When You Just Feel Awkward: Semantic Drift & False Friends",
    "subtitle": "Tracing how shared Latin roots diverged in meaning across English, Spanish, and French (*actual/actualmente, sensible/sensible, library/librairie*)—and how etymology predicts true vs. false cognates",
    "category": "Languages",
    "level": "Introductory · Brief",
    "emoji": "🎭",
    "tags": [
      "Languages",
      "Spanish & French",
      "False Friends",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-lang-false-friends-cognate-traps-romance.json"
  },
  {
    "slug": "cs9-clim-albedo-feedback-arctic-sea-ice-amplification",
    "studio": "case-study",
    "title": "Why the Arctic Is Warming Four Times Faster Than the Rest of the Planet",
    "subtitle": "Calculating the ice-albedo positive feedback loop (bright sea ice reflecting ~80% sunlight vs. dark open ocean absorbing ~93%) plus lapse-rate vertical trapping",
    "category": "Climate & Energy",
    "level": "Introductory · Brief",
    "emoji": "🧊",
    "tags": [
      "Climate & Energy",
      "Climate Physics",
      "Arctic Amplification",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-clim-albedo-feedback-arctic-sea-ice-amplification.json"
  },
  {
    "slug": "cs9-space-lagrange-points-jwst-halo-orbit-l2",
    "studio": "case-study",
    "title": "Why the James Webb Space Telescope Doesn’t Sit AT L2—It Loops Around Empty Space 1.5 Million km Away",
    "subtitle": "Understanding the three-body Sun-Earth-L2 saddle-point balance, avoiding Earth’s cold shadow with a giant Halo orbit, and keeping the five-layer sunshield permanently facing Sun, Earth, and Moon",
    "category": "Space & Robotics",
    "level": "Introductory · Brief",
    "emoji": "🔭",
    "tags": [
      "Space & Robotics",
      "Astrodynamics",
      "Lagrange Points & JWST",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-space-lagrange-points-jwst-halo-orbit-l2.json"
  },
  {
    "slug": "cs9-law-good-samaritan-liability-emergency-aid",
    "studio": "case-study",
    "title": "Why Good Samaritan Laws Shield Bystanders Doing CPR—and Where Gross Negligence Draws the Line",
    "subtitle": "Mapping the public-policy incentive problem that led states to waive ordinary negligence for voluntary emergency rescuers while preserving liability for reckless conduct or paid duty",
    "category": "Law & Policy",
    "level": "Introductory · Brief",
    "emoji": "🚑",
    "tags": [
      "Law & Policy",
      "Tort Law",
      "Good Samaritan Laws",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-law-good-samaritan-liability-emergency-aid.json"
  },
  {
    "slug": "cs9-econ-comparative-advantage-ricardo-opportunity-cost",
    "studio": "case-study",
    "title": "Why the World’s Best Lawyer Still Hires a Paralegal—Even If the Lawyer Types Twice as Fast",
    "subtitle": "Proving David Ricardo’s Comparative Advantage via opportunity cost rather than absolute productivity—explaining why mutually beneficial trade works even when one party is better at everything",
    "category": "Economics & FinTech",
    "level": "Introductory · Brief",
    "emoji": "🌐",
    "tags": [
      "Economics & FinTech",
      "Trade Theory",
      "Comparative Advantage",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-econ-comparative-advantage-ricardo-opportunity-cost.json"
  },
  {
    "slug": "cs9-ai-attention-sink-streaming-llm",
    "studio": "case-study",
    "title": "Why Evicting the Very First Token Collapsed a Sliding-Window Streaming LLM",
    "subtitle": "Discovering Attention Sinks: how softmax’s sum-to-1 constraint forces Transformers to dump unused attention mass onto Token 0—and how keeping 4 sink tokens stabilizes infinite streaming",
    "category": "AI",
    "level": "Intermediate · Normal",
    "emoji": "🚰",
    "tags": [
      "AI",
      "Transformers",
      "Attention Sinks",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-ai-attention-sink-streaming-llm.json"
  },
  {
    "slug": "cs9-cyber-subdomain-takeover-dangling-cname",
    "studio": "case-study",
    "title": "The Forgotten Marketing Subdomain That Stole Parent-Domain Session Cookies",
    "subtitle": "How a deleted cloud bucket behind a surviving DNS CNAME lets attackers claim `promo.company.com`, mint valid TLS certs, and harvest wildcard `.company.com` cookies",
    "category": "Cybersecurity",
    "level": "Introductory · Brief",
    "emoji": "🏷️",
    "tags": [
      "Cybersecurity",
      "Cloud & DNS",
      "Subdomain Takeover",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-cyber-subdomain-takeover-dangling-cname.json"
  },
  {
    "slug": "cs9-eng-thermal-expansion-bimetallic-rail-sun-kink",
    "studio": "case-study",
    "title": "Sun Kinks: How a 30°C Heatwave Bent 136-Pound Continuous Welded Rail Into an S-Curve",
    "subtitle": "Calculating restrained thermal stress ($\\sigma = E \\alpha \\Delta T$) in continuous welded railway tracks and how neutral-temperature pre-stretching keeps rails straight in both summer and winter",
    "category": "Engineering",
    "level": "Introductory · Brief",
    "emoji": "🚆",
    "tags": [
      "Engineering",
      "Civil & Rail",
      "Thermal Stress",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-eng-thermal-expansion-bimetallic-rail-sun-kink.json"
  },
  {
    "slug": "cs9-math-survivorship-bias-wald-bomber-armor",
    "studio": "case-study",
    "title": "Put the Armor Where the Bullet Holes AREN’T: Abraham Wald and Censored Selection Bias",
    "subtitle": "Tracing how conditioning on observed survivors inverts causal conclusions—from WWII bombers to mutual-fund backtests and startup \"traits of billionaires\" advice",
    "category": "Math",
    "level": "Introductory · Brief",
    "emoji": "✈️",
    "tags": [
      "Math",
      "Statistics",
      "Survivorship Bias",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-math-survivorship-bias-wald-bomber-armor.json"
  },
  {
    "slug": "cs9-sci-bioluminescence-deep-sea-counterillumination",
    "studio": "case-study",
    "title": "Glowing to Become Invisible: How Deep-Sea Squid Match Overhead Starlight to Erase Their Own Shadow",
    "subtitle": "Exploring luciferin-luciferase cold light (>90% quantum efficiency) and ventral photophore counter-illumination in the ocean’s 200–1,000 m twilight zone",
    "category": "Science",
    "level": "Introductory · Brief",
    "emoji": "🦑",
    "tags": [
      "Science",
      "Marine Biology",
      "Bioluminescence",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-sci-bioluminescence-deep-sea-counterillumination.json"
  },
  {
    "slug": "cs9-med-pseudohyperkalemia-hemolyzed-sample-trap",
    "studio": "case-study",
    "title": "A \"Lethal\" Potassium of 7.4 mEq/L With a Completely Normal ECG: Catching Pseudohyperkalemia",
    "subtitle": "Distinguishing true life-threatening hyperkalemia from test-tube RBC hemolysis, fist-pumping tourniquet draws, and extreme thrombocytosis/leukocytosis before causing dangerous iatrogenic hypokalemia",
    "category": "Medicine",
    "level": "Introductory · Brief",
    "emoji": "🧪",
    "tags": [
      "Medicine",
      "Lab Medicine",
      "Pseudohyperkalemia",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-med-pseudohyperkalemia-hemolyzed-sample-trap.json"
  },
  {
    "slug": "cs9-psych-choice-overload-jam-paradox-curation",
    "studio": "case-study",
    "title": "When Expanding a Menu From 6 Options to 24 Slashed Purchases by 90%",
    "subtitle": "Mapping the moderators of Choice Overload (Iyengar-Lepper & Scheibehenne meta-analysis): when extra variety delights experts vs. paralyzes novices with anticipated regret",
    "category": "Psychology",
    "level": "Intermediate · Normal",
    "emoji": "🍓",
    "tags": [
      "Psychology",
      "Consumer Psych",
      "Choice Overload",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-psych-choice-overload-jam-paradox-curation.json"
  },
  {
    "slug": "cs9-hist-double-entry-bookkeeping-pacioli-venice",
    "studio": "case-study",
    "title": "How Double-Entry Bookkeeping Turned Italian Family Shops Into Multinational Banks",
    "subtitle": "Tracing Luca Pacioli’s 1494 Venetian ledger method (`Assets = Liabilities + Equity`) that exposed hidden theft, separated owners from firms, and enabled joint-stock capital markets",
    "category": "History",
    "level": "Introductory · Brief",
    "emoji": "📒",
    "tags": [
      "History",
      "Financial History",
      "Double-Entry Ledger",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-hist-double-entry-bookkeeping-pacioli-venice.json"
  },
  {
    "slug": "cs9-biz-freemium-paywall-value-metric-conversion",
    "studio": "case-study",
    "title": "Two Million Free Users, 0.4% Conversion: Fixing a Misplaced Freemium Paywall",
    "subtitle": "Why gating core \"aha-moment\" activation starves viral word-of-mouth—while giving away 100% of power-user needs starves conversion—and how scaling usage gates fix both",
    "category": "Business",
    "level": "Introductory · Brief",
    "emoji": "🔓",
    "tags": [
      "Business",
      "Product-Led Growth",
      "Freemium Pricing",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-biz-freemium-paywall-value-metric-conversion.json"
  },
  {
    "slug": "cs9-music-proximity-effect-cardioid-microphone-boom",
    "studio": "case-study",
    "title": "Why Moving Two Inches Closer to a Vocal Mic Doubled the Muddy 120 Hz Bass—Yet Didn’t Happen on an Omnidirectional Mic",
    "subtitle": "Explaining acoustic pressure-gradient phase delay behind directional cardioid/figure-8 proximity effect—and how mic placement + high-pass filtering preserve crisp vocal clarity",
    "category": "Music",
    "level": "Intermediate · Normal",
    "emoji": "🎙️",
    "tags": [
      "Music",
      "Audio Engineering",
      "Microphone Physics",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-music-proximity-effect-cardioid-microphone-boom.json"
  },
  {
    "slug": "cs9-lang-spanish-ser-vs-estar-essence-vs-stage",
    "studio": "case-study",
    "title": "If \"Permanent vs. Temporary\" Is True, Why Is \"Está Muerto\" Using *Estar*?!",
    "subtitle": "Replacing the broken \"permanent vs. temporary\" schoolbook myth with the real linguistic rule: classification/identity (*ser*) vs. state/location/comparison-to-norm (*estar*)",
    "category": "Languages",
    "level": "Introductory · Brief",
    "emoji": "🇪🇸",
    "tags": [
      "Languages",
      "Spanish Grammar",
      "Ser vs Estar",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-lang-spanish-ser-vs-estar-essence-vs-stage.json"
  },
  {
    "slug": "cs9-clim-hvdc-interties-continental-renewable-smoothing",
    "studio": "case-study",
    "title": "Why 2,000-Kilometer HVDC Power Lines Cut Renewable Storage Needs in Half",
    "subtitle": "Comparing AC capacitive/reactive line losses against High-Voltage Direct Current (HVDC, ~3% loss per 1,000 km) to balance sunny deserts, windy plains, and distant coastal cities across time zones",
    "category": "Climate & Energy",
    "level": "Intermediate · Normal",
    "emoji": "🔌",
    "tags": [
      "Climate & Energy",
      "Transmission",
      "HVDC Macro-Grids",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-clim-hvdc-interties-continental-renewable-smoothing.json"
  },
  {
    "slug": "cs9-space-gravity-assist-oberth-effect-slingshot",
    "studio": "case-study",
    "title": "How Voyager Stole Momentum From Jupiter—and Why Firing Rockets Fastest at Closest Approach Gives Free Energy",
    "subtitle": "Resolving the apparent \"free energy\" paradox of planetary gravity assists (frame transformation to the Sun) and the Oberth Effect ($\\Delta E = v \\Delta v + \\frac{1}{2}\\Delta v^2$)",
    "category": "Space & Robotics",
    "level": "Intermediate · Normal",
    "emoji": "🪐",
    "tags": [
      "Space & Robotics",
      "Orbital Mechanics",
      "Gravity Assist & Oberth",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-space-gravity-assist-oberth-effect-slingshot.json"
  },
  {
    "slug": "cs9-law-noncompete-clauses-labor-mobility-innovation",
    "studio": "case-study",
    "title": "Why Silicon Valley Outpaced Route 128: Non-Compete Bans, Trade Secrets, and Talent Spillovers",
    "subtitle": "Comparing California’s 1872 statutory ban on employee non-competes (Bus. & Prof. Code §16600) against Massachusetts enforcement—and how NDAs + trade-secret law protect IP without freezing wages",
    "category": "Law & Policy",
    "level": "Introductory · Brief",
    "emoji": "📄",
    "tags": [
      "Law & Policy",
      "Employment Law",
      "Non-Competes",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-law-noncompete-clauses-labor-mobility-innovation.json"
  },
  {
    "slug": "cs9-econ-tragedy-of-the-commons-ostrom-polycentric-governance",
    "studio": "case-study",
    "title": "Beyond Privatization vs. State Control: How Local Communities Prevented the Tragedy of the Commons for Centuries",
    "subtitle": "Testing Garrett Hardin’s open-access pasture collapse against Nobel laureate Elinor Ostrom’s 8 Design Principles for self-governing fisheries, aquifers, and alpine pastures",
    "category": "Economics & FinTech",
    "level": "Intermediate · Normal",
    "emoji": "🐟",
    "tags": [
      "Economics & FinTech",
      "Institutional Econ",
      "Ostrom & Commons",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-econ-tragedy-of-the-commons-ostrom-polycentric-governance.json"
  },
  {
    "slug": "cs9-ai-embeddings-anisotropy-cone-effect",
    "studio": "case-study",
    "title": "Why Two Completely Unrelated Sentences Scored 0.84 Cosine Similarity",
    "subtitle": "Diagnosing representation anisotropy (the narrow-cone effect) in raw Transformer embeddings and fixing retrieval ranking with contrastive InfoNCE training and whitening",
    "category": "AI",
    "level": "Intermediate · Brief",
    "emoji": "📐",
    "tags": [
      "AI",
      "Embeddings",
      "Anisotropy",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs9-ai-embeddings-anisotropy-cone-effect.json"
  },
  {
    "slug": "cs9-cyber-race-condition-toctou-double-spend",
    "studio": "case-study",
    "title": "Redeeming One $100 Gift Card Seventeen Times in 4 Milliseconds Using HTTP/2 Single-Packet Races",
    "subtitle": "Dissecting Time-of-Check-to-Time-of-Use (TOCTOU) database race windows and why atomic SQL `UPDATE ... WHERE balance >= X` + idempotency keys beat application-level locks",
    "category": "Cybersecurity",
    "level": "Intermediate · Normal",
    "emoji": "🏎️",
    "tags": [
      "Cybersecurity",
      "Concurrency Bugs",
      "TOCTOU Race",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-cyber-race-condition-toctou-double-spend.json"
  },
  {
    "slug": "cs9-eng-decoupling-capacitors-pcb-ground-bounce",
    "studio": "case-study",
    "title": "Why an MCU Randomly Reset Every Time Its GPIO Bus Switched: Inductance & Ground Bounce",
    "subtitle": "Analyzing $V = L \\frac{di}{dt}$ across long PCB traces, capacitor self-resonant frequency (SRF), and why tiny 0402 ceramic decoupling caps right next to IC power pins fix mysterious brownouts",
    "category": "Engineering",
    "level": "Intermediate · Normal",
    "emoji": "🔌",
    "tags": [
      "Engineering",
      "PCB & Electronics",
      "Power Integrity",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-eng-decoupling-capacitors-pcb-ground-bounce.json"
  },
  {
    "slug": "cs9-math-regression-to-the-mean-speed-camera-illusion",
    "studio": "case-study",
    "title": "Why Installing Speed Cameras at the \"Worst\" Intersections Always Looked 40% Effective—Even When Unplugged",
    "subtitle": "Separating genuine intervention impact from statistical Regression to the Mean whenever treatments are targeted strictly at extreme noisy outliers",
    "category": "Math",
    "level": "Intermediate · Normal",
    "emoji": "📉",
    "tags": [
      "Math",
      "Causal Statistics",
      "Regression to Mean",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-math-regression-to-the-mean-speed-camera-illusion.json"
  },
  {
    "slug": "cs9-sci-mrna-lipid-nanoparticle-endosomal-escape",
    "studio": "case-study",
    "title": "98% of mRNA Never Escaped the Cell’s Trash Bag: Solving Lipid Nanoparticle Endosomal Escape",
    "subtitle": "Tracing ionizable-lipid pKa chemistry ($pK_a \\approx 6.2\\text{–}6.5$) that stays neutral in blood yet turns positively charged inside acidic endosomes to burst mRNA into the cytosol",
    "category": "Science",
    "level": "Intermediate · Normal",
    "emoji": "🧬",
    "tags": [
      "Science",
      "Nanomedicine",
      "Lipid Nanoparticles",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-sci-mrna-lipid-nanoparticle-endosomal-escape.json"
  },
  {
    "slug": "cs9-med-adrenal-crisis-steroid-withdrawal-shock",
    "studio": "case-study",
    "title": "Vasopressor-Resistant Shock After Stopping Prednisone: Unmasking Acute Adrenal Crisis",
    "subtitle": "Tracing HPA-axis suppression after chronic exogenous glucocorticoids—why norepinephrine fails without permissive cortisol signaling and how IV hydrocortisone restores vascular tone in an hour",
    "category": "Medicine",
    "level": "Intermediate · Normal",
    "emoji": "💉",
    "tags": [
      "Medicine",
      "Endocrinology",
      "Adrenal Crisis",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-med-adrenal-crisis-steroid-withdrawal-shock.json"
  },
  {
    "slug": "cs9-psych-confirmation-bias-wason-246-falsification",
    "studio": "case-study",
    "title": "Why 80% of Scientists Failed Peter Wason’s \"2–4–6\" Rule Puzzle on Their First Guess",
    "subtitle": "Tracing Positive Test Strategy and confirmation bias—how testing only examples that agree with your favorite hypothesis hides fatal counterexamples until you deliberately try to break it",
    "category": "Psychology",
    "level": "Intermediate · Normal",
    "emoji": "🔎",
    "tags": [
      "Psychology",
      "Scientific Reasoning",
      "Confirmation Bias",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-psych-confirmation-bias-wason-246-falsification.json"
  },
  {
    "slug": "cs9-hist-haber-bosch-ammonia-fertilizer-population",
    "studio": "case-study",
    "title": "Bread From Air: How Haber-Bosch High-Pressure Catalysis Fed Half of Humanity—and Transformed War & Climate",
    "subtitle": "Breaking the triple-bonded $N \\equiv N$ molecule at 200 atmospheres and 450°C using Carl Bosch’s double-walled steel reactors and osmium/iron catalysts",
    "category": "History",
    "level": "Intermediate · Normal",
    "emoji": "🌾",
    "tags": [
      "History",
      "History of Chemistry",
      "Haber-Bosch",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-hist-haber-bosch-ammonia-fertilizer-population.json"
  },
  {
    "slug": "cs9-biz-subscription-fatigue-annual-vs-monthly-churn",
    "studio": "case-study",
    "title": "Cutting Monthly Churn From 8% to 3.5%—and Why Voluntary Pause Beat Hard Cancellation Flows",
    "subtitle": "Distinguishing involuntary payment failure (25–40% of SaaS churn) from voluntary cancel intent, and measuring how annual plans, smart dunning, and 1-click pause beat dark-pattern friction",
    "category": "Business",
    "level": "Intermediate · Normal",
    "emoji": "🔄",
    "tags": [
      "Business",
      "Subscriptions",
      "Churn & Retention",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-biz-subscription-fatigue-annual-vs-monthly-churn.json"
  },
  {
    "slug": "cs9-music-tritone-substitution-jazz-voice-leading",
    "studio": "case-study",
    "title": "How Replacing G7 With D♭7 Kept the Exact Same Tension Notes—and Turned the Bass Into Smooth Chromatic Motion",
    "subtitle": "Proving why two dominant seventh chords a tritone (6 semitones) apart share the exact same 3rd and 7th guide-tone tritone (inverted!) to create effortless chromatic ii–♭II7–I basslines",
    "category": "Music",
    "level": "Intermediate · Normal",
    "emoji": "🎷",
    "tags": [
      "Music",
      "Jazz Harmony",
      "Tritone Substitution",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-music-tritone-substitution-jazz-voice-leading.json"
  },
  {
    "slug": "cs9-lang-japanese-pitch-accent-hashi-ame-minimal-pairs",
    "studio": "case-study",
    "title": "Chopsticks, Bridge, or Edge? How One Japanese Pitch Drop Separates Identical Syllables",
    "subtitle": "Decoding Tokyo Japanese’s four mora-based pitch-accent patterns (*Heiban, Atamadaka, Nakadaka, Odaka*)—and why English volume-stress habits distort Japanese intelligibility",
    "category": "Languages",
    "level": "Intermediate · Normal",
    "emoji": "🗾",
    "tags": [
      "Languages",
      "Japanese Phonology",
      "Pitch Accent",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-lang-japanese-pitch-accent-hashi-ame-minimal-pairs.json"
  },
  {
    "slug": "cs9-clim-sodium-ion-vs-lfp-grid-battery-supply",
    "studio": "case-study",
    "title": "Zero Lithium, Zero Cobalt, Zero Fire Risk in Cold Weather: Where Sodium-Ion Batteries Win (and Where They Don’t)",
    "subtitle": "Comparing energy density (Wh/kg), raw-material abundance, -30°C cold retention, and 0-volt shipping safety across NMC, LFP, and emerging Sodium-Ion (Na-ion) chemistries",
    "category": "Climate & Energy",
    "level": "Intermediate · Normal",
    "emoji": "🔋",
    "tags": [
      "Climate & Energy",
      "Batteries",
      "Sodium-Ion vs LFP",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-clim-sodium-ion-vs-lfp-grid-battery-supply.json"
  },
  {
    "slug": "cs9-space-reaction-wheel-momentum-desaturation-satellites",
    "studio": "case-study",
    "title": "How Satellites Aim Without Fuel—and Why Spinning Wheels Eventually Saturate and Need Earth’s Magnetic Field",
    "subtitle": "Applying conservation of angular momentum to 3-axis reaction wheels, diagnosing solar-pressure secular torque saturation, and dumping momentum via magnetorquers or thrusters",
    "category": "Space & Robotics",
    "level": "Intermediate · Normal",
    "emoji": "🛰️",
    "tags": [
      "Space & Robotics",
      "Spacecraft ADCS",
      "Reaction Wheels",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-space-reaction-wheel-momentum-desaturation-satellites.json"
  },
  {
    "slug": "cs9-law-strict-product-liability-design-vs-warning-defect",
    "studio": "case-study",
    "title": "Why a Giant Warning Sticker Didn’t Save a Manufacturer From a $40M Design-Defect Verdict",
    "subtitle": "Distinguishing the three strict product-liability defects (Manufacturing, Design, Warning) and applying the Risk-Utility Test (`Reasonable Alternative Design`) to show why safer design beats fine print",
    "category": "Law & Policy",
    "level": "Intermediate · Normal",
    "emoji": "⚠️",
    "tags": [
      "Law & Policy",
      "Product Liability",
      "Risk-Utility Test",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-law-strict-product-liability-design-vs-warning-defect.json"
  },
  {
    "slug": "cs9-econ-bond-duration-convexity-silicon-valley-bank-2023",
    "studio": "case-study",
    "title": "Zero Credit Defaults—Yet Insolvent in 48 Hours: How Unhedged Duration Risk Sank Silicon Valley Bank",
    "subtitle": "Calculating modified bond duration ($\\Delta P/P \\approx -D_{\\text{mod}} \\Delta y$) to explain how \"risk-free\" 10-year Treasury & MBS bonds lost $15B when interest rates rose +450 bps alongside uninsured flighty deposits",
    "category": "Economics & FinTech",
    "level": "Intermediate · Normal",
    "emoji": "🏦",
    "tags": [
      "Economics & FinTech",
      "Banking & Rates",
      "Duration Risk & SVB",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-econ-bond-duration-convexity-silicon-valley-bank-2023.json"
  },
  {
    "slug": "cs9-ai-batchnorm-train-eval-distribution-bug",
    "studio": "case-study",
    "title": "96% Validation Accuracy in Notebooks, 18% Accuracy in Production: The BatchNorm Mode Trap",
    "subtitle": "Tracing running-statistics lag, tiny micro-batch variance noise, and forgotten `.eval()` switches—and why GroupNorm / LayerNorm / RMSNorm replaced BatchNorm in modern architectures",
    "category": "AI",
    "level": "Intermediate · Normal",
    "emoji": "🧪",
    "tags": [
      "AI",
      "Deep Learning",
      "Normalization",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-ai-batchnorm-train-eval-distribution-bug.json"
  },
  {
    "slug": "cs9-cyber-passkeys-fido2-phishing-resistance",
    "studio": "case-study",
    "title": "Why Adversary-in-the-Middle Proxies Defeated SMS & TOTP MFA—and Why FIDO2 Passkeys Stopped Them Cold",
    "subtitle": "Comparing bearer 6-digit codes against origin-bound WebAuthn public-key challenges that cryptographically refuse to sign on lookalike phishing domains",
    "category": "Cybersecurity",
    "level": "Intermediate · Long",
    "emoji": "🔐",
    "tags": [
      "Cybersecurity",
      "Authentication",
      "FIDO2 & Passkeys",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-cyber-passkeys-fido2-phishing-resistance.json"
  },
  {
    "slug": "cs9-eng-battery-dendrites-fast-charging-lithium-plating",
    "studio": "case-study",
    "title": "Why Fast-Charging an EV Battery in Sub-Zero Weather Permanently Ruined Its Range in 20 Cycles",
    "subtitle": "Tracing graphite anode intercalation sluggishness at cold temperatures—how metallic lithium plating grows internal dendrites and why preconditioning heaters preserve cell life",
    "category": "Engineering",
    "level": "Intermediate · Normal",
    "emoji": "🔋",
    "tags": [
      "Engineering",
      "Electrochemistry",
      "Battery Fast-Charging",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-eng-battery-dendrites-fast-charging-lithium-plating.json"
  },
  {
    "slug": "cs9-math-monte-carlo-importance-sampling-rare-events",
    "studio": "case-study",
    "title": "Simulating a 1-in-10-Million Aviation Failure Without Waiting 100 Years of CPU Time",
    "subtitle": "Why naive Monte Carlo suffers catastrophic relative variance on rare events—and how Importance Sampling + likelihood-ratio reweighting cut compute by 100,000× with zero bias",
    "category": "Math",
    "level": "Advanced · Long",
    "emoji": "🎯",
    "tags": [
      "Math",
      "Stochastic Simulation",
      "Importance Sampling",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-math-monte-carlo-importance-sampling-rare-events.json"
  },
  {
    "slug": "cs9-sci-antibiotic-persister-cells-vs-resistance",
    "studio": "case-study",
    "title": "Genetically Susceptible, Yet Unkillable: Bacterial Persister Dormancy vs. Genetic Resistance",
    "subtitle": "Distinguishing biphasic kill-curve phenotypic tolerance (dormant persisters with unchanged MIC) from heritable MIC-raising resistance mutations—and how pulsed dosing clears biofilms",
    "category": "Science",
    "level": "Intermediate · Normal",
    "emoji": "🧫",
    "tags": [
      "Science",
      "Microbiology",
      "Bacterial Persisters",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-sci-antibiotic-persister-cells-vs-resistance.json"
  },
  {
    "slug": "cs9-med-glp1-lean-mass-preservation-resistance",
    "studio": "case-study",
    "title": "Losing 20% Body Weight Without Losing Strength: Protecting Skeletal Muscle During GLP-1 Therapy",
    "subtitle": "Evaluating fat-free mass fractions (25–40% of total weight lost on unguided caloric restriction) vs. high-protein intake + progressive resistance training to prevent sarcopenic rebound",
    "category": "Medicine",
    "level": "Intermediate · Long",
    "emoji": "💪",
    "tags": [
      "Medicine",
      "Metabolic Medicine",
      "GLP-1 & Muscle",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-med-glp1-lean-mass-preservation-resistance.json"
  },
  {
    "slug": "cs9-psych-flow-state-skill-challenge-balance",
    "studio": "case-study",
    "title": "Inside the Flow Channel: Why Too-Easy Tasks Breed Boredom and Too-Hard Tasks Trigger Anxiety",
    "subtitle": "Mapping Csikszentmihalyi’s 8-channel skill-challenge model, transient hypofrontality, and clear immediate feedback loops in deliberate skill mastery",
    "category": "Psychology",
    "level": "Intermediate · Long",
    "emoji": "🌊",
    "tags": [
      "Psychology",
      "Peak Performance",
      "Flow State",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-psych-flow-state-skill-challenge-balance.json"
  },
  {
    "slug": "cs9-hist-interchangeable-parts-armory-metrology",
    "studio": "case-study",
    "title": "Eli Whitney’s Myth vs. Springfield Armory’s Gauges: How Precision Metrology Created Mass Production",
    "subtitle": "Why Whitney’s famous 1801 Congress musket demo was hand-filed theater—and how John Hall & Thomas Blanchard’s go/no-go steel gauges actually achieved true interchangeable parts",
    "category": "History",
    "level": "Intermediate · Long",
    "emoji": "⚙️",
    "tags": [
      "History",
      "Industrial History",
      "Precision Metrology",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-hist-interchangeable-parts-armory-metrology.json"
  },
  {
    "slug": "cs9-biz-platform-cold-start-chicken-and-egg-seeding",
    "studio": "case-study",
    "title": "How to Beat the Marketplace Cold-Start Problem Without Burning $50 Million on Blank Ads",
    "subtitle": "Comparing failed nationwide broad launches against atomic-network hyper-local density, single-player utility (\"Come for the tool, stay for the network\"), and supply-side seeding",
    "category": "Business",
    "level": "Intermediate · Normal",
    "emoji": "🐣",
    "tags": [
      "Business",
      "Network Effects",
      "Cold-Start Strategy",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-biz-platform-cold-start-chicken-and-egg-seeding.json"
  },
  {
    "slug": "cs9-music-comb-filtering-early-reflections-mixing",
    "studio": "case-study",
    "title": "Hollow, Phasey Vocals From Two Milliseconds of Desk Bounce: Diagnosing Acoustic Comb Filtering",
    "subtitle": "Calculating destructive cancellation notches ($f_n = \\frac{2n-1}{2\\Delta t}$) from hard desk reflections and dual-mic bleed—and applying the 3:1 spacing rule and broadband first-reflection panels",
    "category": "Music",
    "level": "Intermediate · Long",
    "emoji": "🔊",
    "tags": [
      "Music",
      "Acoustics",
      "Comb Filtering",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-music-comb-filtering-early-reflections-mixing.json"
  },
  {
    "slug": "cs9-lang-mandarin-measure-words-classifiers-semantics",
    "studio": "case-study",
    "title": "Why You Can’t Just Say \"Three Fish\" or \"One Table\" in Mandarin: The Visual Geometry of Classifiers",
    "subtitle": "Mapping Mandarin’s shape- and function-based measure words (`条 tiáo` long/flexible, `张 zhāng` flat, `本 běn` bound, `只 zhī` animals) vs. overusing generic `个 gè`",
    "category": "Languages",
    "level": "Intermediate · Normal",
    "emoji": "🥢",
    "tags": [
      "Languages",
      "Mandarin Chinese",
      "Measure Words",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs9-lang-mandarin-measure-words-classifiers-semantics.json"
  },
  {
    "slug": "cs9-clim-aviation-saf-efuels-vs-biofuels-land-math",
    "studio": "case-study",
    "title": "Why Batteries Can’t Fly Transatlantic—and the Land & Electricity Math of Sustainable Aviation Fuel (SAF)",
    "subtitle": "Comparing jet fuel’s 12,000 Wh/kg energy density against 300 Wh/kg batteries, waste-oil HEFA supply limits, and Fischer-Tropsch power-to-liquid e-kerosene electricity budgets",
    "category": "Climate & Energy",
    "level": "Intermediate · Long",
    "emoji": "✈️",
    "tags": [
      "Climate & Energy",
      "Aviation",
      "Sustainable Aviation Fuel",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-clim-aviation-saf-efuels-vs-biofuels-land-math.json"
  },
  {
    "slug": "cs9-space-visual-inertial-odometry-vio-featureless-drift",
    "studio": "case-study",
    "title": "How Mars Helicopter Ingenuity Navigated Over Blank Sand Dunes Where Vision Alone Failed",
    "subtitle": "Analyzing Visual-Inertial Odometry (VIO) scale ambiguity, motion blur, and featureless-terrain tracking dropouts—and how laser altimeters + tightly coupled IMU pre-integration saved autonomous flight",
    "category": "Space & Robotics",
    "level": "Intermediate · Long",
    "emoji": "🚁",
    "tags": [
      "Space & Robotics",
      "Autonomy & SLAM",
      "Visual-Inertial Odometry",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-space-visual-inertial-odometry-vio-featureless-drift.json"
  },
  {
    "slug": "cs9-law-intellectual-property-patent-trolls-npe-ptab",
    "studio": "case-study",
    "title": "Settling for $150,000 Even When the Patent Is Bogus: The Asymmetric Litigation Economics of Patent Trolls",
    "subtitle": "Analyzing why $3M district-court defense costs forced startups to pay nuisance settlements on vague software patents—and how *Alice* (§101) and PTAB *Inter Partes* Review reshaped patent quality",
    "category": "Law & Policy",
    "level": "Intermediate · Long",
    "emoji": "🏛️",
    "tags": [
      "Law & Policy",
      "Patent Law",
      "IP Litigation & IPR",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-law-intellectual-property-patent-trolls-npe-ptab.json"
  },
  {
    "slug": "cs9-econ-network-interoperability-cbdc-vs-tokenized-deposits",
    "studio": "case-study",
    "title": "Retail CBDCs vs. Tokenized Commercial Bank Deposits: Avoiding Bank Disintermediation in Digital Money",
    "subtitle": "Analyzing why uncapped central-bank digital wallets could trigger instant digital bank runs during crises—and how tiered holding caps, wholesale CBDCs, and regulated tokenized deposits preserve credit creation",
    "category": "Economics & FinTech",
    "level": "Intermediate · Long",
    "emoji": "🏛️",
    "tags": [
      "Economics & FinTech",
      "Digital Money",
      "CBDC & Tokenization",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-econ-network-interoperability-cbdc-vs-tokenized-deposits.json"
  },
  {
    "slug": "cs9-ai-double-descent-overparameterization-interpolation",
    "studio": "case-study",
    "title": "Why Making a Neural Network Ten Times Bigger Actually Reduced Overfitting",
    "subtitle": "Mapping the Modern Double-Descent curve—why test error spikes sharply right at the interpolation threshold ($P \\approx N$) and then falls again in the overparameterized regime",
    "category": "AI",
    "level": "Advanced · Long",
    "emoji": "📉",
    "tags": [
      "AI",
      "Learning Theory",
      "Double Descent",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-ai-double-descent-overparameterization-interpolation.json"
  },
  {
    "slug": "cs9-cyber-dnssec-rpki-internet-routing-trust",
    "studio": "case-study",
    "title": "Hijacking Traffic Without Hacking a Single Server: BGP Origin Hijacks and How RPKI ROAs Block Them",
    "subtitle": "Tracing how unsigned Border Gateway Protocol announcements let a single rogue ASN divert crypto-wallet and banking prefixes—and how RPKI Route Origin Validation drops invalid routes",
    "category": "Cybersecurity",
    "level": "Advanced · Very Long",
    "emoji": "🗺️",
    "tags": [
      "Cybersecurity",
      "Network Security",
      "BGP & RPKI",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-cyber-dnssec-rpki-internet-routing-trust.json"
  },
  {
    "slug": "cs9-eng-nyquist-stability-phase-margin-feedback-ringing",
    "studio": "case-study",
    "title": "When Adding a \"Smooth\" Software Filter Turned a Stable Drone Into a Wildly Oscillating Pendulum",
    "subtitle": "Reading Bode gain/phase margins to see how pure time delay and low-pass filter phase lag erode phase margin toward 0°—turning negative feedback into positive oscillation",
    "category": "Engineering",
    "level": "Advanced · Long",
    "emoji": "🎛️",
    "tags": [
      "Engineering",
      "Control Theory",
      "Bode & Phase Margin",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-eng-nyquist-stability-phase-margin-feedback-ringing.json"
  },
  {
    "slug": "cs9-math-central-bank-kalman-optimal-filtering",
    "studio": "case-study",
    "title": "How Optimal Sensor Fusion Beats Every Single Sensor Individually: The Bayesian Kalman Gain",
    "subtitle": "Deriving inverse-variance precision weighting ($K = P H^T (H P H^T + R)^{-1}$) to blend noisy GPS and drifting accelerometers into sub-meter real-time tracking",
    "category": "Math",
    "level": "Intermediate · Long",
    "emoji": "📡",
    "tags": [
      "Math",
      "Estimation Theory",
      "Kalman Filter",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-math-central-bank-kalman-optimal-filtering.json"
  },
  {
    "slug": "cs9-sci-casimir-effect-quantum-vacuum-mems-stiction",
    "studio": "case-study",
    "title": "When Empty Space Glued Microscopic Silicon Gears Together: The Casimir Force in Nanotech",
    "subtitle": "Calculating quantum electromagnetic zero-point pressure ($F/A = -\\frac{\\pi^2 \\hbar c}{240 d^4}$) below 100 nanometers and designing surface nanotexturing to prevent MEMS stiction collapse",
    "category": "Science",
    "level": "Advanced · Long",
    "emoji": "⚛️",
    "tags": [
      "Science",
      "Quantum Physics",
      "Casimir & MEMS",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-sci-casimir-effect-quantum-vacuum-mems-stiction.json"
  },
  {
    "slug": "cs9-med-atrial-fibrillation-rate-vs-rhythm-anticoag",
    "studio": "case-study",
    "title": "Why Restoring Normal Sinus Rhythm Does NOT Let You Stop Blood Thinners in Atrial Fibrillation",
    "subtitle": "Applying CHA2DS2-VASc stroke risk, atrial cardiopathy / silent recurrence biology, and early-rhythm-control insights (EAST-AFNET 4) to prevent catastrophic cardioembolic strokes",
    "category": "Medicine",
    "level": "Intermediate · Long",
    "emoji": "❤️",
    "tags": [
      "Medicine",
      "Cardiology",
      "Atrial Fibrillation",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-med-atrial-fibrillation-rate-vs-rhythm-anticoag.json"
  },
  {
    "slug": "cs9-psych-dopamine-reward-prediction-error-habituation",
    "studio": "case-study",
    "title": "Not the \"Pleasure Molecule\": How Dopamine Encodes Surprise—and Why Variable Schedules Hook the Brain",
    "subtitle": "Tracing Wolfram Schultz’s Reward Prediction Error ($\\delta = R - \\hat{R}$) in midbrain VTA neurons to distinguish wanting from liking and explain intermittent variable-ratio reinforcement",
    "category": "Psychology",
    "level": "Advanced · Very Long",
    "emoji": "🎰",
    "tags": [
      "Psychology",
      "Neuroscience",
      "Dopamine & RPE",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-psych-dopamine-reward-prediction-error-habituation.json"
  },
  {
    "slug": "cs9-hist-roman-concrete-self-healing-lime-clasts",
    "studio": "case-study",
    "title": "Why 2,000-Year-Old Roman Seawalls Grew Stronger in Saltwater While Modern Concrete Crumbles in 50 Years",
    "subtitle": "Connecting volcanic pozzolanic ash (Al-tobermorite crystals) and hot-mixed quicklime clasts that dissolve into micro-cracks and self-heal marine piers for millennia",
    "category": "History",
    "level": "Intermediate · Very Long",
    "emoji": "🏛️",
    "tags": [
      "History",
      "Ancient Engineering",
      "Roman Concrete",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-hist-roman-concrete-self-healing-lime-clasts.json"
  },
  {
    "slug": "cs9-biz-airline-revenue-management-yield-buckets",
    "studio": "case-study",
    "title": "Why the Seat Next to Yours Cost Three Times More: Perishable-Inventory Yield Management",
    "subtitle": "Applying Littlewood’s Rule ($p_L \\ge p_H \\cdot P(D_H > y)$) and EMSR-b nested fare protection to balance empty spoiled seats against late-booking high-willingness-to-pay demand",
    "category": "Business",
    "level": "Intermediate · Long",
    "emoji": "✈️",
    "tags": [
      "Business",
      "Pricing & Revenue",
      "Yield Management",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-biz-airline-revenue-management-yield-buckets.json"
  },
  {
    "slug": "cs9-music-spectral-masking-arrangement-eq-carving",
    "studio": "case-study",
    "title": "Why Turning Up the Vocal Only Made the Mix Louder and Muddier: Auditory Critical-Band Masking",
    "subtitle": "Applying Bark psychoacoustic critical bands to explain upward frequency masking between bass, piano, guitars, and vocals—and how arrangement + complementary EQ carving create effortless clarity",
    "category": "Music",
    "level": "Intermediate · Very Long",
    "emoji": "🎛️",
    "tags": [
      "Music",
      "Mixing & Psychoacoustics",
      "Frequency Masking",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-music-spectral-masking-arrangement-eq-carving.json"
  },
  {
    "slug": "cs9-lang-english-great-vowel-shift-spelling-chaos",
    "studio": "case-study",
    "title": "Why \"Tough, Though, Through, and Thought\" Don’t Rhyme: Printing Froze English Right Before the Great Vowel Shift",
    "subtitle": "Tracing the 1400–1700 chain-shift rotation of every English long vowel (`bite, meet, mate, boot, house`) that decoupled modern pronunciation from Caxton-era Middle English spelling",
    "category": "Languages",
    "level": "Intermediate · Long",
    "emoji": "📖",
    "tags": [
      "Languages",
      "English History",
      "Great Vowel Shift",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs9-lang-english-great-vowel-shift-spelling-chaos.json"
  },
  {
    "slug": "cs9-clim-agrivoltaics-dual-use-crop-solar-synergy",
    "studio": "case-study",
    "title": "Growing More Tomatoes AND More Solar Electricity on the Exact Same Acre: Agrivoltaics Microclimates",
    "subtitle": "Measuring how elevated bifacial solar panels cut desert crop water loss by 30% while transpiring leaves cool silicon panels by 9°C to boost photovoltaic efficiency",
    "category": "Climate & Energy",
    "level": "Intermediate · Very Long",
    "emoji": "🌻",
    "tags": [
      "Climate & Energy",
      "Agrivoltaics",
      "Food-Energy Nexus",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-clim-agrivoltaics-dual-use-crop-solar-synergy.json"
  },
  {
    "slug": "cs9-space-soft-robotics-compliant-grippers-jamming",
    "studio": "case-study",
    "title": "Picking Up Both a Raw Egg and a Steel Wrench Without Force Sensors: Morphological Computation & Granular Jamming",
    "subtitle": "How passive elastomeric compliance, Fin-Ray geometry, and vacuum coffee-ground granular jamming replace fragile 50-sensor rigid claws with adaptive, gentle warehouse & food-handling hands",
    "category": "Space & Robotics",
    "level": "Intermediate · Very Long",
    "emoji": "🦾",
    "tags": [
      "Space & Robotics",
      "Soft Robotics",
      "Compliant Grippers",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-space-soft-robotics-compliant-grippers-jamming.json"
  },
  {
    "slug": "cs9-law-international-maritime-law-unclos-eez-straits",
    "studio": "case-study",
    "title": "12 Miles vs. 200 Miles: How UNCLOS Sea Zones Govern Subsea Cables, Fisheries, and Chokepoint Straits",
    "subtitle": "Mapping Territorial Seas (12 nm), Exclusive Economic Zones (200 nm), High Seas freedoms, and Transit Passage rights through Hormuz, Malacca, and Taiwan Strait under the 1982 Law of the Sea",
    "category": "Law & Policy",
    "level": "Intermediate · Very Long",
    "emoji": "⚓",
    "tags": [
      "Law & Policy",
      "International Law",
      "UNCLOS & Maritime",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-law-international-maritime-law-unclos-eez-straits.json"
  },
  {
    "slug": "cs9-econ-behavioral-pension-auto-enrollment-save-more-tomorrow",
    "studio": "case-study",
    "title": "How Flipping One Checkbox Raised Retirement Participation From 49% to 91%—Without Taking Away Choice",
    "subtitle": "Evaluating Madrian-Shea Default Auto-Enrollment and Thaler-Benartzi’s *Save More Tomorrow* auto-escalation—plus the hidden trap of anchoring savers too low on a 3% default",
    "category": "Economics & FinTech",
    "level": "Intermediate · Very Long",
    "emoji": "🌱",
    "tags": [
      "Economics & FinTech",
      "Behavioral Finance",
      "Choice Architecture",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-econ-behavioral-pension-auto-enrollment-save-more-tomorrow.json"
  },
  {
    "slug": "cs9-ai-mechanistic-interpretability-superposition-sae",
    "studio": "case-study",
    "title": "Why Single Neurons Respond to Both Golden Retrievers and Python Indentation: Polysemantic Superposition",
    "subtitle": "Using Johnson-Lindenstrauss almost-orthogonal packing and Sparse Autoencoders (SAEs) to unpack thousands of monosemantic concepts squeezed into tiny residual streams",
    "category": "AI",
    "level": "Advanced · Very Long",
    "emoji": "🔬",
    "tags": [
      "AI",
      "Interpretability",
      "Sparse Autoencoders",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-ai-mechanistic-interpretability-superposition-sae.json"
  },
  {
    "slug": "cs9-cyber-deserialization-gadget-chains-rce",
    "studio": "case-study",
    "title": "Never `pickle.loads()` Untrusted Bytes: How Innocent Classpath Libraries Become Remote Code Execution Gadget Chains",
    "subtitle": "Dissecting unsafe native object deserialization (Java `ObjectInputStream`, Python `pickle`, PHP `unserialize`) where magic hooks invoke arbitrary OS commands before type checks ever run",
    "category": "Cybersecurity",
    "level": "Advanced · Very Long",
    "emoji": "⛓️",
    "tags": [
      "Cybersecurity",
      "AppSec",
      "Deserialization RCE",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-cyber-deserialization-gadget-chains-rce.json"
  },
  {
    "slug": "cs9-eng-desalination-reverse-osmosis-brine-fouling",
    "studio": "case-study",
    "title": "Cutting Seawater Desalination Energy by 60%: Pressure Exchangers, Concentration Polarization, and Biofouling",
    "subtitle": "Analyzing osmotic pressure physics ($\\Pi \\approx 27$ bar for seawater), isobaric energy recovery devices, and ultrafiltration pretreatment that drove modern SWRO below 3 kWh/m³",
    "category": "Engineering",
    "level": "Intermediate · Very Long",
    "emoji": "💧",
    "tags": [
      "Engineering",
      "Water Engineering",
      "Reverse Osmosis",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-eng-desalination-reverse-osmosis-brine-fouling.json"
  },
  {
    "slug": "cs9-math-optimal-transport-wasserstein-distance",
    "studio": "case-study",
    "title": "Why KL Divergence Blew Up to Infinity When Two Distributions Didn’t Overlap—and Earth Mover’s Distance Solved It",
    "subtitle": "Comparing KL/JS divergences against Monge-Kantorovich Wasserstein-1 Optimal Transport and Sinkhorn entropic regularization in generative modeling and economics",
    "category": "Math",
    "level": "Advanced · Very Long",
    "emoji": "🚚",
    "tags": [
      "Math",
      "Optimal Transport",
      "Wasserstein Distance",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-math-optimal-transport-wasserstein-distance.json"
  },
  {
    "slug": "cs9-sci-epigenetic-clocks-methylation-biological-age",
    "studio": "case-study",
    "title": "Same 55th Birthday, Ten-Year Gap in Biological Age: Decoding CpG DNA Methylation Clocks",
    "subtitle": "Comparing first-generation chronological clocks (Horvath) against mortality-trained second-gen clocks (GrimAge, DunedinPACE) and separating causal aging drivers from passive stochastic drift",
    "category": "Science",
    "level": "Advanced · Very Long",
    "emoji": "🧬",
    "tags": [
      "Science",
      "Longevity Biology",
      "Epigenetic Clocks",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-sci-epigenetic-clocks-methylation-biological-age.json"
  },
  {
    "slug": "cs9-med-prion-misfolding-seeded-template-amplification",
    "studio": "case-study",
    "title": "An Infectious Agent With Zero DNA or RNA: How Misfolded Prion Templates Hijack Healthy Brain Proteins",
    "subtitle": "Tracing conformational beta-sheet templating ($PrP^C \\to PrP^{Sc}$), autoclave sterilization resistance, and how RT-QuIC amplification enables rapid ante-mortem CJD diagnosis",
    "category": "Medicine",
    "level": "Advanced · Very Long",
    "emoji": "🧠",
    "tags": [
      "Medicine",
      "Neurology",
      "Prion Biology",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-med-prion-misfolding-seeded-template-amplification.json"
  },
  {
    "slug": "cs9-psych-framing-effect-asian-disease-loss-aversion",
    "studio": "case-study",
    "title": "Identical Math, Reversed Choices: Why \"200 Saved\" Picks Certainty While \"400 Die\" Gambles",
    "subtitle": "Analyzing Tversky & Kahneman’s Risky-Choice Framing and Prospect Theory’s S-shaped value curve—and how dual-frame presentation (both survival AND mortality) immunizes medical and policy decisions",
    "category": "Psychology",
    "level": "Advanced · Extremely Long",
    "emoji": "⚖️",
    "tags": [
      "Psychology",
      "Behavioral Economics",
      "Framing & Prospect Theory",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-psych-framing-effect-asian-disease-loss-aversion.json"
  },
  {
    "slug": "cs9-hist-containerization-malcom-mclean-1956-trade",
    "studio": "case-study",
    "title": "The Steel Box That Shrank the Earth: How Standardized 1956 Shipping Containers Cut Port Costs 95%",
    "subtitle": "Tracing Malcom McLean’s *Ideal X* voyage, twist-lock corner-casting standards (ISO 668), and why break-bulk dock labor—not ocean fuel—was the true bottleneck of global trade",
    "category": "History",
    "level": "Intermediate · Very Long",
    "emoji": "🚢",
    "tags": [
      "History",
      "Global Trade",
      "Containerization",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-hist-containerization-malcom-mclean-1956-trade.json"
  },
  {
    "slug": "cs9-biz-brand-equity-short-term-performance-ad-trap",
    "studio": "case-study",
    "title": "Cutting Brand Ads Lifted Quarter-1 ROAS—and Quietly Starved Year-2 Pipeline",
    "subtitle": "Applying Binet & Field’s 60/40 Brand-vs-Activation evidence and Ehrenberg-Bass Mental Availability to diagnose why bottom-of-funnel click harvesting hits a wall without top-of-funnel demand creation",
    "category": "Business",
    "level": "Intermediate · Very Long",
    "emoji": "📣",
    "tags": [
      "Business",
      "Marketing Strategy",
      "Brand vs Performance",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-biz-brand-equity-short-term-performance-ad-trap.json"
  },
  {
    "slug": "cs9-music-karplus-strong-physical-modeling-synthesis",
    "studio": "case-study",
    "title": "Conjuring a Realistic Plucked Guitar String From 10 Milliseconds of Pure White Noise and a Two-Line Delay Loop",
    "subtitle": "Deriving the Karplus-Strong digital waveguide algorithm: how a fractional delay line plus a one-pole low-pass averaging filter reproduces exact acoustic string dispersion and high-frequency damping",
    "category": "Music",
    "level": "Advanced · Extremely Long",
    "emoji": "🎸",
    "tags": [
      "Music",
      "Sound Synthesis",
      "Physical Modeling",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-music-karplus-strong-physical-modeling-synthesis.json"
  },
  {
    "slug": "cs9-lang-sign-language-spatial-grammar-classifiers",
    "studio": "case-study",
    "title": "Not \"English With Hands\": How ASL Uses 3D Space, Facial Grammar, and Simultaneous Aspect",
    "subtitle": "Analyzing William Stokoe’s five phonological parameters (handshape, location, movement, orientation, non-manual markers), spatial pronoun indexing, and Nicaraguan Sign Language’s spontaneous genesis",
    "category": "Languages",
    "level": "Intermediate · Very Long",
    "emoji": "🤟",
    "tags": [
      "Languages",
      "Sign Linguistics",
      "ASL & Spatial Grammar",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs9-lang-sign-language-spatial-grammar-classifiers.json"
  },
  {
    "slug": "cs9-clim-marine-cloud-brightening-geoengineering-risks",
    "studio": "case-study",
    "title": "Spraying Seawater Mist Into Ocean Clouds: The Twomey Physics and Governance Dilemmas of Solar Geoengineering",
    "subtitle": "Evaluating Marine Cloud Brightening (MCB) droplet-size albedo physics ($r_e$ reduction at constant liquid water) against regional precipitation teleconnections, termination shock, and moral-hazard governance",
    "category": "Climate & Energy",
    "level": "Advanced · Extremely Long",
    "emoji": "☁️",
    "tags": [
      "Climate & Energy",
      "Climate Intervention",
      "Marine Cloud Brightening",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-clim-marine-cloud-brightening-geoengineering-risks.json"
  },
  {
    "slug": "cs9-space-rocket-propellant-isp-vs-thrust-to-weight",
    "studio": "case-study",
    "title": "Why Hydrogen Wins in Deep Space Yet Dense Kerosene & Methane Rule the Launchpad: The $I_{sp}$ vs. Density Trade",
    "subtitle": "Evaluating the Tsiolkovsky Rocket Equation ($\\Delta v = I_{sp} g_0 \\ln(m_0/m_f)$) alongside propellant bulk density, tank dry-mass fraction, gravity losses, and full-flow staged combustion (Methalox)",
    "category": "Space & Robotics",
    "level": "Advanced · Extremely Long",
    "emoji": "🚀",
    "tags": [
      "Space & Robotics",
      "Rocket Propulsion",
      "Tsiolkovsky & Methalox",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-space-rocket-propellant-isp-vs-thrust-to-weight.json"
  },
  {
    "slug": "cs9-law-administrative-agency-deference-loper-bright",
    "studio": "case-study",
    "title": "Who Interprets Ambiguous Tech & Environmental Statutes After *Loper Bright* Overturned *Chevron* Deference?",
    "subtitle": "Tracing 40 years of federal regulatory law—from 1984 *Chevron* agency deference to 2024 *Loper Bright* independent judicial review, *Skidmore* persuasive weight, and Congressional drafting precision",
    "category": "Law & Policy",
    "level": "Advanced · Extremely Long",
    "emoji": "⚖️",
    "tags": [
      "Law & Policy",
      "Administrative Law",
      "Chevron & Loper Bright",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-law-administrative-agency-deference-loper-bright.json"
  },
  {
    "slug": "cs9-econ-yield-curve-inversion-term-premium-recession-signal",
    "studio": "case-study",
    "title": "When Short-Term Rates Paid More Than 10-Year Bonds: Decoding Yield-Curve Inversions—and Why 2022–2024 Defied the Streak",
    "subtitle": "Decomposing long-term yields into Expected Short-Rate Path + Term Premium (ACM model) to explain both why 10Y–3M inversions preceded 8 straight recessions AND why disinflation + locked-in fixed mortgages broke the mechanical rule",
    "category": "Economics & FinTech",
    "level": "Advanced · Extremely Long",
    "emoji": "📈",
    "tags": [
      "Economics & FinTech",
      "Macro & Bonds",
      "Yield Curve Inversion",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-econ-yield-curve-inversion-term-premium-recession-signal.json"
  },
  {
    "slug": "cs9-ai-multimodal-clip-modality-gap-hallucination",
    "studio": "case-study",
    "title": "When Vision-Language Models Ignored the Image and Answered From Language Priors Alone",
    "subtitle": "Tracing the CLIP cone modality gap, low-resolution ViT patch blindness, and how high-res dynamic tiling + visual-grounding DPO cut object hallucination in VLMs",
    "category": "AI",
    "level": "Advanced · Extremely Long",
    "emoji": "🖼️",
    "tags": [
      "AI",
      "Multimodal VLMs",
      "Visual Hallucination",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-ai-multimodal-clip-modality-gap-hallucination.json"
  },
  {
    "slug": "cs9-cyber-ebpf-runtime-kernel-detection-evasion",
    "studio": "case-study",
    "title": "Why Fileless Memory-Only Malware Dodged Antivirus—and How Kernel eBPF Tracing Caught Every Syscall",
    "subtitle": "Comparing fragile user-space `LD_PRELOAD` hooks against Linux kernel-verified eBPF tracepoints (`execve`, `memfd_create`, LSM hooks) for tamper-resistant runtime detection",
    "category": "Cybersecurity",
    "level": "Advanced · Extremely Long",
    "emoji": "🐝",
    "tags": [
      "Cybersecurity",
      "Linux Kernel",
      "eBPF & Fileless EDR",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-cyber-ebpf-runtime-kernel-detection-evasion.json"
  },
  {
    "slug": "cs9-eng-distributed-consensus-split-brain-raft",
    "studio": "case-study",
    "title": "Split-Brain at 3 AM: Why an Even-Node Cluster Accepted Conflicting Writes During a Network Partition",
    "subtitle": "Proving quorum intersection ($Q_1 + Q_2 > N$), Raft term-fencing tokens, and why 3-node or 5-node consensus beats 2-node active-active failover under asymmetric partitions",
    "category": "Engineering",
    "level": "Advanced · Extremely Long",
    "emoji": "🖥️",
    "tags": [
      "Engineering",
      "Distributed Systems",
      "Raft & Split-Brain",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-eng-distributed-consensus-split-brain-raft.json"
  },
  {
    "slug": "cs9-math-spectral-graph-clustering-laplacian-cheeger",
    "studio": "case-study",
    "title": "Cutting a Million-Node Network Along Its Natural Fault Line Using the Second Eigenvalue",
    "subtitle": "Applying the Graph Laplacian ($L = D - A$), Fiedler vector partitioning, and Cheeger’s inequality to uncover communities, power-grid bottlenecks, and non-convex clusters",
    "category": "Math",
    "level": "Advanced · Extremely Long",
    "emoji": "🕸️",
    "tags": [
      "Math",
      "Spectral Graph Theory",
      "Graph Laplacian",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-math-spectral-graph-clustering-laplacian-cheeger.json"
  },
  {
    "slug": "cs9-sci-tokamak-disruption-runaway-electrons-fusion",
    "studio": "case-study",
    "title": "When a 15-Million-Amp Fusion Plasma Quenched in 20 Milliseconds—and Fired a Relativistic Electron Beam",
    "subtitle": "Analyzing tokamak vertical displacement events (VDEs), Dreicer/avalanche runaway electrons, and how shattered-pellet cryogenic injection + AI disruption predictors protect fusion first walls",
    "category": "Science",
    "level": "Advanced · Extremely Long",
    "emoji": "☀️",
    "tags": [
      "Science",
      "Fusion Energy",
      "Tokamak Disruptions",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-sci-tokamak-disruption-runaway-electrons-fusion.json"
  },
  {
    "slug": "cs9-med-acute-kidney-injury-pre-renal-vs-atn-fena",
    "studio": "case-study",
    "title": "When Diuretics Fooled FENa Into Misdiagnosing Pre-Renal Dehydration as Tubular Necrosis",
    "subtitle": "Integrating urine microscopy (muddy brown casts), Fractional Excretion of Urea (FEUrea), and renal hemodynamic autoregulation (NSAID + ACEi \"triple whammy\") to manage AKI precisely",
    "category": "Medicine",
    "level": "Advanced · Extremely Long",
    "emoji": "🫘",
    "tags": [
      "Medicine",
      "Nephrology",
      "AKI & Triple Whammy",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-med-acute-kidney-injury-pre-renal-vs-atn-fena.json"
  },
  {
    "slug": "cs9-psych-stereotype-threat-working-memory-load",
    "studio": "case-study",
    "title": "How Identity Anxiety Steals Working-Memory Bandwidth—and What Replicates vs. What Doesn’t",
    "subtitle": "Dissecting Schmader’s Integrated Process Model (physiological arousal + performance monitoring consuming executive working memory) alongside large-scale replication audits and values-affirmation boundary conditions",
    "category": "Psychology",
    "level": "Advanced · Extremely Long",
    "emoji": "🧠",
    "tags": [
      "Psychology",
      "Cognitive & Social Psych",
      "Working Memory & Replication",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-psych-stereotype-threat-working-memory-load.json"
  },
  {
    "slug": "cs9-hist-antikythera-mechanism-epicyclic-astronomy",
    "studio": "case-study",
    "title": "An Analog Astronomical Computer From 100 BCE: Decoding the Pin-and-Slot Epicycle Gears of Antikythera",
    "subtitle": "Using 3D X-ray micro-CT tomography to reconstruct the 30+ bronze gears that modeled the Moon’s elliptical speed anomaly (Hipparchus) and 19-year Metonic / 223-month Saros eclipse cycles",
    "category": "History",
    "level": "Advanced · Extremely Long",
    "emoji": "⚙️",
    "tags": [
      "History",
      "Ancient Science",
      "Antikythera Mechanism",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-hist-antikythera-mechanism-epicyclic-astronomy.json"
  },
  {
    "slug": "cs9-biz-capital-allocation-roic-vs-wacc-value-destruction",
    "studio": "case-study",
    "title": "Growing Revenue 35% a Year While Destroying Shareholder Value: ROIC Below WACC",
    "subtitle": "Proving mathematically why revenue growth creates value ONLY when Return on Invested Capital exceeds Weighted Average Cost of Capital ($\\text{ROIC} > \\text{WACC}$)—and turns negative-spread growth into a value incinerator",
    "category": "Business",
    "level": "Advanced · Extremely Long",
    "emoji": "💼",
    "tags": [
      "Business",
      "Corporate Finance",
      "ROIC vs WACC",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-biz-capital-allocation-roic-vs-wacc-value-destruction.json"
  },
  {
    "slug": "cs9-lang-bilingual-code-switching-matrix-language-frame",
    "studio": "case-study",
    "title": "Not \"Broken Language\": The Strict Syntactic Rules Governing Bilingual Code-Switching",
    "subtitle": "Applying Carol Myers-Scotton’s Matrix Language Frame (MLF) and Poplack’s Equivalence Constraint to show why fluent Spanglish/Franglais follows ironclad grammatical boundaries",
    "category": "Languages",
    "level": "Advanced · Extremely Long",
    "emoji": "🌍",
    "tags": [
      "Languages",
      "Bilingualism",
      "Code-Switching Syntax",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs9-lang-bilingual-code-switching-matrix-language-frame.json"
  },
  {
    "slug": "cs10-ai-temperature-top-p-sampling-degeneration",
    "studio": "case-study",
    "title": "Why Greedy Decoding Looped Forever While Temperature 1.8 Spoke Word Salad",
    "subtitle": "Understanding softmax temperature rescaling ($p_i \\propto e^{z_i/T}$), Nucleus Top-p truncation, and Min-P dynamic probability filtering in LLM text generation",
    "category": "AI",
    "level": "Introductory · Brief",
    "emoji": "🌡️",
    "tags": [
      "AI",
      "Decoding",
      "Sampling & Min-P",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-ai-temperature-top-p-sampling-degeneration.json"
  },
  {
    "slug": "cs10-cyber-csrf-samesite-cookies-state-change",
    "studio": "case-study",
    "title": "How Clicking a Cat Meme Quietly Changed Your Bank Email Address: Cross-Site Request Forgery",
    "subtitle": "Understanding why browsers automatically attach session cookies on cross-site form posts—and how `SameSite=Lax/Strict`, `Sec-Fetch-Site`, and anti-CSRF synchronizer tokens slam the door",
    "category": "Cybersecurity",
    "level": "Introductory · Brief",
    "emoji": "🍪",
    "tags": [
      "Cybersecurity",
      "Web Security",
      "CSRF & SameSite",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-cyber-csrf-samesite-cookies-state-change.json"
  },
  {
    "slug": "cs10-eng-gear-ratio-torque-speed-power-conservation",
    "studio": "case-study",
    "title": "Why a Tiny 200-Watt High-RPM Motor Out-Lifted a Heavy Direct-Drive Motor Five Times Its Size",
    "subtitle": "Applying mechanical power conservation ($P = \\tau \\cdot \\omega$) and planetary gear-reduction impedance matching to maximize actuator torque density without overheating copper windings",
    "category": "Engineering",
    "level": "Introductory · Brief",
    "emoji": "⚙️",
    "tags": [
      "Engineering",
      "Mechanical Design",
      "Gears & Actuators",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-eng-gear-ratio-torque-speed-power-conservation.json"
  },
  {
    "slug": "cs10-math-monty-hall-information-asymmetry-bayes",
    "studio": "case-study",
    "title": "Why Switching Doors Doubles Your Odds—Unless the Host Opened a Door by Accident",
    "subtitle": "Resolving the Monty Hall paradox via Bayesian conditioning: comparing an *informed host* (who must avoid the car → 2/3 switch win) against an *ignorant host* (50/50)",
    "category": "Math",
    "level": "Introductory · Brief",
    "emoji": "🚪",
    "tags": [
      "Math",
      "Conditional Probability",
      "Monty Hall & Bayes",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-math-monty-hall-information-asymmetry-bayes.json"
  },
  {
    "slug": "cs10-sci-leidenfrost-effect-steam-cushion-heat-transfer",
    "studio": "case-study",
    "title": "Why a Water Drop Boiled Instantly at 120°C Yet Skated Around for a Full Minute at 250°C",
    "subtitle": "Exploring the Leidenfrost boiling curve—how an insulating 0.1 mm vapor cushion slashes heat transfer by 10× and creates dangerous Critical Heat Flux burnouts in nuclear reactors and rocket nozzles",
    "category": "Science",
    "level": "Introductory · Brief",
    "emoji": "💧",
    "tags": [
      "Science",
      "Thermodynamics",
      "Leidenfrost & Boiling",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-sci-leidenfrost-effect-steam-cushion-heat-transfer.json"
  },
  {
    "slug": "cs10-med-orthostatic-hypotension-autonomic-baroreflex",
    "studio": "case-study",
    "title": "Standing Up and Blacking Out: Separating Dehydration From Neurogenic Autonomic Failure by One Heart-Rate Clue",
    "subtitle": "Measuring postural BP drop ($\\ge 20/10$ mmHg within 3 min) alongside compensatory heart-rate rise ($\\Delta \\text{HR}/\\Delta \\text{SBP}$) to pinpoint hypovolemia vs. diabetic/Parkinson baroreflex failure",
    "category": "Medicine",
    "level": "Introductory · Brief",
    "emoji": "🩺",
    "tags": [
      "Medicine",
      "Internal Medicine",
      "Orthostatic Hypotension",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-med-orthostatic-hypotension-autonomic-baroreflex.json"
  },
  {
    "slug": "cs10-psych-dunning-kruger-metacognitive-calibration-debate",
    "studio": "case-study",
    "title": "Do Novices Really Think They’re Geniuses? Separating True Metacognitive Blindness From Statistical Ceiling Artifacts",
    "subtitle": "Re-examining the classic Dunning-Kruger chart—why low performers DON’T out-rate experts in absolute terms, how noise + floor/ceiling effects inflate the curve, and why calibration training still fixes real blind spots",
    "category": "Psychology",
    "level": "Introductory · Brief",
    "emoji": "📈",
    "tags": [
      "Psychology",
      "Metacognition",
      "Dunning-Kruger Audit",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-psych-dunning-kruger-metacognitive-calibration-debate.json"
  },
  {
    "slug": "cs10-hist-zero-positional-notation-brahmagupta-al-khwarizmi",
    "studio": "case-study",
    "title": "Try Multiplying MCMXCIX by CDXLIV: How Indian Positional Zero & Al-Khwarizmi Unlocked Modern Mathematics",
    "subtitle": "Tracing the journey of the placeholder dot (*śūnya*) and Brahmagupta’s 628 CE arithmetic rules for zero from India through Baghdad’s House of Wisdom and Fibonacci’s *Liber Abaci* (1202)",
    "category": "History",
    "level": "Introductory · Brief",
    "emoji": "0️⃣",
    "tags": [
      "History",
      "History of Math",
      "Invention of Zero",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-hist-zero-positional-notation-brahmagupta-al-khwarizmi.json"
  },
  {
    "slug": "cs10-biz-decoy-effect-asymmetric-dominance-pricing",
    "studio": "case-study",
    "title": "How Adding an \"Useless\" Middle Option Doubled Sales of the Most Expensive Subscription Plan",
    "subtitle": "Analyzing Dan Ariely’s *Economist* pricing experiment and asymmetric dominance—why an obviously inferior decoy makes the premium tier look like a no-brainer bargain",
    "category": "Business",
    "level": "Introductory · Brief",
    "emoji": "🏷️",
    "tags": [
      "Business",
      "Pricing Psychology",
      "Decoy Effect",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-biz-decoy-effect-asymmetric-dominance-pricing.json"
  },
  {
    "slug": "cs10-music-circle-of-fifths-key-signatures-modulations",
    "studio": "case-study",
    "title": "One Wheel That Explains Every Key Signature, Every Pop Chord Progression, and Smooth Key Changes",
    "subtitle": "Mapping the Circle of Fifths clockwise (sharps / dominant moves) and counter-clockwise (flats / resolution gravity $V \\to I$) so musicians navigate all 12 major and minor keys without rote memorization",
    "category": "Music",
    "level": "Introductory · Brief",
    "emoji": "⭕",
    "tags": [
      "Music",
      "Music Theory",
      "Circle of Fifths",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-music-circle-of-fifths-key-signatures-modulations.json"
  },
  {
    "slug": "cs10-lang-french-tu-vs-vous-pragmatic-register",
    "studio": "case-study",
    "title": "Why Calling a Parisian Baker \"Tu\" Feels Rude—While Calling a Coworker \"Vous\" Can Feel Cold",
    "subtitle": "Navigating T–V sociolinguistic pronoun boundaries (*tutoiement* vs. *vouvoiement*) across France, Quebec, and Francophone Africa—plus the polite script for switching (`On peut se tutoyer ?`)",
    "category": "Languages",
    "level": "Introductory · Brief",
    "emoji": "🇫🇷",
    "tags": [
      "Languages",
      "French Pragmatics",
      "Tu vs Vous",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-lang-french-tu-vs-vous-pragmatic-register.json"
  },
  {
    "slug": "cs10-clim-vampire-standby-load-building-benchmarking",
    "studio": "case-study",
    "title": "Why an Empty Office Tower at 3 AM Still Burned 58% of Its Peak Daytime Electricity",
    "subtitle": "Auditing commercial building baseload drift—simultaneous heating-and-cooling VAV box fights, stuck economizer dampers, and 24/7 HVAC schedules that retro-commissioning cuts by 25% in months",
    "category": "Climate & Energy",
    "level": "Introductory · Brief",
    "emoji": "🏢",
    "tags": [
      "Climate & Energy",
      "Energy Efficiency",
      "Building Baseload",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-clim-vampire-standby-load-building-benchmarking.json"
  },
  {
    "slug": "cs10-space-gimbal-lock-quaternions-3d-orientation",
    "studio": "case-study",
    "title": "Why Pitching Straight Up to 90° Froze Apollo’s Gyroscope—and Why Modern Drones & Games Use 4D Quaternions",
    "subtitle": "Visualizing Euler-angle Gimbal Lock (two rotational axes collapsing onto one plane, losing a degree of freedom) and how unit quaternions ($q = w + xi + yj + zk$) guarantee smooth, singularity-free 3D rotations",
    "category": "Space & Robotics",
    "level": "Introductory · Brief",
    "emoji": "🧭",
    "tags": [
      "Space & Robotics",
      "3D Kinematics",
      "Quaternions & Gimbal Lock",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-space-gimbal-lock-quaternions-3d-orientation.json"
  },
  {
    "slug": "cs10-law-copyright-vs-patent-vs-trademark-vs-trade-secret",
    "studio": "case-study",
    "title": "Why You Can’t Patent a Recipe Name, Can’t Copyright a Physics Idea, and Shouldn’t Patent the Coca-Cola Formula",
    "subtitle": "Mapping the four pillars of Intellectual Property (Copyright, Patent, Trademark, Trade Secret)—comparing protection scope, disclosure bargain, duration, and independent-creation rules",
    "category": "Law & Policy",
    "level": "Introductory · Brief",
    "emoji": "©️",
    "tags": [
      "Law & Policy",
      "Intellectual Property",
      "Four IP Pillars",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-law-copyright-vs-patent-vs-trademark-vs-trade-secret.json"
  },
  {
    "slug": "cs10-econ-goodharts-law-cobra-effect-perverse-incentives",
    "studio": "case-study",
    "title": "The Cobra Effect: How Paying a Bounty per Dead Cobra Made the City’s Cobra Population Explode",
    "subtitle": "Diagnosing perverse unintended incentives across colonial Delhi bounties, Wells Fargo cross-sell quotas, and developer lines-of-code metrics—and designing incentive-compatible goals",
    "category": "Economics & FinTech",
    "level": "Introductory · Brief",
    "emoji": "🐍",
    "tags": [
      "Economics & FinTech",
      "Incentive Design",
      "Cobra Effect",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-econ-goodharts-law-cobra-effect-perverse-incentives.json"
  },
  {
    "slug": "cs10-ai-context-rot-lost-in-the-middle-retrieval",
    "studio": "case-study",
    "title": "Buried on Page 42 of a 100K Prompt: Diagnosing \"Lost in the Middle\" Context Rot",
    "subtitle": "Why multi-document LLM accuracy forms a U-shaped curve favoring prompt start and end—and how reranking, query-aware compression, and context ordering recover middle facts",
    "category": "AI",
    "level": "Intermediate · Normal",
    "emoji": "📚",
    "tags": [
      "AI",
      "Long Context",
      "Lost in the Middle",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-ai-context-rot-lost-in-the-middle-retrieval.json"
  },
  {
    "slug": "cs10-cyber-idor-broken-object-level-authorization",
    "studio": "case-study",
    "title": "Changing `invoice_id=4091` to `4092`: Why Broken Object-Level Authorization Tops OWASP API Risks",
    "subtitle": "Why switching to random UUIDs only hides—never fixes—missing tenant ownership checks, and how centralized policy middleware (`WHERE id = $1 AND tenant_id = $2`) eliminates IDOR permanently",
    "category": "Cybersecurity",
    "level": "Introductory · Brief",
    "emoji": "🚪",
    "tags": [
      "Cybersecurity",
      "API Security",
      "IDOR & Row-Level Security",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-cyber-idor-broken-object-level-authorization.json"
  },
  {
    "slug": "cs10-eng-venturi-bernoulli-piping-pressure-drop-head",
    "studio": "case-study",
    "title": "Why Shrinking a Pipe Diameter by Half Multiplied Pumping Power by Thirty-Two Times",
    "subtitle": "Applying the Hagen-Poiseuille ($1/D^4$) and Darcy-Weisbach ($1/D^5$) pipe-flow scaling laws to avoid catastrophic undersized-duct energy bills in HVAC, plumbing, and cooling loops",
    "category": "Engineering",
    "level": "Introductory · Brief",
    "emoji": "💧",
    "tags": [
      "Engineering",
      "Fluid Dynamics",
      "Pipe Sizing & Darcy-Weisbach",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-eng-venturi-bernoulli-piping-pressure-drop-head.json"
  },
  {
    "slug": "cs10-math-golden-ratio-fibonacci-phyllotaxis-packing",
    "studio": "case-study",
    "title": "Why Sunflowers Pack Seeds at 137.5°: The Most Irrational Number in Mathematics",
    "subtitle": "Connecting Hurwitz’s continued-fraction approximation theorem ($\\phi = [1;1,1,1,\\dots]$) to botanical phyllotaxis—why rational angles create wasteful spoked gaps while the Golden Angle packs uniformly",
    "category": "Math",
    "level": "Introductory · Brief",
    "emoji": "🌻",
    "tags": [
      "Math",
      "Number Theory",
      "Fibonacci & Packing",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-math-golden-ratio-fibonacci-phyllotaxis-packing.json"
  },
  {
    "slug": "cs10-sci-tardigrade-anhydrobiosis-cryptobiosis-glass-proteins",
    "studio": "case-study",
    "title": "How Microscopic Water Bears Survive -200°C, Vacuum, and Extreme Radiation Without Water",
    "subtitle": "Decoding tardigrade intrinsically disordered CAHS vitrification proteins (turning cytoplasm into protective biological glass) and Dsup DNA-shielding proteins—and how they inspire room-temperature vaccines",
    "category": "Science",
    "level": "Introductory · Brief",
    "emoji": "🐻",
    "tags": [
      "Science",
      "Extremophiles",
      "Tardigrade Biopreservation",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-sci-tardigrade-anhydrobiosis-cryptobiosis-glass-proteins.json"
  },
  {
    "slug": "cs10-med-anaphylaxis-intramuscular-epinephrine-delay",
    "studio": "case-study",
    "title": "Why Benadryl and Steroids Never Stop Anaphylactic Shock—and Why Delayed IM Epinephrine Is the #1 Cause of Death",
    "subtitle": "Comparing slow antihistamine H1-receptor blockade against immediate anterolateral thigh IM epinephrine ($\\alpha_1$ vasoconstriction + $\\beta_2$ bronchodilation + mast-cell stabilization)",
    "category": "Medicine",
    "level": "Introductory · Brief",
    "emoji": "💉",
    "tags": [
      "Medicine",
      "Emergency Medicine",
      "Anaphylaxis & Epinephrine",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-med-anaphylaxis-intramuscular-epinephrine-delay.json"
  },
  {
    "slug": "cs10-psych-zeigarnik-effect-cognitive-offloading-closure",
    "studio": "case-study",
    "title": "Why Unfinished Tasks Nag Your Brain at 2 AM—and How a Two-Minute Concrete Next-Step Plan Quiets Them",
    "subtitle": "Updating Bluma Zeigarnik’s 1927 waiter study with Masicampo & Baumeister’s (2011) discovery that writing a specific implementation plan—not finishing the task—releases intrusive cognitive tension",
    "category": "Psychology",
    "level": "Intermediate · Normal",
    "emoji": "📝",
    "tags": [
      "Psychology",
      "Attention & Productivity",
      "Zeigarnik Effect",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-psych-zeigarnik-effect-cognitive-offloading-closure.json"
  },
  {
    "slug": "cs10-hist-columbian-exchange-potato-caloric-boom",
    "studio": "case-study",
    "title": "How the Andean Potato Doubled Europe’s Calories per Acre—and Triggered 200 Years of Urban Growth",
    "subtitle": "Tracing Nunn & Qian’s econometric proof of the Columbian Exchange crop shock: why blight-resistant underground tubers outlasted raiding armies, fed northern cities, and later exposed Ireland’s monoculture fragility",
    "category": "History",
    "level": "Introductory · Brief",
    "emoji": "🥔",
    "tags": [
      "History",
      "Global History",
      "Columbian Exchange",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-hist-columbian-exchange-potato-caloric-boom.json"
  },
  {
    "slug": "cs10-biz-pareto-80-20-customer-profitability-whale-curve",
    "studio": "case-study",
    "title": "The Whale Curve: Why Your Bottom 20% of Accounts Quietly Consume 100% of Your Operating Profit",
    "subtitle": "Using Activity-Based Costing (ABC) to uncover high-revenue, negative-margin customers who demand bespoke support, rush shipping, and constant returns—and turning them profitable via service tiers",
    "category": "Business",
    "level": "Introductory · Brief",
    "emoji": "🐋",
    "tags": [
      "Business",
      "Management Accounting",
      "Whale Curve & ABC",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-biz-pareto-80-20-customer-profitability-whale-curve.json"
  },
  {
    "slug": "cs10-music-modal-interchange-borrowed-chords-emotion",
    "studio": "case-study",
    "title": "Why One Borrowed Minor-iv Chord (`Fm → C`) Makes Every Pop Chorus and Film Score Sound Instantaneously Bittersweet",
    "subtitle": "Decoding Modal Interchange (borrowing `iv`, `♭VI`, `♭VII`, and `ii°` from Parallel C Minor into C Major) to inject cinematic color without ever losing your tonal center",
    "category": "Music",
    "level": "Intermediate · Normal",
    "emoji": "🎹",
    "tags": [
      "Music",
      "Songwriting & Harmony",
      "Modal Interchange",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-music-modal-interchange-borrowed-chords-emotion.json"
  },
  {
    "slug": "cs10-lang-japanese-hiragana-katakana-kanji-three-scripts",
    "studio": "case-study",
    "title": "Why Japanese Uses THREE Writing Systems in One Single Sentence—and Why Dropping Spaces Actually Works Because of It",
    "subtitle": "Decoding the visual division of labor across Kanji (meaning roots), Hiragana (grammar glue), and Katakana (loanwords, sound effects & emphasis) that lets Japanese readers parse spaceless text effortlessly",
    "category": "Languages",
    "level": "Introductory · Brief",
    "emoji": "🇯🇵",
    "tags": [
      "Languages",
      "Japanese Writing",
      "Three-Script System",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-lang-japanese-hiragana-katakana-kanji-three-scripts.json"
  },
  {
    "slug": "cs10-clim-nuclear-load-following-thermal-cycling-france",
    "studio": "case-study",
    "title": "Can Nuclear Reactors Ramp Up and Down With Wind and Solar? Xenon Poisoning vs. French Load-Following",
    "subtitle": "Separating real reactor physics (Xenon-135 neutron-absorption transients and fixed-cost capex economics) from the myth that nuclear plants can never flex output",
    "category": "Climate & Energy",
    "level": "Intermediate · Normal",
    "emoji": "⚛️",
    "tags": [
      "Climate & Energy",
      "Nuclear Power",
      "Load-Following & Storage",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-clim-nuclear-load-following-thermal-cycling-france.json"
  },
  {
    "slug": "cs10-space-sun-synchronous-orbit-j2-precession-imaging",
    "studio": "case-study",
    "title": "Using Earth’s Equatorial Bulge to Keep a Satellite Crossing Every City at Exactly 10:30 AM All Year Long",
    "subtitle": "Exploiting Earth’s $J_2$ oblateness gravitational torque at a retrograde ~98° inclination so an orbit precesses exactly $+0.9856^\\circ$/day—matching Earth’s orbit around the Sun",
    "category": "Space & Robotics",
    "level": "Intermediate · Normal",
    "emoji": "🌍",
    "tags": [
      "Space & Robotics",
      "Orbital Mechanics",
      "Sun-Synchronous Orbits",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-space-sun-synchronous-orbit-j2-precession-imaging.json"
  },
  {
    "slug": "cs10-law-clickwrap-vs-browsewrap-enforceable-contracts",
    "studio": "case-study",
    "title": "Why a Tiny Footer Link (\"By Using This Site You Agree\") Failed in Court—While One Unchecked Checkbox Held Up",
    "subtitle": "Distinguishing unenforceable Browsewrap links from binding Clickwrap and conspicuous Sign-In-Wrap assent under modern contract law (*Specht v. Netscape*, *Berman v. Freedom Financial*)",
    "category": "Law & Policy",
    "level": "Introductory · Brief",
    "emoji": "☑️",
    "tags": [
      "Law & Policy",
      "Contract Law",
      "Clickwrap vs Browsewrap",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-law-clickwrap-vs-browsewrap-enforceable-contracts.json"
  },
  {
    "slug": "cs10-econ-moral-hazard-deductibles-coinsurance-insurance",
    "studio": "case-study",
    "title": "Why Zero-Deductible Insurance Costs Way More Than You Think: Balancing Risk Sharing Against Moral Hazard",
    "subtitle": "Distinguishing ex-ante Moral Hazard (taking less care once insured) from ex-post Moral Hazard (over-consuming when marginal price drops to $0) and optimizing deductibles + catastrophic out-of-pocket caps",
    "category": "Economics & FinTech",
    "level": "Intermediate · Normal",
    "emoji": "🛡️",
    "tags": [
      "Economics & FinTech",
      "Insurance Economics",
      "Moral Hazard & VBID",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-econ-moral-hazard-deductibles-coinsurance-insurance.json"
  },
  {
    "slug": "cs10-ai-prompt-caching-prefix-kv-reuse-latency",
    "studio": "case-study",
    "title": "Why Putting a Timestamp on Line 1 of Your System Prompt Cost $18,000 Extra per Month",
    "subtitle": "Explaining RadixAttention / Prefix KV Caching—how a single changing token at the start invalidates the entire cached prompt prefix and multiplies Time-to-First-Token by 8×",
    "category": "AI",
    "level": "Introductory · Brief",
    "emoji": "⚡",
    "tags": [
      "AI",
      "LLM Systems",
      "Prefix KV Caching",
      "Brief"
    ],
    "stats": "5 Records · 29 Qs · Brief",
    "estimatedTime": "15–20 min",
    "jsonPath": "/library/cs10-ai-prompt-caching-prefix-kv-reuse-latency.json"
  },
  {
    "slug": "cs10-cyber-password-hashing-argon2id-vs-sha256",
    "studio": "case-study",
    "title": "Why SHA-256 Is Terrible for Passwords—and How Memory-Hard Argon2id Defeats 8-GPU Cracking Rigs",
    "subtitle": "Comparing fast cryptographic digests (150 billion SHA-256 hashes/sec on GPUs) against per-user salted, memory-hard Argon2id that starves parallel ASIC/GPU attackers of RAM bandwidth",
    "category": "Cybersecurity",
    "level": "Intermediate · Normal",
    "emoji": "🔑",
    "tags": [
      "Cybersecurity",
      "Cryptography",
      "Argon2id & Passwords",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-cyber-password-hashing-argon2id-vs-sha256.json"
  },
  {
    "slug": "cs10-eng-stress-concentration-fillet-radius-comet-windows",
    "studio": "case-study",
    "title": "Why Square Airplane Windows Tore Apart the First Jetliners—and Why Rounded Corners Save Lives",
    "subtitle": "Calculating Inglis/Peterson geometric stress concentration factors ($K_t = 1 + 2\\sqrt{a/\\rho}$) behind the 1954 de Havilland Comet cabin failures and everyday fillet design",
    "category": "Engineering",
    "level": "Intermediate · Normal",
    "emoji": "✈️",
    "tags": [
      "Engineering",
      "Fracture Mechanics",
      "Stress Concentration",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-eng-stress-concentration-fillet-radius-comet-windows.json"
  },
  {
    "slug": "cs10-math-pagerank-markov-teleportation-damping",
    "studio": "case-study",
    "title": "How One 15% Random \"Teleport\" Button Made the Entire Web’s Eigenvector Unique and Fast to Compute",
    "subtitle": "Applying the Perron-Frobenius Theorem to Google’s PageRank matrix ($M = d P + \\frac{1-d}{N}\\mathbf{1}\\mathbf{1}^T$) to cure spider traps, dangling sinks, and disconnected web islands",
    "category": "Math",
    "level": "Intermediate · Normal",
    "emoji": "🔎",
    "tags": [
      "Math",
      "Linear Algebra",
      "PageRank & Markov",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-math-pagerank-markov-teleportation-damping.json"
  },
  {
    "slug": "cs10-sci-circadian-rhythm-melanopsin-blue-light-phase-shift",
    "studio": "case-study",
    "title": "Why Dim Overhead LEDs at 11 PM Shifted Your Biological Clock Two Hours—Even Without Conscious Brightness",
    "subtitle": "Tracing non-visual ipRGC melanopsin photoreceptors (peak 480 nm cyan-blue) wiring directly to the hypothalamic Suprachiasmatic Nucleus (SCN) to suppress melatonin and shift circadian phase",
    "category": "Science",
    "level": "Intermediate · Normal",
    "emoji": "🌅",
    "tags": [
      "Science",
      "Chronobiology",
      "Circadian Rhythm",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-sci-circadian-rhythm-melanopsin-blue-light-phase-shift.json"
  },
  {
    "slug": "cs10-med-iron-deficiency-without-anemia-ferritin-hepcidin",
    "studio": "case-study",
    "title": "Exhausted With a \"Normal\" Hemoglobin—and Why Taking Iron Every Other Day Absorbs Better Than Twice Daily",
    "subtitle": "Understanding non-anemic iron deficiency (ferritin <30 ng/mL), inflammatory ferritin false-normalcy (check TSAT), and how morning hepcidin surges make alternate-day oral iron superior",
    "category": "Medicine",
    "level": "Intermediate · Normal",
    "emoji": "🩸",
    "tags": [
      "Medicine",
      "Hematology",
      "Iron & Hepcidin",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-med-iron-deficiency-without-anemia-ferritin-hepcidin.json"
  },
  {
    "slug": "cs10-psych-fundamental-attribution-error-systems-blaming",
    "studio": "case-study",
    "title": "\"He’s Careless\" vs. \"I Had a Rough Morning\": Actor-Observer Asymmetry and Blameless Post-Mortems",
    "subtitle": "Tracing Lee Ross’s Correspondence Bias (over-attributing others’ errors to character traits while blaming our own on context) and how blameless systems post-mortems cut repeat engineering & medical incidents",
    "category": "Psychology",
    "level": "Intermediate · Normal",
    "emoji": "🔍",
    "tags": [
      "Psychology",
      "Social Cognition",
      "Attribution & Post-Mortems",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-psych-fundamental-attribution-error-systems-blaming.json"
  },
  {
    "slug": "cs10-hist-telegraph-time-zones-standardization-1883",
    "studio": "case-study",
    "title": "When Every Town Kept Its Own Noon: How Railroads and Telegraphs Invented Standardized Time Zones",
    "subtitle": "Tracing the 1883 \"Day of Two Noons\" when North American railways replaced 300 conflicting local solar times with four synchronized 15°-longitude zones to prevent fatal head-on collisions",
    "category": "History",
    "level": "Intermediate · Normal",
    "emoji": "🕰️",
    "tags": [
      "History",
      "Infrastructure History",
      "Time Zones 1883",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-hist-telegraph-time-zones-standardization-1883.json"
  },
  {
    "slug": "cs10-biz-kanban-wip-limits-littles-law-cycle-time",
    "studio": "case-study",
    "title": "Why Starting Fewer Projects at Once Cut Delivery Time by 65% Without Hiring Anyone",
    "subtitle": "Applying Little’s Law ($\\text{Cycle Time} = \\frac{\\text{WIP}}{\\text{Throughput}}$) and context-switching overhead to prove why capping Work-in-Progress (WIP) accelerates software and factory flow",
    "category": "Business",
    "level": "Intermediate · Normal",
    "emoji": "📋",
    "tags": [
      "Business",
      "Lean & Agile",
      "Little Law & WIP Limits",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-biz-kanban-wip-limits-littles-law-cycle-time.json"
  },
  {
    "slug": "cs10-music-sidechain-compression-kick-bass-headroom",
    "studio": "case-study",
    "title": "Why Your Kick Drum and 808 Sub-Bass Cancelled Each Other Into a Muddy Mess—and How Sidechain Ducking Fixed Both",
    "subtitle": "Diagnosing low-frequency sub-100 Hz waveform collision, headroom eating on the master limiter, and comparing broadband sidechain pumping vs. transparent multiband sub-only ducking",
    "category": "Music",
    "level": "Intermediate · Normal",
    "emoji": "🎚️",
    "tags": [
      "Music",
      "Electronic Mixing",
      "Sidechain & Sub-Bass",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-music-sidechain-compression-kick-bass-headroom.json"
  },
  {
    "slug": "cs10-lang-spanish-preterite-vs-imperfect-narrative-camera",
    "studio": "case-study",
    "title": "Snapshot vs. Camcorder: Mastering Spanish Preterite vs. Imperfect Through Film Direction",
    "subtitle": "Replacing vague \"completed vs. ongoing\" rules with aspectual framing—how the SAME 10-year event takes Preterite as a bounded plot point or Imperfect as an open background scene, plus meaning-changing verbs (*supe/sabía*)",
    "category": "Languages",
    "level": "Intermediate · Normal",
    "emoji": "🎬",
    "tags": [
      "Languages",
      "Spanish Storytelling",
      "Preterite vs Imperfect",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-lang-spanish-preterite-vs-imperfect-narrative-camera.json"
  },
  {
    "slug": "cs10-clim-urban-sponge-cities-permeable-flood-retention",
    "studio": "case-study",
    "title": "When Concrete Storm Sewers Overflowed Every Decade: How \"Sponge Cities\" Absorb Extreme Cloudbursts",
    "subtitle": "Comparing brittle impervious gray concrete drains against distributed blue-green infrastructure (bioswales, permeable pavers, retention parks, and Copenhagen cloudburst boulevards)",
    "category": "Climate & Energy",
    "level": "Intermediate · Normal",
    "emoji": "🌧️",
    "tags": [
      "Climate & Energy",
      "Urban Resilience",
      "Sponge Cities",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-clim-urban-sponge-cities-permeable-flood-retention.json"
  },
  {
    "slug": "cs10-space-cobot-force-impedance-control-human-safety",
    "studio": "case-study",
    "title": "How Collaborative Factory Robots Work Safely Inches From Humans Without Safety Cages: Impedance Control & ISO 15066",
    "subtitle": "Comparing stiff industrial position loops (which push with full motor force through obstacles) against virtual spring-damper Impedance Control ($F = K\\Delta x + B\\dot{x}$) and joint torque sensing",
    "category": "Space & Robotics",
    "level": "Intermediate · Normal",
    "emoji": "🤝",
    "tags": [
      "Space & Robotics",
      "Collaborative Robotics",
      "Impedance Control",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-space-cobot-force-impedance-control-human-safety.json"
  },
  {
    "slug": "cs10-law-strict-liability-vs-negligence-hand-formula",
    "studio": "case-study",
    "title": "B < P × L: How Judge Learned Hand’s 1947 Barge Formula Turned Negligence Into Risk-Benefit Math",
    "subtitle": "Applying the Calculus of Negligence (*United States v. Carroll Towing*) to compare fault-based negligence ($B < PL$) against Strict Liability for abnormally dangerous activities and autonomous systems",
    "category": "Law & Policy",
    "level": "Intermediate · Normal",
    "emoji": "⚖️",
    "tags": [
      "Law & Policy",
      "Law & Economics",
      "Learned Hand & Torts",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-law-strict-liability-vs-negligence-hand-formula.json"
  },
  {
    "slug": "cs10-econ-inflation-phillips-curve-anchored-expectations",
    "studio": "case-study",
    "title": "Why the 1960s Phillips Curve Broke in the 1970s—and Why Anchored Inflation Expectations Allowed 2023 Disinflation Without Mass Unemployment",
    "subtitle": "Comparing the naive unemployment-inflation trade-off against Friedman-Phelps Expectations-Augmented Phillips Curves ($\\pi_t = \\pi_t^e - \\beta(u_t - u^*) + \\nu_t$) and why central-bank credibility changes the sacrifice ratio",
    "category": "Economics & FinTech",
    "level": "Intermediate · Normal",
    "emoji": "📊",
    "tags": [
      "Economics & FinTech",
      "Monetary Policy",
      "Phillips Curve & Expectations",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-econ-inflation-phillips-curve-anchored-expectations.json"
  },
  {
    "slug": "cs10-ai-structured-outputs-constrained-grammar-fsm",
    "studio": "case-study",
    "title": "Zero JSON Parse Errors Ever Again: How Finite-State Token Masking Guarantees Schema Compliance",
    "subtitle": "Comparing prompt-begging (\"Please output valid JSON!\") against logit-masked Context-Free Grammar (CFG) / FSM constrained decoding—and why forcing schema *before* reasoning hurts math accuracy",
    "category": "AI",
    "level": "Intermediate · Normal",
    "emoji": "🧩",
    "tags": [
      "AI",
      "Structured Outputs",
      "Constrained Decoding",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-ai-structured-outputs-constrained-grammar-fsm.json"
  },
  {
    "slug": "cs10-cyber-zero-trust-lateral-movement-microsegmentation",
    "studio": "case-study",
    "title": "One Phished HVAC Contractor Account to 4,000 Domain Servers: Stopping Flat-Network Lateral Movement",
    "subtitle": "Replacing \"castle-and-moat\" perimeter VPN trust with Zero-Trust mTLS service identity, microsegmentation, and Just-In-Time (JIT) privileged access",
    "category": "Cybersecurity",
    "level": "Intermediate · Long",
    "emoji": "🧱",
    "tags": [
      "Cybersecurity",
      "Enterprise Security",
      "Zero Trust",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-cyber-zero-trust-lateral-movement-microsegmentation.json"
  },
  {
    "slug": "cs10-eng-regenerative-braking-blending-abs-traction",
    "studio": "case-study",
    "title": "Capturing 70% of Kinetic Energy Back Into the Battery: Coordinating Regenerative and Friction Brakes on Ice",
    "subtitle": "Designing brake-by-wire torque blending across electric-motor generation limits, full-battery charge cutoffs, and millisecond ABS wheel-slip handover on icy roads",
    "category": "Engineering",
    "level": "Intermediate · Normal",
    "emoji": "🚗",
    "tags": [
      "Engineering",
      "Electric Vehicles",
      "Regenerative Braking",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-eng-regenerative-braking-blending-abs-traction.json"
  },
  {
    "slug": "cs10-math-bayesian-ab-testing-peeking-alpha-inflation",
    "studio": "case-study",
    "title": "How Checking Your A/B Test Dashboard Every Morning Inflated a 5% False-Positive Rate to 32%",
    "subtitle": "Proving why optional stopping (\"peeking\") ruins fixed-horizon p-values—and how Always-Valid Sequential Testing (mSPRT / Alpha-Spending) lets teams monitor live without lying to themselves",
    "category": "Math",
    "level": "Intermediate · Long",
    "emoji": "🧪",
    "tags": [
      "Math",
      "Experimentation",
      "A/B Testing & Peeking",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-math-bayesian-ab-testing-peeking-alpha-inflation.json"
  },
  {
    "slug": "cs10-sci-piezo-metamaterials-acoustic-cloaking-bandgaps",
    "studio": "case-study",
    "title": "Blocking 200 Hz Highway Roar With a 2-Centimeter Perforated Panel: Acoustic Metamaterials & Local Resonance",
    "subtitle": "Breaking the classical Mass Law of soundproofing ($TL \\propto \\log(f \\cdot m)$) using sub-wavelength Helmholtz resonators and coiled-space acoustic metamaterials",
    "category": "Science",
    "level": "Intermediate · Normal",
    "emoji": "🔊",
    "tags": [
      "Science",
      "Metamaterials",
      "Acoustics",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-sci-piezo-metamaterials-acoustic-cloaking-bandgaps.json"
  },
  {
    "slug": "cs10-med-placebo-nocebo-descending-opioid-modulation",
    "studio": "case-study",
    "title": "How Naloxone Blocked a Sugar Pill’s Pain Relief: The Real Neurobiology of Placebo & Nocebo Effects",
    "subtitle": "Mapping descending prefrontal-PAG endogenous opioid/endocannabinoid pain modulation (placebo) vs. cholecystokinin (CCK) anxiety amplification (nocebo)—and why \"sham\" never shrinks tumors",
    "category": "Medicine",
    "level": "Intermediate · Long",
    "emoji": "🧠",
    "tags": [
      "Medicine",
      "Neurobiology",
      "Placebo & Nocebo",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-med-placebo-nocebo-descending-opioid-modulation.json"
  },
  {
    "slug": "cs10-psych-cognitive-load-theory-worked-examples-expertise",
    "studio": "case-study",
    "title": "Why Pure \"Discovery Learning\" Stalled Novices—and Why Worked Examples Backfired on Experts",
    "subtitle": "Applying John Sweller’s Cognitive Load Theory (Intrinsic, Extraneous, Germane load) and the Expertise Reversal Effect to tailor instruction from novice scaffolding to independent problem solving",
    "category": "Psychology",
    "level": "Intermediate · Long",
    "emoji": "📚",
    "tags": [
      "Psychology",
      "Educational Psych",
      "Cognitive Load Theory",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-psych-cognitive-load-theory-worked-examples-expertise.json"
  },
  {
    "slug": "cs10-hist-penicillin-deep-tank-fermentation-scaleup-1943",
    "studio": "case-study",
    "title": "Discovering Penicillin Took One Petri Dish—Making Enough for D-Day Took Corn Steep Liquor and a Cantaloupe in Peoria",
    "subtitle": "Why Fleming’s 1928 mold sat unused for 12 years until Florey, Chain, Margaret Hutchinson, and USDA Peoria engineers solved deep-tank aerated fermentation and scaled output 10,000×",
    "category": "History",
    "level": "Intermediate · Long",
    "emoji": "💊",
    "tags": [
      "History",
      "Bioprocess Engineering",
      "Penicillin Scale-Up",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-hist-penicillin-deep-tank-fermentation-scaleup-1943.json"
  },
  {
    "slug": "cs10-biz-switching-costs-data-gravity-enterprise-moat",
    "studio": "case-study",
    "title": "Why Companies Stay on a Clunky 1998 ERP System Even When Modern Rivals Are Half the Price",
    "subtitle": "Mapping the five layers of enterprise switching costs (procedural muscle memory, custom workflow integrations, compliance audit trails, data migration risk, and career risk) behind durable B2B moats",
    "category": "Business",
    "level": "Intermediate · Normal",
    "emoji": "🏰",
    "tags": [
      "Business",
      "Competitive Strategy",
      "Switching Costs & Moats",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-biz-switching-costs-data-gravity-enterprise-moat.json"
  },
  {
    "slug": "cs10-music-haas-precedence-effect-stereo-width-mono-collapse",
    "studio": "case-study",
    "title": "Wide as a Stadium in Headphones, Completely Vanished on a Phone Speaker: The Haas Effect & Mono Compatibility",
    "subtitle": "Understanding the psychoacoustic Precedence Effect (1–35 ms inter-aural delay creating ultra-wide stereo) and why summing a Haas-delayed twin to mono creates severe hollow comb-filter cancellation",
    "category": "Music",
    "level": "Intermediate · Long",
    "emoji": "🎧",
    "tags": [
      "Music",
      "Stereo Imaging",
      "Haas Effect & Mono",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-music-haas-precedence-effect-stereo-width-mono-collapse.json"
  },
  {
    "slug": "cs10-lang-mandarin-character-radicals-phono-semantic-85pct",
    "studio": "case-study",
    "title": "The 85% Secret of Chinese Characters: Almost None Are Pure Pictures—They Are Meaning + Sound Compounds",
    "subtitle": "Decoding *xíngshēngzì* (phono-semantic compounds like `妈/骂/码/蚂` sharing sound `mǎ` with water/female/mouth/insect radicals) to cut Mandarin reading memory load by 70%",
    "category": "Languages",
    "level": "Intermediate · Normal",
    "emoji": "🀄",
    "tags": [
      "Languages",
      "Mandarin Literacy",
      "Phono-Semantic Radicals",
      "Normal"
    ],
    "stats": "5 Records · 29 Qs · Normal",
    "estimatedTime": "25–35 min",
    "jsonPath": "/library/cs10-lang-mandarin-character-radicals-phono-semantic-85pct.json"
  },
  {
    "slug": "cs10-clim-methane-enteric-fermentation-red-seaweed-feed",
    "studio": "case-study",
    "title": "Why Methane Heats 80× Faster Over 20 Years—and How 0.2% Red Seaweed or 3-NOP Cuts Cattle Emissions 50–80%",
    "subtitle": "Distinguishing short-lived climate pollutants ($CH_4$ ~12-year half-life) from millennial $CO_2$, and evaluating bromoform *Asparagopsis* algae vs. synthetic 3-NOP enzyme inhibitors in dairy & grazing cattle",
    "category": "Climate & Energy",
    "level": "Intermediate · Long",
    "emoji": "🐄",
    "tags": [
      "Climate & Energy",
      "Agriculture & Methane",
      "Enteric Inhibitors",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-clim-methane-enteric-fermentation-red-seaweed-feed.json"
  },
  {
    "slug": "cs10-space-spacecraft-thermal-control-vacuum-radiators",
    "studio": "case-study",
    "title": "Why Space Isn’t \"Freezing Cold\" for a Satellite—It’s a Thermos Bottle Where Overheating Kills Electronics",
    "subtitle": "Solving radiative heat balance in vacuum ($P = \\varepsilon \\sigma A T^4$) with zero air convection—using gold Multi-Layer Insulation (MLI), low-$\\alpha/\\varepsilon$ white radiators, and heat pipes",
    "category": "Space & Robotics",
    "level": "Intermediate · Long",
    "emoji": "🌡️",
    "tags": [
      "Space & Robotics",
      "Spacecraft Thermal",
      "Vacuum Radiation",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-space-spacecraft-thermal-control-vacuum-radiators.json"
  },
  {
    "slug": "cs10-law-gdpr-data-minimization-consent-fatigue-dark-patterns",
    "studio": "case-study",
    "title": "Why Cookie Popups Made the Web Annoying Without Making Privacy Better—and How Purpose Limitation & GPC Actually Work",
    "subtitle": "Evaluating GDPR / ePrivacy consent-banner fatigue and dark-pattern asymmetry (\"1-click Accept All\" vs. \"47-toggle Reject\") against Data Minimization, Global Privacy Control (GPC) browser signals, and privacy-by-design",
    "category": "Law & Policy",
    "level": "Intermediate · Long",
    "emoji": "🍪",
    "tags": [
      "Law & Policy",
      "Privacy Regulation",
      "GDPR & Global Privacy Control",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-law-gdpr-data-minimization-consent-fatigue-dark-patterns.json"
  },
  {
    "slug": "cs10-econ-buy-now-pay-later-bnpl-phantom-debt-credit",
    "studio": "case-study",
    "title": "0% Interest, 4 Easy Installments—How Merchant-Funded BNPL Built a Blind Spot of \"Phantom Debt\"",
    "subtitle": "Dissecting Buy Now Pay Later unit economics (4–6% merchant discount rate vs. 2% cards, rapid 6-week capital turns) alongside cross-lender loan stacking hidden from traditional credit bureaus",
    "category": "Economics & FinTech",
    "level": "Intermediate · Long",
    "emoji": "🛍️",
    "tags": [
      "Economics & FinTech",
      "Consumer FinTech",
      "BNPL & Phantom Debt",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-econ-buy-now-pay-later-bnpl-phantom-debt-credit.json"
  },
  {
    "slug": "cs10-ai-test-time-compute-verifiers-process-rewards",
    "studio": "case-study",
    "title": "When a Smaller Model Thinking for 30 Seconds Beat a 14× Larger Model Answering Instantly",
    "subtitle": "Comparing pretraining compute scaling against Test-Time Compute scaling (Best-of-N, Process Reward Models, and tree search) where inference FLOPs trade off directly against model size",
    "category": "AI",
    "level": "Advanced · Long",
    "emoji": "♟️",
    "tags": [
      "AI",
      "Reasoning Models",
      "Test-Time Compute",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-ai-test-time-compute-verifiers-process-rewards.json"
  },
  {
    "slug": "cs10-cyber-certificate-transparency-rogue-ca-mitm",
    "studio": "case-study",
    "title": "When a Compromised Certificate Authority Minted Fake Google TLS Certs—and How Merkle Audit Logs Caught Them",
    "subtitle": "Tracing the 2011 DigiNotar crisis and how Certificate Transparency (append-only Merkle trees + Signed Certificate Timestamps) plus DNS CAA records turned hidden CA breaches into public alarms",
    "category": "Cybersecurity",
    "level": "Advanced · Very Long",
    "emoji": "📜",
    "tags": [
      "Cybersecurity",
      "PKI & TLS",
      "Certificate Transparency",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-cyber-certificate-transparency-rogue-ca-mitm.json"
  },
  {
    "slug": "cs10-eng-seismic-base-isolation-period-shifting-buildings",
    "studio": "case-study",
    "title": "Floating a 100,000-Ton Hospital on Rubber-and-Lead Bearings: How Seismic Base Isolation Defeats Earthquakes",
    "subtitle": "Using earthquake response spectra to shift a building’s natural vibration period from resonant 0.5 seconds out to calm 3.0 seconds—cutting floor accelerations by 75%",
    "category": "Engineering",
    "level": "Intermediate · Long",
    "emoji": "🏢",
    "tags": [
      "Engineering",
      "Earthquake Engineering",
      "Base Isolation",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-eng-seismic-base-isolation-period-shifting-buildings.json"
  },
  {
    "slug": "cs10-math-reed-solomon-polynomial-erasure-coding",
    "studio": "case-study",
    "title": "How a Scratched QR Code, a Deep-Space Probe, and AWS S3 Survive Missing Data: Reed-Solomon Polynomials",
    "subtitle": "Using finite-field ($GF(2^8)$) polynomial interpolation—any $k$ points uniquely determine a degree-$(k-1)$ curve—to reconstruct lost disk drives and corrupted bytes with minimal storage overhead",
    "category": "Math",
    "level": "Advanced · Long",
    "emoji": "💿",
    "tags": [
      "Math",
      "Coding Theory",
      "Reed-Solomon",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-math-reed-solomon-polynomial-erasure-coding.json"
  },
  {
    "slug": "cs10-sci-coral-bleaching-zooxanthellae-thermal-oxidative",
    "studio": "case-study",
    "title": "Why Just +1.5°C Above Summer Peak Forces Corals to Evict Their Own Solar Power Plants",
    "subtitle": "Tracing Degree Heating Weeks (DHW), photosystem-II Reactive Oxygen Species (ROS) toxicity in symbiotic *Symbiodiniaceae* algae, and heat-tolerant symbiont shuffling + assisted evolution",
    "category": "Science",
    "level": "Intermediate · Long",
    "emoji": "🪸",
    "tags": [
      "Science",
      "Marine Ecology",
      "Coral Bleaching",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-sci-coral-bleaching-zooxanthellae-thermal-oxidative.json"
  },
  {
    "slug": "cs10-med-diabetic-neuropathy-microvascular-hba1c-variability",
    "studio": "case-study",
    "title": "Identical 7.0% HbA1c, Opposite Complication Risk: Why CGM Time-in-Range & Glycemic Variability Matter",
    "subtitle": "Comparing a smooth 150 mg/dL glucose trace against wild 55-to-310 mg/dL roller-coaster swings that share the exact same 3-month HbA1c average yet drive far greater endothelial oxidative stress and hypoglycemia",
    "category": "Medicine",
    "level": "Intermediate · Long",
    "emoji": "📈",
    "tags": [
      "Medicine",
      "Endocrinology",
      "CGM & Time-in-Range",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-med-diabetic-neuropathy-microvascular-hba1c-variability.json"
  },
  {
    "slug": "cs10-psych-affective-forecasting-impact-bias-immune-neglect",
    "studio": "case-study",
    "title": "Why Both Winning the Promotion and Failing the Exam Affect Happiness Half as Long as You Predict",
    "subtitle": "Dissecting Daniel Gilbert’s Impact Bias (focalism + psychological immune neglect) showing why humans consistently overestimate the duration and intensity of future emotional highs and lows",
    "category": "Psychology",
    "level": "Intermediate · Very Long",
    "emoji": "🌤️",
    "tags": [
      "Psychology",
      "Well-Being Science",
      "Affective Forecasting",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-psych-affective-forecasting-impact-bias-immune-neglect.json"
  },
  {
    "slug": "cs10-hist-polynesians-non-instrument-wayfinding-star-compass",
    "studio": "case-study",
    "title": "Crossing 4,000 Kilometers of Open Pacific Without a Compass or Map: Polynesian Star-Compass & Swell Wayfinding",
    "subtitle": "Reconstructing Mau Piailug and the 1976 *Hōkūleʻa* voyage—integrating horizon rising/setting star houses, multi-directional ocean-swell refraction off distant atolls, and seabird flight corridors",
    "category": "History",
    "level": "Intermediate · Very Long",
    "emoji": "⛵",
    "tags": [
      "History",
      "Navigation & Culture",
      "Polynesian Wayfinding",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-hist-polynesians-non-instrument-wayfinding-star-compass.json"
  },
  {
    "slug": "cs10-biz-innovation-explore-vs-exploit-ambidextrous-org",
    "studio": "case-study",
    "title": "Why Kodak Invented the Digital Camera in 1975—and Still Went Bankrupt in 2012",
    "subtitle": "Resolving James March’s Exploration vs. Exploitation trade-off via Charles O’Reilly & Michael Tushman’s Ambidextrous Organization (separate metrics, culture, and senior-level resource protection)",
    "category": "Business",
    "level": "Intermediate · Long",
    "emoji": "🧭",
    "tags": [
      "Business",
      "Organizational Strategy",
      "Ambidextrous Org",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-biz-innovation-explore-vs-exploit-ambidextrous-org.json"
  },
  {
    "slug": "cs10-music-sympathetic-resonance-piano-sustain-pedals",
    "studio": "case-study",
    "title": "How Pressing the Piano Sustain Pedal Turns One Single Note Into a Lush Choir of 200 Vibrating Strings",
    "subtitle": "Analyzing acoustic sympathetic string coupling across the spruce soundboard bridge, harmonic partial matching (octave, twelfth, double-octave), and why early digital samples sounded dry without resonance modeling",
    "category": "Music",
    "level": "Intermediate · Very Long",
    "emoji": "🎹",
    "tags": [
      "Music",
      "Musical Acoustics",
      "Sympathetic Resonance",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-music-sympathetic-resonance-piano-sustain-pedals.json"
  },
  {
    "slug": "cs10-lang-zipfs-law-word-frequency-80-20-vocabulary",
    "studio": "case-study",
    "title": "Why the Top 2,000 Words Cover 85% of Daily Speech—Yet the Final 10% Takes 10,000 More Words (Zipf’s Law)",
    "subtitle": "Applying Zipf’s Power Law ($f(r) \\propto 1/r$) to language-learning ROI—explaining why frequency-ordered core decks rocket beginners to A2/B1 fast while the \"Intermediate Plateau\" requires massive wide reading",
    "category": "Languages",
    "level": "Intermediate · Long",
    "emoji": "📊",
    "tags": [
      "Languages",
      "Corpus Linguistics",
      "Zipf Law & Vocabulary",
      "Long"
    ],
    "stats": "10 Records · 47 Qs · Long",
    "estimatedTime": "45–60 min",
    "jsonPath": "/library/cs10-lang-zipfs-law-word-frequency-80-20-vocabulary.json"
  },
  {
    "slug": "cs10-clim-offshore-wind-wake-steering-floating-turbines",
    "studio": "case-study",
    "title": "Deliberately Aiming the Front Wind Turbine Slightly Off-Wind Boosted the Whole Offshore Farm’s Power by 8%",
    "subtitle": "Solving downstream aerodynamic wake-deficit losses (10–25% of offshore wind output) using cooperative yaw wake steering and unlocking deep-water coastlines via floating semi-submersible platforms",
    "category": "Climate & Energy",
    "level": "Advanced · Very Long",
    "emoji": "🌬️",
    "tags": [
      "Climate & Energy",
      "Offshore Wind",
      "Wake Steering",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-clim-offshore-wind-wake-steering-floating-turbines.json"
  },
  {
    "slug": "cs10-space-foundation-models-robot-imitation-vla-diffusion-policy",
    "studio": "case-study",
    "title": "Why Averaging Two Good Robot Demonstrations Smashed Straight Into the Wall—and How Diffusion Policy Fixed Multimodal Action",
    "subtitle": "Solving behavioral-cloning mode-averaging and compounding covariate shift with Action-Chunking Diffusion Policies and Vision-Language-Action (VLA) foundation models",
    "category": "Space & Robotics",
    "level": "Advanced · Very Long",
    "emoji": "🦾",
    "tags": [
      "Space & Robotics",
      "Embodied AI",
      "Diffusion Policy & VLAs",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-space-foundation-models-robot-imitation-vla-diffusion-policy.json"
  },
  {
    "slug": "cs10-law-medical-malpractice-defensive-medicine-safe-harbors",
    "studio": "case-study",
    "title": "Ordering $50 Billion in Unnecessary CT Scans \"Just in Case\": Defensive Medicine, Disclosure-and-Apology, and Clinical Safe Harbors",
    "subtitle": "Analyzing how adversarial tort uncertainty drives low-value over-testing (exposing patients to radiation & false positives) while Michigan-style Communication-and-Resolution Programs (CRPs) slash both lawsuits and patient harm",
    "category": "Law & Policy",
    "level": "Intermediate · Very Long",
    "emoji": "🏥",
    "tags": [
      "Law & Policy",
      "Health Law",
      "Defensive Medicine & CRP",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-law-medical-malpractice-defensive-medicine-safe-harbors.json"
  },
  {
    "slug": "cs10-econ-private-credit-direct-lending-shadow-illiquidity",
    "studio": "case-study",
    "title": "Smooth Returns or Stale Marks? Inside the $1.7 Trillion Private Credit Boom and \"Volatility Laundering\"",
    "subtitle": "Analyzing why post-2008 Basel bank rules pushed corporate lending into private credit funds—separating real illiquidity-premium & bespoke-covenant value from appraisal-lag smoothness and PIK-interest warning signs",
    "category": "Economics & FinTech",
    "level": "Advanced · Very Long",
    "emoji": "💼",
    "tags": [
      "Economics & FinTech",
      "Credit Markets",
      "Private Credit",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-econ-private-credit-direct-lending-shadow-illiquidity.json"
  },
  {
    "slug": "cs10-ai-differential-privacy-sgd-memorization-canary",
    "studio": "case-study",
    "title": "Extracting Real Credit-Card Numbers From a Fine-Tuned Model—and Stopping It With DP-SGD",
    "subtitle": "Measuring unintended verbatim memorization via Secret-Sharer canary exposure and applying Abadi’s DP-SGD (per-sample gradient clipping + calibrated Gaussian noise) without destroying utility",
    "category": "AI",
    "level": "Advanced · Very Long",
    "emoji": "🔐",
    "tags": [
      "AI",
      "Privacy ML",
      "DP-SGD & Memorization",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-ai-differential-privacy-sgd-memorization-canary.json"
  },
  {
    "slug": "cs10-cyber-ransomware-immutable-backups-321-rule",
    "studio": "case-study",
    "title": "Why Having Daily Off-Site Cloud Backups Still Left a Hospital Paying Ransom",
    "subtitle": "Tracing how ransomware operators hunt backup consoles first using stolen Active Directory admin tokens—and how WORM Object Lock + separate identity planes guarantee un-deletable recovery",
    "category": "Cybersecurity",
    "level": "Intermediate · Very Long",
    "emoji": "💾",
    "tags": [
      "Cybersecurity",
      "Incident Response",
      "Immutable Backups",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-cyber-ransomware-immutable-backups-321-rule.json"
  },
  {
    "slug": "cs10-eng-database-b-tree-vs-lsm-tree-write-amplification",
    "studio": "case-study",
    "title": "Why an Append-Only LSM-Tree Ingested 10× More IoT Writes per Second Than a Classic B-Tree—and Where It Paid the Price",
    "subtitle": "Comparing in-place random 4 KB B-Tree page updates against Log-Structured Merge-Trees (MemTable → SSTables → Bloom Filters → Compaction) across write, read, and space amplification",
    "category": "Engineering",
    "level": "Advanced · Very Long",
    "emoji": "🗄️",
    "tags": [
      "Engineering",
      "Database Internals",
      "B-Trees vs LSM-Trees",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-eng-database-b-tree-vs-lsm-tree-write-amplification.json"
  },
  {
    "slug": "cs10-math-chaos-lyapunov-exponent-weather-predictability",
    "studio": "case-study",
    "title": "Why Weather Forecasts Fail Past 14 Days—Even With Infinite Supercomputers (Yet Climate Is Still Predictable)",
    "subtitle": "Calculating positive Lyapunov exponents ($|\\delta(t)| \\approx |\\delta_0| e^{\\lambda t}$) in Edward Lorenz’s deterministic chaos—and distinguishing initial-value trajectory chaos from boundary-value attractor statistics",
    "category": "Math",
    "level": "Advanced · Very Long",
    "emoji": "🦋",
    "tags": [
      "Math",
      "Dynamical Systems",
      "Chaos & Lorenz",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-math-chaos-lyapunov-exponent-weather-predictability.json"
  },
  {
    "slug": "cs10-sci-bacteriophage-crispr-arms-race-anti-crispr",
    "studio": "case-study",
    "title": "Four Billion Years of Molecular Warfare: How Phages Evolved Anti-CRISPR \"Off-Switches\" Against Bacterial Immune Systems",
    "subtitle": "Tracing bacterial CRISPR-Cas adaptive spacer acquisition, PAM-site escape mutations, jumbo-phage protein-shell nuclei, and Acr anti-CRISPR proteins now used as precision gene-editing safety brakes",
    "category": "Science",
    "level": "Advanced · Very Long",
    "emoji": "🧬",
    "tags": [
      "Science",
      "Molecular Biology",
      "CRISPR & Phage Arms Race",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-sci-bacteriophage-crispr-arms-race-anti-crispr.json"
  },
  {
    "slug": "cs10-med-precision-oncology-liquid-biopsy-ctdna-mrd",
    "studio": "case-study",
    "title": "Catching Relapse Eight Months Before Any CT Scan Can See It: Circulating Tumor DNA (ctDNA) Minimal Residual Disease",
    "subtitle": "Distinguishing tumor-informed ultra-deep ctDNA sequencing from clonal hematopoiesis (CHIP) false positives to guide who truly needs adjuvant chemotherapy after cancer surgery",
    "category": "Medicine",
    "level": "Advanced · Very Long",
    "emoji": "🔬",
    "tags": [
      "Medicine",
      "Oncology",
      "Liquid Biopsy & ctDNA",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-med-precision-oncology-liquid-biopsy-ctdna-mrd.json"
  },
  {
    "slug": "cs10-psych-false-consensus-pluralistic-ignorance-norms",
    "studio": "case-study",
    "title": "When Everyone in the Room Privately Disagrees—Yet Stays Silent Thinking Everyone Else Loves It",
    "subtitle": "Distinguishing False Consensus from Pluralistic Ignorance (Miller & McFarland) across college binge drinking, silent classroom confusion, toxic workplace norms, and sudden preference cascades",
    "category": "Psychology",
    "level": "Advanced · Extremely Long",
    "emoji": "👥",
    "tags": [
      "Psychology",
      "Group Dynamics",
      "Pluralistic Ignorance",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-psych-false-consensus-pluralistic-ignorance-norms.json"
  },
  {
    "slug": "cs10-hist-bell-labs-transistor-research-ecosystem-1947",
    "studio": "case-study",
    "title": "Inside Murray Hill: How One Lab Invented the Transistor, Information Theory, Solar Cells, Lasers, and UNIX",
    "subtitle": "Dissecting Mervin Kelly’s Bell Labs organizational architecture—mixing quantum theorists with metallurgists along one long corridor, protected by patient monopoly funding and mandatory open patent licensing (1956 Consent Decree)",
    "category": "History",
    "level": "Intermediate · Very Long",
    "emoji": "📻",
    "tags": [
      "History",
      "History of Innovation",
      "Bell Labs Ecosystem",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-hist-bell-labs-transistor-research-ecosystem-1947.json"
  },
  {
    "slug": "cs10-biz-counter-positioning-incumbent-paralysis-netflix",
    "studio": "case-study",
    "title": "How Eliminating Late Fees Created a Strategic Trap Blockbuster Literally Could Not Copy",
    "subtitle": "Applying Hamilton Helmer’s Counter-Positioning power—designing a superior business model that destroys an incumbent’s core profit engine if they try to imitate it (Netflix vs. Blockbuster, Vanguard vs. Active Funds)",
    "category": "Business",
    "level": "Advanced · Very Long",
    "emoji": "♟️",
    "tags": [
      "Business",
      "7 Powers Strategy",
      "Counter-Positioning",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-biz-counter-positioning-incumbent-paralysis-netflix.json"
  },
  {
    "slug": "cs10-music-spectral-centroid-envelope-instrument-timbre",
    "studio": "case-study",
    "title": "Cut Off the First 50 Milliseconds of a Trumpet and a Violin—and Even Professional Musicians Can’t Tell Them Apart",
    "subtitle": "Decomposing auditory timbre into Attack Transients, Spectral Centroid, Odd/Even Harmonic Ratios, and Formant Envelopes—explaining how the ear identifies instruments in 40 milliseconds",
    "category": "Music",
    "level": "Advanced · Extremely Long",
    "emoji": "🎺",
    "tags": [
      "Music",
      "Psychoacoustics",
      "Timbre & Transients",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-music-spectral-centroid-envelope-instrument-timbre.json"
  },
  {
    "slug": "cs10-lang-phonemic-categorization-infant-perceptual-narrowing",
    "studio": "case-study",
    "title": "Citizens of the World at 6 Months, Specialists by 12 Months: Perceptual Narrowing and Adult Accent Retraining",
    "subtitle": "Tracing Patricia Kuhl’s Native Language Magnet theory—why 6-month-old babies hear every Hindi/Japanese/English contrast effortlessly, how neural pruning tunes adult ears, and how High-Variability Phonetic Training (HVPT) re-opens adult discrimination",
    "category": "Languages",
    "level": "Intermediate · Very Long",
    "emoji": "👶",
    "tags": [
      "Languages",
      "Psycholinguistics",
      "Perceptual Narrowing & HVPT",
      "Very Long"
    ],
    "stats": "10 Records · 47 Qs · Very Long",
    "estimatedTime": "65–90 min",
    "jsonPath": "/library/cs10-lang-phonemic-categorization-infant-perceptual-narrowing.json"
  },
  {
    "slug": "cs10-clim-critical-minerals-copper-electrification-recycling",
    "studio": "case-study",
    "title": "Copper Is the New Oil? Evaluating Critical-Mineral Bottlenecks, Substitution, and Urban Mining in the Energy Transition",
    "subtitle": "Comparing fossil-fuel *burn-once* extraction (~15 billion tons/yr) against *build-once-and-recycle* clean-tech minerals (~40 million tons/yr), declining ore grades, direct lithium extraction, and aluminum/LFP substitution",
    "category": "Climate & Energy",
    "level": "Advanced · Extremely Long",
    "emoji": "⛏️",
    "tags": [
      "Climate & Energy",
      "Energy Transition",
      "Critical Minerals",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-clim-critical-minerals-copper-electrification-recycling.json"
  },
  {
    "slug": "cs10-space-in-situ-resource-utilization-mars-sabatier-moxie",
    "studio": "case-study",
    "title": "Living Off the Martian Sky: Why Making Return Rocket Fuel on Mars Slashes Earth Launch Mass by 70%",
    "subtitle": "Analyzing Perseverance’s MOXIE solid-oxide $CO_2$ electrolysis and Sabatier methanation ($CO_2 + 4H_2 \\to CH_4 + 2H_2O$) across the gear-ratio tyranny of Earth-to-Mars round-trip rocketry",
    "category": "Space & Robotics",
    "level": "Advanced · Extremely Long",
    "emoji": "🔴",
    "tags": [
      "Space & Robotics",
      "Mars Exploration",
      "ISRU & MOXIE",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-space-in-situ-resource-utilization-mars-sabatier-moxie.json"
  },
  {
    "slug": "cs10-law-international-arbitration-icsid-isds-sovereignty",
    "studio": "case-study",
    "title": "When a Foreign Corporation Sues a Sovereign Nation Over a Climate Law: Investor-State Dispute Settlement (ISDS)",
    "subtitle": "Weighing the original goal of bilateral investment treaties (deterring arbitrary expropriation to unlock capital) against \"regulatory chill\" over public-health and phase-out policies—and modern treaty reforms",
    "category": "Law & Policy",
    "level": "Advanced · Extremely Long",
    "emoji": "🌐",
    "tags": [
      "Law & Policy",
      "International Trade Law",
      "ISDS & Sovereignty",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-law-international-arbitration-icsid-isds-sovereignty.json"
  },
  {
    "slug": "cs10-econ-sovereign-default-holdout-creditors-collective-action",
    "studio": "case-study",
    "title": "How 7% Holdout Bondholders Seized an Argentine Naval Ship—and How Collective Action Clauses Fixed Sovereign Restructurings",
    "subtitle": "Tracing the classic game-theoretic free-rider holdout trap (*NML Capital v. Argentina* *pari passu* injunction) and how ICMA aggregated Collective Action Clauses (CACs) restored orderly national debt workouts",
    "category": "Economics & FinTech",
    "level": "Advanced · Extremely Long",
    "emoji": "🏛️",
    "tags": [
      "Economics & FinTech",
      "Sovereign Debt",
      "Collective Action Clauses",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-econ-sovereign-default-holdout-creditors-collective-action.json"
  },
  {
    "slug": "cs10-ai-eval-contamination-goodhart-benchmark-saturation",
    "studio": "case-study",
    "title": "94% on GSM8K, 58% When You Change the Names and Numbers: Auditing Benchmark Contamination",
    "subtitle": "Using GSM-Symbolic perturbation testing, n-gram/min-k% memorization forensics, and rolling live-contest benchmarks (LiveBench / LiveCodeBench) to tell real reasoning from web-crawl leakage",
    "category": "AI",
    "level": "Advanced · Extremely Long",
    "emoji": "🧪",
    "tags": [
      "AI",
      "AI Evaluation",
      "Benchmark Contamination",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-ai-eval-contamination-goodhart-benchmark-saturation.json"
  },
  {
    "slug": "cs10-cyber-hardware-supply-chain-tpm-measured-boot-attestation",
    "studio": "case-study",
    "title": "Trusting Silicon From Power-On to Cloud API: Hardware Roots of Trust, TPM PCRs, and Remote Attestation",
    "subtitle": "Tracing cryptographic chain-of-trust hash extensions ($\\text{PCR}_{new} = H(\\text{PCR}_{old} \\| \\text{measurement})$) across immutable boot ROM, UEFI, kernel, and remote attestation tokens",
    "category": "Cybersecurity",
    "level": "Advanced · Extremely Long",
    "emoji": "🛡️",
    "tags": [
      "Cybersecurity",
      "Hardware Security",
      "TPM & Measured Boot",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-cyber-hardware-supply-chain-tpm-measured-boot-attestation.json"
  },
  {
    "slug": "cs10-eng-silicon-photonics-co-packaged-optics-interconnect",
    "studio": "case-study",
    "title": "Hitting the Copper Wall at 224 Gbps: How Silicon Photonics & Co-Packaged Optics Keep AI Clusters Scaling",
    "subtitle": "Analyzing high-frequency copper skin-effect attenuation ($\\propto \\sqrt{f}$) and dielectric loss that restrict electrical reach to <1 meter—and how Mach-Zehnder optical modulators + WDM lasers slash picojoules per bit",
    "category": "Engineering",
    "level": "Advanced · Extremely Long",
    "emoji": "💡",
    "tags": [
      "Engineering",
      "Photonics & AI Hardware",
      "Co-Packaged Optics",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-eng-silicon-photonics-co-packaged-optics-interconnect.json"
  },
  {
    "slug": "cs10-math-elliptic-curve-zero-knowledge-snarks-proofs",
    "studio": "case-study",
    "title": "Proving You Know a Secret—and Ran a Million-Step Program Honestly—Without Revealing a Single Input",
    "subtitle": "Building intuition for Zero-Knowledge Succinct Proofs (zk-SNARKs): arithmetic circuits, Schwartz-Zippel polynomial identity checks, and why verification takes 5 milliseconds regardless of program size",
    "category": "Math",
    "level": "Advanced · Extremely Long",
    "emoji": "🕵️",
    "tags": [
      "Math",
      "Applied Cryptography",
      "Zero-Knowledge Proofs",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-math-elliptic-curve-zero-knowledge-snarks-proofs.json"
  },
  {
    "slug": "cs10-sci-gravitational-lensing-einstein-rings-dark-matter",
    "studio": "case-study",
    "title": "Weighing Invisible Dark Matter With Warped Starlight: Strong Lensing, Weak Shear, and the Bullet Cluster",
    "subtitle": "Applying General Relativity light deflection ($\\hat{\\alpha} = \\frac{4GM}{c^2 b}$) across Einstein rings, galaxy-cluster weak-lensing maps, and why colliding clusters separate X-ray gas from gravitational mass",
    "category": "Science",
    "level": "Advanced · Extremely Long",
    "emoji": "🌌",
    "tags": [
      "Science",
      "Astrophysics",
      "Gravitational Lensing",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-sci-gravitational-lensing-einstein-rings-dark-matter.json"
  },
  {
    "slug": "cs10-med-malignant-hyperthermia-ryanodine-dantrolene",
    "studio": "case-study",
    "title": "End-Tidal CO2 Tripling in Six Minutes Under Anesthesia: Recognizing Malignant Hyperthermia Before Fever Ever Appears",
    "subtitle": "Tracing autosomal-dominant *RYR1* calcium-channel meltdown triggered by sevoflurane/succinylcholine—why unexplained rising $ETCO_2$ is the earliest alarm and IV dantrolene slashes mortality from 80% to <5%",
    "category": "Medicine",
    "level": "Advanced · Extremely Long",
    "emoji": "🚨",
    "tags": [
      "Medicine",
      "Anesthesiology",
      "Malignant Hyperthermia",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-med-malignant-hyperthermia-ryanodine-dantrolene.json"
  },
  {
    "slug": "cs10-psych-false-memory-drm-paradigm-gist-trace",
    "studio": "case-study",
    "title": "How Hearing \"Bed, Rest, Awake, Tired, Dream\" Makes 75% of People Swear They Heard the Word \"Sleep\"",
    "subtitle": "Analyzing the Deese-Roediger-McDermott (DRM) semantic-association illusion through Fuzzy-Trace Theory (Verbatim vs. Gist memory traces) and associative spreading activation",
    "category": "Psychology",
    "level": "Advanced · Extremely Long",
    "emoji": "🧩",
    "tags": [
      "Psychology",
      "Memory Architecture",
      "Fuzzy-Trace & DRM",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-psych-false-memory-drm-paradigm-gist-trace.json"
  },
  {
    "slug": "cs10-hist-industrial-revolution-britain-high-wages-cheap-coal",
    "studio": "case-study",
    "title": "Why Did the Industrial Revolution Start in 18th-Century Britain—and Not in Song China, France, or India?",
    "subtitle": "Evaluating Robert Allen’s Factor-Price model (high British urban wages + ultra-cheap accessible coal) alongside Joel Mokyr’s \"Useful Knowledge\" artisan tinkering and secure property institutions",
    "category": "History",
    "level": "Advanced · Extremely Long",
    "emoji": "🏭",
    "tags": [
      "History",
      "Economic History",
      "Industrial Revolution",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-hist-industrial-revolution-britain-high-wages-cheap-coal.json"
  },
  {
    "slug": "cs10-biz-real-options-valuation-staged-r-and-d-pharma",
    "studio": "case-study",
    "title": "Why Traditional DCF Rejected a Billion-Dollar Drug Pipeline—and How Real Options Valuation Priced Staged Abandonment",
    "subtitle": "Modeling managerial flexibility (option to expand, defer, or abandon after Phase-I/II readouts) using binomial decision trees vs. static Net Present Value that assumes irreversible Day-1 commitment",
    "category": "Business",
    "level": "Advanced · Extremely Long",
    "emoji": "💊",
    "tags": [
      "Business",
      "Corporate Finance",
      "Real Options",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-biz-real-options-valuation-staged-r-and-d-pharma.json"
  },
  {
    "slug": "cs10-lang-semantic-shift-grammaticalization-bleaching",
    "studio": "case-study",
    "title": "How \"Going to Walk\" Became \"Gonna Rain\": Grammaticalization, Semantic Bleaching, and the Birth of Future Tenses",
    "subtitle": "Tracing unidirectional grammaticalization paths (lexical content word → auxiliary → fused affix, e.g., Latin *cantare habeo* → French *je chanterai* and English *going to* → *gonna*) across world languages",
    "category": "Languages",
    "level": "Advanced · Extremely Long",
    "emoji": "⏳",
    "tags": [
      "Languages",
      "Diachronic Linguistics",
      "Grammaticalization",
      "Extremely Long"
    ],
    "stats": "10 Records · 47 Qs · Extremely Long",
    "estimatedTime": "100–140 min",
    "jsonPath": "/library/cs10-lang-semantic-shift-grammaticalization-bleaching.json"
  }
];
