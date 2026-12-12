'use client';

import type { SlideDecorationPreset } from '@/lib/slideDecorations';

interface SlideDecorationOverlayProps {
  preset: SlideDecorationPreset;
}

/**
 * Pure vector SVG frame & ornamental accent layer for all 20 Slide Studio decorations.
 * Scales crisply at 300dpi across both Landscape and Portrait print-to-PDF exports.
 */
export function SlideDecorationOverlay({ preset }: SlideDecorationOverlayProps) {
  const { ornamentKind, accent, accentSecondary, border } = preset;

  return (
    <div className="slide-deco-layer" aria-hidden="true">
      {/* Perimeter border & architectural frame */}
      <svg
        className="slide-deco-svg"
        viewBox="0 0 1200 800"
        preserveAspectRatio="none"
        fill="none"
      >
        {ornamentKind === 'botanical-corners' && (
          <>
            <rect x="18" y="18" width="1164" height="764" rx="14" stroke={border} strokeWidth="2" />
            <rect x="28" y="28" width="1144" height="744" rx="10" stroke={accent} strokeOpacity="0.28" strokeWidth="1" />
            {/* Top-left & Bottom-right botanical leaf sprigs */}
            <g stroke={accent} strokeWidth="2" strokeOpacity="0.45" fill={accent} fillOpacity="0.12">
              <path d="M24 120 C42 72, 74 42, 130 26" fill="none" />
              <ellipse cx="52" cy="70" rx="14" ry="7" transform="rotate(-38 52 70)" />
              <ellipse cx="82" cy="46" rx="13" ry="6" transform="rotate(-18 82 46)" />
              <ellipse cx="40" cy="96" rx="12" ry="6" transform="rotate(-64 40 96)" />
            </g>
            <g stroke={accent} strokeWidth="2" strokeOpacity="0.45" fill={accent} fillOpacity="0.12">
              <path d="M1176 680 C1158 728, 1126 758, 1070 774" fill="none" />
              <ellipse cx="1148" cy="730" rx="14" ry="7" transform="rotate(-38 1148 730)" />
              <ellipse cx="1118" cy="754" rx="13" ry="6" transform="rotate(-18 1118 754)" />
              <ellipse cx="1160" cy="704" rx="12" ry="6" transform="rotate(-64 1160 704)" />
            </g>
          </>
        )}

        {ornamentKind === 'double-classic' && (
          <>
            <rect x="20" y="20" width="1160" height="760" stroke={border} strokeWidth="2.5" />
            <rect x="30" y="30" width="1140" height="740" stroke={accent} strokeOpacity="0.4" strokeWidth="1" />
            <circle cx="30" cy="30" r="6" fill={accent} fillOpacity="0.55" />
            <circle cx="1170" cy="30" r="6" fill={accent} fillOpacity="0.55" />
            <circle cx="30" cy="770" r="6" fill={accent} fillOpacity="0.55" />
            <circle cx="1170" cy="770" r="6" fill={accent} fillOpacity="0.55" />
          </>
        )}

        {ornamentKind === 'sakura-petals' && (
          <>
            <rect x="20" y="20" width="1160" height="760" rx="18" stroke={border} strokeWidth="2" />
            <g fill={accent} fillOpacity="0.16">
              <circle cx="1130" cy="78" r="22" />
              <circle cx="1152" cy="60" r="14" />
              <circle cx="1096" cy="52" r="12" />
              <circle cx="74" cy="730" r="24" />
              <circle cx="106" cy="748" r="13" />
              <circle cx="52" cy="698" r="12" />
            </g>
            <path d="M1040 20 Q1120 70 1180 120" stroke={accent} strokeOpacity="0.35" strokeWidth="2" />
          </>
        )}

        {ornamentKind === 'fern-fronds' && (
          <>
            <rect x="18" y="18" width="1164" height="764" rx="16" stroke={border} strokeWidth="2" />
            <path d="M18 18 L145 18 Q70 70 18 145 Z" fill={accent} fillOpacity="0.11" />
            <path d="M1182 782 L1055 782 Q1130 730 1182 655 Z" fill={accent} fillOpacity="0.11" />
            <path d="M1182 18 L1095 18 Q1145 55 1182 105 Z" fill={accentSecondary} fillOpacity="0.1" />
            <path d="M18 782 L105 782 Q55 745 18 695 Z" fill={accentSecondary} fillOpacity="0.1" />
          </>
        )}

        {ornamentKind === 'bistro-stars' && (
          <>
            <circle cx="48" cy="752" r="95" fill={accentSecondary} fillOpacity="0.07" />
            <circle cx="1152" cy="48" r="95" fill={accent} fillOpacity="0.06" />
            <rect x="22" y="22" width="1156" height="756" stroke={accentSecondary} strokeOpacity="0.58" strokeWidth="2" />
            <rect x="31" y="31" width="1138" height="738" stroke={accent} strokeOpacity="0.3" strokeWidth="1" />
            <path d="M22 68 H68 V22 M1132 22 V68 H1178 M22 732 H68 V778 M1132 778 V732 H1178" stroke={accentSecondary} strokeOpacity="0.55" strokeWidth="1.8" />
            <polygon points="600,12 604,22 614,22 606,28 609,38 600,32 591,38 594,28 586,22 596,22" fill={accentSecondary} />
            <polygon points="600,762 604,772 614,772 606,778 609,788 600,782 591,788 594,778 586,772 596,772" fill={accentSecondary} />
          </>
        )}

        {ornamentKind === 'blueprint-ticks' && (
          <>
            <rect x="22" y="22" width="1156" height="756" stroke={accent} strokeOpacity="0.35" strokeWidth="1.5" />
            {/* Corner drafting crop marks */}
            <path d="M12 42 H36 M42 12 V36 M1188 42 H1164 M1158 12 V36 M12 758 H36 M42 788 V764 M1188 758 H1164 M1158 788 V764" stroke={accent} strokeWidth="2.5" />
          </>
        )}

        {ornamentKind === 'top-ribbon' && (
          <>
            <rect x="0" y="0" width="1200" height="14" fill={accent} />
            <rect x="0" y="14" width="1200" height="3" fill={accentSecondary} fillOpacity="0.65" />
            <line x1="28" y1="774" x2="1172" y2="774" stroke={border} strokeWidth="1.5" />
          </>
        )}

        {ornamentKind === 'minimal-ticks' && (
          <>
            <path d="M22 52 V22 H52 M1148 22 H1178 V52 M22 748 V778 H52 M1148 778 H1178 V748" stroke={accent} strokeWidth="2.2" />
          </>
        )}

        {ornamentKind === 'terracotta-stripe' && (
          <>
            <rect x="0" y="0" width="16" height="800" fill={accent} />
            <rect x="16" y="0" width="5" height="800" fill={accentSecondary} fillOpacity="0.45" />
            <rect x="34" y="20" width="1146" height="760" stroke={border} strokeWidth="1.5" />
          </>
        )}

        {ornamentKind === 'midnight-frame' && (
          <>
            <rect x="20" y="20" width="1160" height="760" rx="10" stroke={accent} strokeOpacity="0.45" strokeWidth="1.5" />
            <rect x="28" y="28" width="1144" height="744" rx="6" stroke={accentSecondary} strokeOpacity="0.25" strokeWidth="1" />
            <line x1="44" y1="20" x2="210" y2="20" stroke={accent} strokeWidth="3.5" />
            <line x1="990" y1="780" x2="1156" y2="780" stroke={accentSecondary} strokeWidth="3.5" />
          </>
        )}

        {ornamentKind === 'compass-corners' && (
          <>
            <rect x="22" y="22" width="1156" height="756" stroke={border} strokeWidth="2" />
            <rect x="30" y="30" width="1140" height="740" stroke={accent} strokeOpacity="0.3" strokeWidth="1" strokeDasharray="6 6" />
            <g stroke={accent} strokeOpacity="0.4" strokeWidth="1.6">
              <circle cx="1142" cy="58" r="18" />
              <line x1="1142" y1="34" x2="1142" y2="82" />
              <line x1="1118" y1="58" x2="1166" y2="58" />
            </g>
          </>
        )}

        {ornamentKind === 'chalk-dash' && (
          <>
            <rect x="20" y="20" width="1160" height="760" rx="12" stroke={border} strokeWidth="2.5" strokeDasharray="12 8" />
            <rect x="30" y="30" width="1140" height="740" rx="8" stroke={accent} strokeOpacity="0.32" strokeWidth="1" />
          </>
        )}

        {ornamentKind === 'art-deco' && (
          <>
            <rect x="22" y="22" width="1156" height="756" stroke={accent} strokeOpacity="0.55" strokeWidth="2" />
            <path d="M22 66 H66 V22 M1134 22 V66 H1178 M22 734 H66 V778 M1134 778 V734 H1178" stroke={accent} strokeWidth="2.5" />
            <path d="M34 52 H52 V34 M1148 34 V52 H1166 M34 748 H52 V766 M1148 766 V748 H1166" stroke={accentSecondary} strokeWidth="2" />
          </>
        )}

        {ornamentKind === 'postcard-airmail' && (
          <>
            <rect x="14" y="14" width="1172" height="772" stroke={accent} strokeWidth="5" strokeDasharray="24 24" strokeOpacity="0.65" />
            <rect x="14" y="14" width="1172" height="772" stroke={accentSecondary} strokeWidth="5" strokeDasharray="24 24" strokeDashoffset="24" strokeOpacity="0.6" />
            <rect x="24" y="24" width="1152" height="752" stroke={border} strokeWidth="1.2" />
          </>
        )}

        {ornamentKind === 'bauhaus-blocks' && (
          <>
            <rect x="0" y="0" width="18" height="270" fill={accent} />
            <rect x="0" y="270" width="18" height="260" fill={accentSecondary} />
            <rect x="0" y="530" width="18" height="270" fill="#eab308" />
            <line x1="34" y1="22" x2="1174" y2="22" stroke="#18181b" strokeOpacity="0.18" strokeWidth="1.5" />
            <line x1="34" y1="778" x2="1174" y2="778" stroke="#18181b" strokeOpacity="0.18" strokeWidth="1.5" />
          </>
        )}

        {ornamentKind === 'laurel-corners' && (
          <>
            <rect x="22" y="22" width="1156" height="756" rx="8" stroke={border} strokeWidth="2" />
            <rect x="30" y="30" width="1140" height="740" rx="5" stroke={accent} strokeOpacity="0.3" strokeWidth="1" />
            <path d="M560 22 H640" stroke={accent} strokeWidth="4" />
            <path d="M560 778 H640" stroke={accent} strokeWidth="4" />
          </>
        )}

        {ornamentKind === 'notebook-margin' && (
          <>
            <line x1="56" y1="0" x2="56" y2="800" stroke={accentSecondary} strokeOpacity="0.4" strokeWidth="2" />
            <circle cx="28" cy="140" r="9" fill="#ffffff" stroke={border} strokeWidth="1.5" />
            <circle cx="28" cy="400" r="9" fill="#ffffff" stroke={border} strokeWidth="1.5" />
            <circle cx="28" cy="660" r="9" fill="#ffffff" stroke={border} strokeWidth="1.5" />
            <rect x="2" y="2" width="1196" height="796" stroke={border} strokeWidth="1.5" />
          </>
        )}

        {ornamentKind === 'origami-folds' && (
          <>
            <rect x="18" y="18" width="1164" height="764" stroke={border} strokeWidth="1.5" />
            <polygon points="1120,18 1182,18 1182,80" fill={accent} fillOpacity="0.2" />
            <polygon points="1120,18 1120,80 1182,80" fill={accentSecondary} fillOpacity="0.14" />
            <polygon points="18,720 18,782 80,782" fill={accent} fillOpacity="0.2" />
            <polygon points="18,720 80,720 80,782" fill={accentSecondary} fillOpacity="0.14" />
          </>
        )}

        {ornamentKind === 'watercolor-blobs' && (
          <>
            <circle cx="40" cy="40" r="110" fill={accent} fillOpacity="0.08" />
            <circle cx="1165" cy="765" r="125" fill={accentSecondary} fillOpacity="0.09" />
            <circle cx="1150" cy="55" r="75" fill={accentSecondary} fillOpacity="0.06" />
            <rect x="20" y="20" width="1160" height="760" rx="18" stroke={border} strokeWidth="1.5" />
          </>
        )}

        {ornamentKind === 'hanok-lattice' && (
          <>
            <rect x="20" y="20" width="1160" height="760" stroke={border} strokeWidth="2.5" />
            <rect x="30" y="30" width="1140" height="740" stroke={accent} strokeOpacity="0.35" strokeWidth="1" />
            {/* Lattice corner squares */}
            <g stroke={accent} strokeOpacity="0.45" strokeWidth="1.6">
              <rect x="20" y="20" width="28" height="28" />
              <line x1="34" y1="20" x2="34" y2="48" />
              <line x1="20" y1="34" x2="48" y2="34" />
              <rect x="1152" y="20" width="28" height="28" />
              <line x1="1166" y1="20" x2="1166" y2="48" />
              <line x1="1152" y1="34" x2="1180" y2="34" />
              <rect x="20" y="752" width="28" height="28" />
              <line x1="34" y1="752" x2="34" y2="780" />
              <line x1="20" y1="766" x2="48" y2="766" />
              <rect x="1152" y="752" width="28" height="28" />
              <line x1="1166" y1="752" x2="1166" y2="780" />
              <line x1="1152" y1="766" x2="1180" y2="766" />
            </g>
          </>
        )}
      </svg>
    </div>
  );
}
