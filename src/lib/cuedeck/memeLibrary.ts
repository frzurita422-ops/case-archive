import type { CueDeckBuiltinMeme } from '@/types/cuedeck';

export const BUILTIN_MEMES: readonly CueDeckBuiltinMeme[] = [
  {
    id: 'stonks',
    name: 'Stonks / Parabolic',
    defaultTop: 'WHEN THE PLAN WORKS',
    defaultBottom: 'STONKS',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#071a14"/><stop offset="100%" stop-color="#0a2e22"/></linearGradient>
        <linearGradient id="sg2" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#10b981" stop-opacity="0.05"/><stop offset="100%" stop-color="#34d399" stop-opacity="0.45"/></linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#sg1)"/>
      <g stroke="#1e4d3d" stroke-width="1" opacity="0.5">
        ${[120, 240, 360, 480, 600].map((y) => `<line x1="0" y1="${y}" x2="1280" y2="${y}"/>`).join('')}
        ${[160, 320, 480, 640, 800, 960, 1120].map((x) => `<line x1="${x}" y1="0" x2="${x}" y2="720"/>`).join('')}
      </g>
      <path d="M40 640 L260 560 L430 590 L680 410 L840 440 L1140 120 L1140 720 L40 720 Z" fill="url(#sg2)"/>
      <polyline points="40,640 260,560 430,590 680,410 840,440 1140,120" fill="none" stroke="#34d399" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="1165,95 1090,115 1145,170" fill="#34d399"/>
      <g transform="translate(150,270)">
        <ellipse cx="130" cy="110" rx="68" ry="82" fill="#e2e8f0"/>
        <circle cx="108" cy="95" r="7" fill="#0f172a"/><circle cx="152" cy="95" r="7" fill="#0f172a"/>
        <path d="M108 135 Q130 150 154 132" fill="none" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/>
        <path d="M40 310 Q60 205 130 205 Q200 205 220 310 Z" fill="#1e293b"/>
        <polygon points="130,205 112,265 130,305 148,265" fill="#f97316"/>
      </g>
      <text x="860" y="615" fill="#6ee7b7" font-family="DM Sans,sans-serif" font-size="76" font-weight="900" opacity="0.28">+420%</text>
    </svg>`,
  },
  {
    id: 'not-stonks',
    name: 'Crash / Not Stonks',
    defaultTop: 'MY PLAN ON PAPER VS REALITY',
    defaultBottom: 'NOT STONKS',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="ns1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1f0a0f"/><stop offset="100%" stop-color="#3b0c16"/></linearGradient></defs>
      <rect width="1280" height="720" fill="url(#ns1)"/>
      <g stroke="#5c1a27" stroke-width="1" opacity="0.55">${[140, 280, 420, 560].map((y) => `<line x1="0" y1="${y}" x2="1280" y2="${y}"/>`).join('')}</g>
      <polyline points="80,170 320,230 500,190 730,410 910,370 1160,620" fill="none" stroke="#f43f5e" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="1185,645 1110,635 1170,570" fill="#f43f5e"/>
      <text x="120" y="590" fill="#fda4af" font-family="DM Sans,sans-serif" font-size="86" font-weight="900" opacity="0.24">-99.4%</text>
    </svg>`,
  },
  {
    id: 'this-is-fine',
    name: 'This Is Fine',
    defaultTop: 'EVERYTHING BREAKING AT ONCE',
    defaultBottom: 'THIS IS FINE',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#23120b"/>
      <path d="M0 720 Q110 420 220 560 Q320 340 460 520 Q600 320 740 500 Q900 300 1040 520 Q1160 380 1280 540 L1280 720 Z" fill="#dc2626" opacity="0.85"/>
      <path d="M0 720 Q150 490 300 600 Q470 430 640 580 Q820 410 980 590 Q1140 460 1280 610 L1280 720 Z" fill="#f97316" opacity="0.9"/>
      <path d="M0 720 Q200 580 420 650 Q640 540 860 640 Q1080 550 1280 650 L1280 720 Z" fill="#facc15"/>
      <rect x="440" y="420" width="400" height="28" rx="4" fill="#78350f"/>
      <g transform="translate(565,285)">
        <rect x="0" y="30" width="120" height="105" rx="14" fill="#f8fafc"/>
        <path d="M120 55 Q162 55 162 85 Q162 115 120 115" fill="none" stroke="#f8fafc" stroke-width="16"/>
        <circle cx="42" cy="76" r="7" fill="#0f172a"/><circle cx="78" cy="76" r="7" fill="#0f172a"/>
        <path d="M44 102 Q60 112 76 102" fill="none" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>
        <path d="M35 12 Q45 -10 35 -28 M65 10 Q75 -14 65 -32 M92 14 Q102 -8 92 -24" fill="none" stroke="#fde68a" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
      </g>
    </svg>`,
  },
  {
    id: 'galaxy-brain',
    name: 'Galaxy Brain',
    defaultTop: 'BIG BRAIN REALIZATION',
    defaultBottom: '300 IQ MOVE',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="gb1" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#38bdf8"/><stop offset="40%" stop-color="#6366f1"/><stop offset="100%" stop-color="#060714"/></radialGradient></defs>
      <rect width="1280" height="720" fill="url(#gb1)"/>
      ${[120, 190, 260, 330]
        .map(
          (r, i) =>
            `<circle cx="640" cy="360" r="${r}" fill="none" stroke="#e0f2fe" stroke-width="${
              3 - i * 0.5
            }" opacity="${0.55 - i * 0.1}" stroke-dasharray="${i % 2 ? '14 10' : 'none'}"/>`
        )
        .join('')}
      <g stroke="#ffffff" stroke-width="4" opacity="0.85">
        <line x1="640" y1="60" x2="640" y2="170"/><line x1="640" y1="550" x2="640" y2="660"/>
        <line x1="340" y1="360" x2="450" y2="360"/><line x1="830" y1="360" x2="940" y2="360"/>
      </g>
      <circle cx="640" cy="360" r="88" fill="#ffffff" opacity="0.92"/>
      <path d="M605 350 C595 315 635 305 640 328 C645 305 685 315 675 350 C692 365 672 405 640 392 C608 405 588 365 605 350 Z" fill="#4f46e5"/>
    </svg>`,
  },
  {
    id: 'drake-split',
    name: 'Reject / Approve Split',
    defaultTop: 'THE HARD EXPENSIVE WAY',
    defaultBottom: 'THE SMART $0 WAY',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="1280" height="360" fill="#2a1118"/>
      <rect x="0" y="360" width="1280" height="360" fill="#0d261c"/>
      <line x1="0" y1="360" x2="1280" y2="360" stroke="#ffffff" stroke-width="6" opacity="0.25"/>
      <circle cx="260" cy="180" r="82" fill="#ef4444" opacity="0.22" stroke="#f87171" stroke-width="8"/>
      <path d="M225 145 L295 215 M295 145 L225 215" stroke="#f87171" stroke-width="14" stroke-linecap="round"/>
      <circle cx="260" cy="540" r="82" fill="#22c55e" opacity="0.22" stroke="#4ade80" stroke-width="8"/>
      <path d="M220 542 L250 572 L305 510" fill="none" stroke="#4ade80" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    id: 'mind-blown',
    name: 'Mind Blown',
    defaultTop: 'WAIT... YOU CAN DO THAT?!',
    defaultBottom: 'MIND BLOWN',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="mb1" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#f59e0b"/><stop offset="45%" stop-color="#db2777"/><stop offset="100%" stop-color="#1e1b4b"/></radialGradient></defs>
      <rect width="1280" height="720" fill="url(#mb1)"/>
      <polygon points="640,90 695,250 860,180 755,320 930,360 755,410 850,550 695,465 640,630 585,465 430,550 525,410 350,360 525,320 420,180 585,250" fill="#fef08a" opacity="0.9"/>
      <circle cx="640" cy="360" r="95" fill="#1e1b4b"/>
      <circle cx="608" cy="340" r="14" fill="#fff"/><circle cx="672" cy="340" r="14" fill="#fff"/>
      <ellipse cx="640" cy="395" rx="22" ry="28" fill="#fb7185"/>
    </svg>`,
  },
  {
    id: 'wait-what',
    name: 'Wait A Second...',
    defaultTop: 'HOLD ON A SECOND...',
    defaultBottom: "LET'S CHECK THAT",
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#111827"/>
      <text x="160" y="250" fill="#fbbf24" font-family="DM Sans,sans-serif" font-size="140" font-weight="900" opacity="0.22">?</text>
      <text x="980" y="540" fill="#38bdf8" font-family="DM Sans,sans-serif" font-size="180" font-weight="900" opacity="0.22">?</text>
      <circle cx="600" cy="330" r="135" fill="#1f2937" stroke="#fbbf24" stroke-width="18"/>
      <line x1="698" y1="428" x2="820" y2="550" stroke="#fbbf24" stroke-width="28" stroke-linecap="round"/>
      <text x="600" y="382" text-anchor="middle" fill="#ffffff" font-family="DM Sans,sans-serif" font-size="140" font-weight="900">?</text>
    </svg>`,
  },
  {
    id: 'red-alert',
    name: 'Red Alert / Warning',
    defaultTop: 'BIGGEST MISTAKE TO AVOID',
    defaultBottom: "DON'T DO THIS",
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#18080a"/>
      <rect x="0" y="0" width="1280" height="50" fill="#ef4444" opacity="0.85"/>
      <rect x="0" y="670" width="1280" height="50" fill="#ef4444" opacity="0.85"/>
      <polygon points="640,145 860,535 420,535" fill="#7f1d1d" stroke="#ef4444" stroke-width="18" stroke-linejoin="round"/>
      <rect x="624" y="265" width="32" height="145" rx="14" fill="#fef2f2"/>
      <circle cx="640" cy="468" r="20" fill="#fef2f2"/>
    </svg>`,
  },
  {
    id: 'money-flow',
    name: 'Cash Flow / Revenue',
    defaultTop: 'HOW THE MONEY ACTUALLY FLOWS',
    defaultBottom: 'FOLLOW THE CASH',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#061d15"/>
      <g transform="translate(340,210) rotate(-6)">
        <rect width="600" height="290" rx="12" fill="#166534" stroke="#4ade80" stroke-width="10"/>
        <rect x="26" y="26" width="548" height="238" rx="6" fill="none" stroke="#86efac" stroke-width="4" stroke-dasharray="10 8"/>
        <circle cx="300" cy="145" r="82" fill="#15803d" stroke="#bbf7d0" stroke-width="6"/>
        <text x="300" y="182" text-anchor="middle" fill="#ecfdf5" font-family="DM Sans,sans-serif" font-size="115" font-weight="900">$</text>
      </g>
    </svg>`,
  },
  {
    id: 'breaking-news',
    name: 'Breaking News',
    defaultTop: 'BREAKING NEWS',
    defaultBottom: 'EVERYTHING JUST CHANGED',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="bn1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient></defs>
      <rect width="1280" height="720" fill="url(#bn1)"/>
      <circle cx="640" cy="330" r="210" fill="none" stroke="#38bdf8" stroke-width="3" opacity="0.3"/>
      <ellipse cx="640" cy="330" rx="210" ry="85" fill="none" stroke="#38bdf8" stroke-width="3" opacity="0.3"/>
      <ellipse cx="640" cy="330" rx="95" ry="210" fill="none" stroke="#38bdf8" stroke-width="3" opacity="0.3"/>
      <rect x="0" y="540" width="1280" height="120" fill="#dc2626"/>
      <rect x="460" y="485" width="360" height="60" rx="4" fill="#facc15"/>
      <text x="640" y="527" text-anchor="middle" fill="#0f172a" font-family="DM Sans,sans-serif" font-size="34" font-weight="900">LIVE UPDATE</text>
    </svg>`,
  },
  {
    id: 'pro-con',
    name: 'Scoreboard / VS',
    defaultTop: 'HEAD TO HEAD',
    defaultBottom: 'WHO WINS?',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="640" height="720" fill="#172554"/>
      <rect x="640" y="0" width="640" height="720" fill="#4c0519"/>
      <polygon points="620,0 660,0 640,720 600,720" fill="#facc15"/>
      <circle cx="630" cy="360" r="76" fill="#0f172a" stroke="#facc15" stroke-width="10"/>
      <text x="630" y="384" text-anchor="middle" fill="#facc15" font-family="DM Sans,sans-serif" font-size="68" font-weight="900">VS</text>
    </svg>`,
  },
  {
    id: 'redacted',
    name: 'Classified / Secret',
    defaultTop: "WHAT THEY DON'T TELL YOU",
    defaultBottom: 'DECLASSIFIED',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#1c1917"/>
      <rect x="240" y="90" width="800" height="540" rx="4" fill="#e7e5e4"/>
      <rect x="300" y="165" width="360" height="32" fill="#1c1917"/>
      <rect x="300" y="230" width="640" height="24" fill="#a8a29e"/>
      <rect x="300" y="275" width="520" height="36" fill="#1c1917"/>
      <rect x="300" y="340" width="600" height="24" fill="#a8a29e"/>
      <rect x="300" y="395" width="440" height="36" fill="#1c1917"/>
      <g transform="translate(650,350) rotate(-14)">
        <rect x="-210" y="-56" width="420" height="112" rx="4" fill="none" stroke="#dc2626" stroke-width="12"/>
        <text x="0" y="24" text-anchor="middle" fill="#dc2626" font-family="DM Sans,sans-serif" font-size="64" font-weight="900">TOP SECRET</text>
      </g>
    </svg>`,
  },
  {
    id: 'rocket',
    name: 'Liftoff / Viral',
    defaultTop: 'TIME TO LAUNCH',
    defaultBottom: 'TO THE MOON',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#090d1f"/>
      ${[
        [150, 120],
        [320, 210],
        [980, 140],
        [1120, 290],
        [210, 510],
        [1020, 560],
        [840, 95],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff" opacity="0.7"/>`)
        .join('')}
      <g transform="translate(640,360) rotate(28)">
        <path d="M0 -180 C65 -90 65 40 45 110 L-45 110 C-65 40 -65 -90 0 -180 Z" fill="#f8fafc"/>
        <path d="M-45 55 L-95 130 L-42 112 Z" fill="#ef4444"/>
        <path d="M45 55 L95 130 L42 112 Z" fill="#ef4444"/>
        <circle cx="0" cy="-35" r="28" fill="#38bdf8" stroke="#0f172a" stroke-width="8"/>
        <path d="M-28 112 L0 215 L28 112 Z" fill="#f97316"/>
        <path d="M-14 112 L0 175 L14 112 Z" fill="#facc15"/>
      </g>
    </svg>`,
  },
  {
    id: 'hourglass',
    name: 'Countdown / Urgency',
    defaultTop: 'STOP WAITING',
    defaultBottom: 'START TODAY',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#13111c"/>
      <rect x="490" y="130" width="300" height="28" rx="4" fill="#f59e0b"/>
      <rect x="490" y="562" width="300" height="28" rx="4" fill="#f59e0b"/>
      <path d="M525 158 L755 158 L660 360 L755 562 L525 562 L620 360 Z" fill="rgba(255,255,255,0.08)" stroke="#e2e8f0" stroke-width="10" stroke-linejoin="round"/>
      <polygon points="565,215 715,215 640,340" fill="#fbbf24" opacity="0.85"/>
      <polygon points="560,552 720,552 640,465" fill="#fbbf24"/>
      <line x1="640" y1="340" x2="640" y2="480" stroke="#fbbf24" stroke-width="8" stroke-dasharray="10 8"/>
    </svg>`,
  },
  /* ---- 14 HAND-SKETCHED STICK-FIGURE TEMPLATES ---- */
  {
    id: 'sketch-idea',
    category: 'sketch',
    name: 'Sketch: Lightbulb Idea',
    defaultTop: 'WAIT A MINUTE...',
    defaultBottom: 'I JUST FIGURED IT OUT',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#faf7f0"/>
      <path d="M90 610 Q640 602 1190 614" stroke="#c8c2b4" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g stroke="#1b2622" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="640" cy="315" r="46"/>
        <path d="M624 307 Q628 302 632 307 M648 307 Q652 302 656 307 M626 332 Q640 344 655 330"/>
        <path d="M640 362 Q637 430 642 495"/>
        <path d="M640 400 Q590 432 560 462"/>
        <path d="M640 400 Q712 378 738 300"/>
        <path d="M642 495 Q612 552 592 606 M642 495 Q674 552 694 606"/>
      </g>
      <g transform="translate(640,175)">
        <circle cx="0" cy="0" r="46" fill="#fef08a" stroke="#1b2622" stroke-width="7"/>
        <path d="M-18 42 L18 42 M-14 54 L14 54" stroke="#1b2622" stroke-width="7" stroke-linecap="round"/>
        <path d="M-12 10 Q0 -16 12 10" stroke="#b45309" stroke-width="5" fill="none"/>
        <g stroke="#d97706" stroke-width="6" stroke-linecap="round">
          <line x1="0" y1="-64" x2="0" y2="-88"/><line x1="-58" y1="-34" x2="-82" y2="-48"/>
          <line x1="58" y1="-34" x2="82" y2="-48"/><line x1="-66" y1="12" x2="-90" y2="18"/><line x1="66" y1="12" x2="90" y2="18"/>
        </g>
      </g>
    </svg>`,
  },
  {
    id: 'sketch-laptop',
    category: 'sketch',
    name: 'Sketch: Grinding at Laptop',
    defaultTop: 'ME AT 2:00 AM',
    defaultBottom: 'ONE MORE EDIT...',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#faf7f0"/>
      <g stroke="#1b2622" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M250 475 L1030 475 M310 475 L310 615 M970 475 L970 615"/>
        <path d="M400 472 L400 615 M400 545 L495 545 L495 615 M400 472 L385 375"/>
        <circle cx="485" cy="315" r="44"/>
        <path d="M498 310 L512 314 M495 332 L512 332"/>
        <path d="M475 358 Q465 425 480 495"/>
        <path d="M472 395 Q540 425 605 455"/>
        <path d="M480 495 L560 520 L565 612"/>
        <path d="M620 472 L775 472 L815 352 L668 352 Z" fill="#e5efea"/>
        <path d="M845 472 L845 422 L898 422 L898 472 Z" fill="#faeae7"/>
        <path d="M898 432 Q918 432 918 446 Q918 460 898 460"/>
        <path d="M862 405 Q870 385 862 370 M882 402 Q890 382 882 368" stroke="#8a5a19" stroke-width="5"/>
      </g>
      <g stroke="#2d624d" stroke-width="5" stroke-linecap="round">
        <line x1="650" y1="322" x2="635" y2="292"/><line x1="710" y1="312" x2="710" y2="280"/><line x1="770" y1="322" x2="788" y2="294"/>
      </g>
    </svg>`,
  },
  {
    id: 'sketch-confused',
    category: 'sketch',
    name: 'Sketch: Confused / Shrug',
    defaultTop: 'WAIT... HOW DOES THAT WORK?',
    defaultBottom: 'ZERO CLUE',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#faf7f0"/>
      <path d="M120 612 Q640 604 1160 612" stroke="#c8c2b4" stroke-width="4" fill="none"/>
      <g stroke="#1b2622" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="640" cy="295" r="48"/>
        <circle cx="624" cy="288" r="4" fill="#1b2622"/><circle cx="656" cy="288" r="4" fill="#1b2622"/>
        <path d="M625 318 Q640 310 656 320"/>
        <path d="M640 344 L640 492"/>
        <path d="M640 392 Q575 415 545 362 L525 368"/>
        <path d="M640 392 Q705 415 735 362 L755 368"/>
        <path d="M640 492 L594 608 M640 492 L688 608"/>
      </g>
      <g fill="#a73e2c" font-family="Newsreader,Georgia,serif" font-weight="700">
        <text x="455" y="255" font-size="92" transform="rotate(-14 455 255)">?</text>
        <text x="775" y="250" font-size="108" transform="rotate(14 775 250)">?</text>
        <text x="615" y="198" font-size="76">?</text>
      </g>
    </svg>`,
  },
  {
    id: 'sketch-running',
    category: 'sketch',
    name: 'Sketch: Running / Hustling',
    defaultTop: 'TRYING TO BEAT THE DEADLINE',
    defaultBottom: 'FULL SPEED AHEAD',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#faf7f0"/>
      <path d="M80 595 L1200 595" stroke="#c8c2b4" stroke-width="4" fill="none"/>
      <g stroke="#2d624d" stroke-width="6" stroke-linecap="round" opacity="0.7">
        <line x1="250" y1="295" x2="465" y2="295"/><line x1="190" y1="355" x2="430" y2="355"/>
        <line x1="270" y1="425" x2="455" y2="425"/><line x1="220" y1="495" x2="410" y2="495"/>
      </g>
      <g stroke="#1b2622" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="715" cy="245" r="44"/>
        <path d="M695 285 L635 435"/>
        <path d="M675 335 L765 365 L805 322"/>
        <path d="M675 335 L580 355 L540 405"/>
        <path d="M635 435 L745 485 L780 582"/>
        <path d="M635 435 L545 505 L475 545"/>
      </g>
      <rect x="445" y="210" width="70" height="52" fill="#fff" stroke="#1b2622" stroke-width="5" transform="rotate(-18 445 210)"/>
      <rect x="360" y="265" width="66" height="48" fill="#fff" stroke="#1b2622" stroke-width="5" transform="rotate(14 360 265)"/>
    </svg>`,
  },
  {
    id: 'sketch-pointing',
    category: 'sketch',
    name: 'Sketch: Whiteboard Explainer',
    defaultTop: 'LOOK AT THIS CHART',
    defaultBottom: 'IT EXPLAINS EVERYTHING',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#faf7f0"/>
      <path d="M90 615 L1190 615" stroke="#c8c2b4" stroke-width="4"/>
      <g stroke="#1b2622" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <rect x="570" y="185" width="445" height="285" fill="#ffffff"/>
        <path d="M650 470 L615 612 M935 470 L970 612 M792 470 L792 595"/>
        <polyline points="615,415 695,380 765,392 855,295 955,235" stroke="#2d624d" stroke-width="9"/>
        <circle cx="385" cy="295" r="44"/>
        <path d="M385 340 L385 495"/>
        <path d="M385 390 L335 455"/>
        <path d="M385 390 L480 355 L640 315"/>
        <path d="M385 495 L345 612 M385 495 L430 612"/>
      </g>
    </svg>`,
  },
  {
    id: 'sketch-facepalm',
    category: 'sketch',
    name: 'Sketch: Facepalm / Oops',
    defaultTop: 'WHEN YOU REALIZE THE MISTAKE',
    defaultBottom: 'OH NO...',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#faf7f0"/>
      <path d="M120 612 L1160 612" stroke="#c8c2b4" stroke-width="4"/>
      <g stroke="#1b2622" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="640" cy="310" r="48"/>
        <path d="M640 358 Q634 432 642 500"/>
        <path d="M640 398 Q715 415 722 332 Q710 302 666 305"/>
        <path d="M640 405 Q585 442 572 492"/>
        <path d="M642 500 L602 610 M642 500 L682 610"/>
      </g>
      <path d="M565 185 Q588 150 618 178 Q645 145 675 175 Q705 150 725 185 Q735 218 695 222 Q650 235 605 222 Q555 215 565 185 Z" stroke="#a73e2c" stroke-width="6" fill="#faeae7"/>
      <path d="M598 195 L686 195 M615 178 L668 212" stroke="#a73e2c" stroke-width="5" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'sketch-celebrate',
    category: 'sketch',
    name: 'Sketch: Victory Jump',
    defaultTop: 'IT ACTUALLY WORKED!',
    defaultBottom: "LET'S GO!",
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#faf7f0"/>
      <ellipse cx="640" cy="610" rx="115" ry="16" fill="#d9e7dd"/>
      <g stroke="#1b2622" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="640" cy="255" r="46"/>
        <path d="M622 250 L628 245 M652 245 L658 250 M620 270 Q640 288 660 270"/>
        <path d="M640 302 L640 445"/>
        <path d="M640 345 L535 245 M640 345 L745 245"/>
        <path d="M640 445 L565 535 M640 445 L715 535"/>
      </g>
      <g stroke="#2d624d" stroke-width="7" stroke-linecap="round">
        <line x1="420" y1="220" x2="455" y2="245"/><line x1="860" y1="220" x2="825" y2="245"/>
        <line x1="465" y1="365" x2="495" y2="355"/><line x1="815" y1="365" x2="785" y2="355"/>
      </g>
      <g fill="#d97706">
        <circle cx="485" cy="185" r="10"/><circle cx="795" cy="185" r="10"/>
        <circle cx="545" cy="145" r="8"/><circle cx="735" cy="145" r="8"/>
      </g>
    </svg>`,
  },
  {
    id: 'sketch-two-talking',
    category: 'sketch',
    name: 'Sketch: Two People Talking',
    defaultTop: 'WHAT PEOPLE THINK VS REALITY',
    defaultBottom: "LET'S BREAK IT DOWN",
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#faf7f0"/>
      <path d="M90 612 L1190 612" stroke="#c8c2b4" stroke-width="4"/>
      <g stroke="#1b2622" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="430" cy="325" r="44"/><path d="M430 370 L430 505 M430 415 L505 400 M430 415 L378 468 M430 505 L392 610 M430 505 L468 610"/>
        <circle cx="850" cy="325" r="44"/><path d="M850 370 L850 505 M850 415 L775 400 M850 415 L902 468 M850 505 L812 610 M850 505 L888 610"/>
      </g>
      <rect x="245" y="165" width="295" height="92" rx="14" fill="#ffffff" stroke="#1b2622" stroke-width="6"/>
      <line x1="285" y1="202" x2="495" y2="202" stroke="#5d6e66" stroke-width="6" stroke-linecap="round"/>
      <line x1="285" y1="228" x2="435" y2="228" stroke="#5d6e66" stroke-width="6" stroke-linecap="round"/>
      <rect x="740" y="165" width="295" height="92" rx="14" fill="#e5efea" stroke="#2d624d" stroke-width="6"/>
      <line x1="780" y1="202" x2="990" y2="202" stroke="#2d624d" stroke-width="6" stroke-linecap="round"/>
      <line x1="780" y1="228" x2="930" y2="228" stroke="#2d624d" stroke-width="6" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'sketch-stairs',
    category: 'sketch',
    name: 'Sketch: Climbing Steps',
    defaultTop: 'STEP BY STEP',
    defaultBottom: 'LEVELING UP',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#faf7f0"/>
      <path d="M180 615 L410 615 L410 520 L615 520 L615 425 L825 425 L825 330 L1080 330" stroke="#1b2622" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M985 330 L985 185 L1075 218 L985 252" fill="#2d624d" stroke="#1b2622" stroke-width="7" stroke-linejoin="round"/>
      <g stroke="#1b2622" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="525" cy="285" r="40"/>
        <path d="M518 325 L498 430"/>
        <path d="M512 362 L585 342 M512 362 L448 398"/>
        <path d="M498 430 L565 445 L585 516"/>
        <path d="M498 430 L452 485 L430 518"/>
      </g>
    </svg>`,
  },
  {
    id: 'sketch-thinking',
    category: 'sketch',
    name: 'Sketch: Deep in Thought',
    defaultTop: 'STOP AND THINK ABOUT THIS',
    defaultBottom: 'HMMM...',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#faf7f0"/>
      <path d="M120 612 L1160 612" stroke="#c8c2b4" stroke-width="4"/>
      <g stroke="#1b2622" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="485" cy="315" r="46"/>
        <circle cx="496" cy="306" r="4" fill="#1b2622"/>
        <path d="M485 362 L485 498"/>
        <path d="M485 408 L545 395 L515 352"/>
        <path d="M485 408 L435 462"/>
        <path d="M485 498 L445 610 M485 498 L528 610"/>
      </g>
      <circle cx="585" cy="272" r="10" fill="#fff" stroke="#1b2622" stroke-width="6"/>
      <circle cx="630" cy="242" r="16" fill="#fff" stroke="#1b2622" stroke-width="6"/>
      <path d="M685 205 Q695 140 765 145 Q815 110 885 148 Q955 145 965 205 Q980 265 910 275 Q840 290 770 275 Q675 268 685 205 Z" fill="#ffffff" stroke="#1b2622" stroke-width="7"/>
      <text x="825" y="232" text-anchor="middle" fill="#2d624d" font-family="Newsreader,Georgia,serif" font-size="68" font-weight="600">...</text>
    </svg>`,
  },
  {
    id: 'sketch-phone',
    category: 'sketch',
    name: 'Sketch: Scrolling Phone',
    defaultTop: 'JUST FIVE MINUTES ON MY PHONE',
    defaultBottom: 'THREE HOURS LATER',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#faf7f0"/>
      <path d="M120 612 L1160 612" stroke="#c8c2b4" stroke-width="4"/>
      <g stroke="#1b2622" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M420 455 L420 610 M420 535 L545 535 L545 610"/>
        <circle cx="525" cy="295" r="44"/>
        <path d="M510 338 Q480 430 495 520"/>
        <path d="M495 398 L585 432 L630 412"/>
        <path d="M495 520 L585 535 L595 610"/>
        <rect x="635" y="348" width="46" height="82" rx="6" fill="#e5efea"/>
      </g>
      <g fill="#a73e2c">
        <circle cx="735" cy="265" r="24"/><circle cx="805" cy="315" r="18"/><circle cx="755" cy="375" r="15"/>
      </g>
      <text x="735" y="274" text-anchor="middle" fill="#fff" font-family="DM Sans,sans-serif" font-size="24" font-weight="800">99</text>
    </svg>`,
  },
  {
    id: 'sketch-money',
    category: 'sketch',
    name: 'Sketch: Earning / Cash',
    defaultTop: 'HOW THIS ACTUALLY MAKES MONEY',
    defaultBottom: 'SIMPLE MATH',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#faf7f0"/>
      <path d="M120 612 L1160 612" stroke="#c8c2b4" stroke-width="4"/>
      <g stroke="#1b2622" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="525" cy="295" r="46"/>
        <path d="M512 310 Q525 324 540 308"/>
        <path d="M525 342 L525 495"/>
        <path d="M525 390 L465 445 M525 390 L635 362"/>
        <path d="M525 495 L485 610 M525 495 L568 610"/>
      </g>
      <g transform="translate(650,275) rotate(-8)">
        <rect width="230" height="125" rx="8" fill="#d9e7dd" stroke="#2d624d" stroke-width="8"/>
        <circle cx="115" cy="62" r="34" fill="#f8f6f0" stroke="#2d624d" stroke-width="5"/>
        <text x="115" y="79" text-anchor="middle" fill="#2d624d" font-family="Newsreader,Georgia,serif" font-size="54" font-weight="700">$</text>
      </g>
    </svg>`,
  },
  {
    id: 'sketch-crossroads',
    category: 'sketch',
    name: 'Sketch: Fork in the Road',
    defaultTop: 'TWO CHOICES AHEAD',
    defaultBottom: 'PICK YOUR PATH',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#faf7f0"/>
      <path d="M120 612 L1160 612" stroke="#c8c2b4" stroke-width="4"/>
      <g stroke="#1b2622" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <line x1="765" y1="210" x2="765" y2="610"/>
        <polygon points="765,245 555,245 520,278 555,310 765,310" fill="#faeae7"/>
        <polygon points="765,330 975,330 1010,362 975,395 765,395" fill="#e5efea"/>
        <circle cx="430" cy="345" r="42"/>
        <path d="M430 388 L430 508 M430 432 L385 480 M430 432 L488 410 M430 508 L395 610 M430 508 L468 610"/>
      </g>
      <text x="650" y="288" text-anchor="middle" fill="#a73e2c" font-family="DM Sans,sans-serif" font-size="28" font-weight="800">OPTION A</text>
      <text x="880" y="372" text-anchor="middle" fill="#2d624d" font-family="DM Sans,sans-serif" font-size="28" font-weight="800">OPTION B</text>
    </svg>`,
  },
  {
    id: 'sketch-burnout',
    category: 'sketch',
    name: 'Sketch: Overwhelmed Desk',
    defaultTop: 'TOO MANY TASKS AT ONCE',
    defaultBottom: 'SEND HELP',
    svg: () => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#faf7f0"/>
      <g stroke="#1b2622" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M220 485 L1060 485 M280 485 L280 615 M1000 485 L1000 615"/>
        <circle cx="520" cy="442" r="40"/>
        <path d="M350 482 Q420 422 480 450"/>
        <path d="M430 448 L595 478"/>
        <path d="M350 482 L315 612 M375 482 L395 612"/>
        ${[0, 1, 2, 3, 4, 5, 6]
          .map(
            (i) =>
              `<rect x="${690 + (i % 2 ? 8 : -6)}" y="${
                448 - i * 34
              }" width="215" height="28" fill="#ffffff" stroke="#1b2622" stroke-width="6"/>`
          )
          .join('')}
      </g>
      <path d="M510 370 Q522 342 542 365 Q560 338 580 368" stroke="#a73e2c" stroke-width="6" fill="none" stroke-linecap="round"/>
    </svg>`,
  },
];

export function getMemeSvgById(id: string): string {
  const m = BUILTIN_MEMES.find((x) => x.id === id);
  return m ? m.svg() : BUILTIN_MEMES[0].svg();
}
