'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import '@/components/landing.css';
import type { ThemeId } from '@/types/case';
import { BrandWordmark } from '@/components/BrandWordmark';
import {
  consumeActivityCycleAndRotateTheme,
  saveGlobalTheme,
} from '@/lib/globalTheme';
import {
  applyDocumentTheme,
  pickRandomTheme,
  THEMES,
} from '@/lib/themeManager';
import {
  findLibraryItemBySlug,
  getLibraryStudioMeta,
  LIBRARY_CATALOG,
} from '@/lib/libraryCatalog';

const TOTAL_LIBRARY_DEMOS = LIBRARY_CATALOG.length;
const TOTAL_CASE_STUDIES = LIBRARY_CATALOG.filter((item) => item.studio === 'case-study').length;
const TOTAL_SLIDE_DECKS = LIBRARY_CATALOG.filter((item) => item.studio === 'slide-studio').length;

interface StudioPortalCard {
  number: string;
  title: string;
  tag: string;
  emoji: string;
  href: string;
  accentHex: string;
  description: string;
  features: string[];
  cta: string;
}

const STUDIO_PORTALS: readonly StudioPortalCard[] = [
  {
    number: 'STUDIO 01',
    title: 'Demo Library',
    tag: `${TOTAL_LIBRARY_DEMOS} READY DEMOS`,
    emoji: '📚',
    href: '/library',
    accentHex: '#3f6212',
    description:
      `Skip setup and explore ${TOTAL_LIBRARY_DEMOS} schema-verified JSON demos (${TOTAL_CASE_STUDIES} Case Studies & ${TOTAL_SLIDE_DECKS} Slide Decks) spanning AI, cybersecurity, engineering, medicine, climate, space, law, economics, and A0–C1 languages.`,
    features: [`${TOTAL_LIBRARY_DEMOS} Validated JSONs`, `${TOTAL_CASE_STUDIES} Case Studies`, 'Offline Ready'],
    cta: 'Browse Demo Library →',
  },
  {
    number: 'STUDIO 02',
    title: 'Case Investigation Studio',
    tag: 'FORENSIC DOSSIER',
    emoji: '🔎',
    href: '/case-studio',
    accentHex: '#25644a',
    description:
      'Step through a 5-slide concept primer, 5 or 10 modular evidence records with built-in SVG charts & infographics, peer forum debate, Evidence Drawer exhibits, and a 10-question mastery quiz.',
    features: ['11 SVG Charts & Infographics', 'Evidence Drawer', 'Post-Mortem PDF'],
    cta: 'Open Case Studio →',
  },
  {
    number: 'STUDIO 03',
    title: 'Slide Studio',
    tag: 'PRESENTATIONS & PDF',
    emoji: '📊',
    href: '/slides',
    accentHex: '#1f5b8f',
    description:
      'Build lively Landscape or Portrait self-study presentation decks with 20 editorial frame decorations, interactive reading/grammar drills, exact-replica Answer Key slides, and full-bleed PDF export.',
    features: ['Landscape & Portrait', '20 Decorations', 'Full-Bleed PDF'],
    cta: 'Open Slide Studio →',
  },
  {
    number: 'STUDIO 04',
    title: 'Career Path Builder',
    tag: 'CURRICULUM ROADMAP',
    emoji: '🧭',
    href: '/career-path',
    accentHex: '#92400e',
    description:
      'Design full university-style trimester Career Paths and drill into individual Course Curricular Guidelines—with sequential scaffolding timelines, checklists, and printable PDF guides.',
    features: ['Trimester Roadmaps', 'Course Guidelines', 'Prompt Chaining'],
    cta: 'Open Career Path →',
  },
  {
    number: 'STUDIO 05',
    title: 'Social Media Simulator',
    tag: 'THREADED TIMELINE',
    emoji: '💬',
    href: '/social-media',
    accentHex: '#7e22ce',
    description:
      'Explore any discipline as an interactive social timeline complete with handles, nested comment threads, 30 offline meme templates, custom SVG graphics, bookmarks, and read tracking.',
    features: ['Nested Threads', '30 Preset Memes', 'Read Tracking'],
    cta: 'Open Social Media →',
  },
  {
    number: 'STUDIO 06',
    title: 'CueDeck Video Studio',
    tag: 'YOUTUBE & SHORTS',
    emoji: '🎬',
    href: '/cuedeck',
    accentHex: '#a73e2c',
    description:
      'Stage and record crisp 16:9 YouTube explainers or 9:16 Shorts without timeline burnout—featuring 8 visual stage modes, slide transitions, Ken Burns motion, and live canvas annotations.',
    features: ['16:9 & 9:16 Stage', 'Slide Transitions', 'Canvas Annotations'],
    cta: 'Open CueDeck →',
  },
];

export function LandingHub() {
  const router = useRouter();
  const [theme, setTheme] = useState<ThemeId>('clinical-sage');
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Rotates to a fresh random theme if starting a new session OR returning from an active studio
    const initialTheme = consumeActivityCycleAndRotateTheme('clinical-sage');
    const t = window.setTimeout(() => setTheme(initialTheme), 0);

    // Gracefully redirect legacy `/?library=<slug>` bookmarks to the studio route
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('library');
    if (slug) {
      const item = findLibraryItemBySlug(slug);
      const targetRoute = item ? getLibraryStudioMeta(item.studio).route : '/case-studio';
      router.replace(`${targetRoute}?library=${encodeURIComponent(slug)}`);
    }

    return () => window.clearTimeout(t);
  }, [router]);

  useEffect(() => {
    if (!themeMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setThemeMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [themeMenuOpen]);

  const handleSelectTheme = (nextTheme: ThemeId) => {
    setTheme(nextTheme);
    applyDocumentTheme(nextTheme);
    saveGlobalTheme(nextTheme);
    setThemeMenuOpen(false);
  };

  const handleRandomTheme = () => {
    const nextTheme = pickRandomTheme(theme);
    handleSelectTheme(nextTheme);
  };

  const activeThemeDef = THEMES.find((t) => t.id === theme) || THEMES[0];

  return (
    <main className="home-shell landing-shell">
      <header className="home-topbar">
        <BrandWordmark title="CASE ARCHIVE" subtitle="MODULAR LEARNING SUITE" />
        <div className="landing-theme-controls">
          <div className="landing-theme-dropdown" ref={themeMenuRef}>
            <button
              type="button"
              className={`landing-theme-trigger ${themeMenuOpen ? 'is-open' : ''}`}
              aria-haspopup="listbox"
              aria-expanded={themeMenuOpen}
              aria-label={`Color theme: ${activeThemeDef.name}`}
              onClick={() => setThemeMenuOpen((prev) => !prev)}
            >
              <span className="landing-theme-dots" aria-hidden="true">
                <span style={{ background: activeThemeDef.swatches[0] }} />
                <span style={{ background: activeThemeDef.swatches[2] }} />
              </span>
              <span className="landing-theme-trigger-label">{activeThemeDef.name}</span>
              <span className="landing-theme-chevron" aria-hidden="true">
                {themeMenuOpen ? '▴' : '▾'}
              </span>
            </button>

            {themeMenuOpen && (
              <div
                className="landing-theme-menu"
                role="listbox"
                aria-label="Choose a color theme"
              >
                {THEMES.map((t) => {
                  const isActive = t.id === theme;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      className={`landing-theme-option ${isActive ? 'is-active' : ''}`}
                      onClick={() => handleSelectTheme(t.id)}
                    >
                      <span className="landing-theme-swatches" aria-hidden="true">
                        {t.swatches.slice(0, 3).map((hex, i) => (
                          <span key={i} style={{ background: hex }} />
                        ))}
                      </span>
                      <span className="landing-theme-option-name">{t.name}</span>
                      {isActive && (
                        <span className="landing-theme-check" aria-hidden="true">
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleRandomTheme}
            title={`Pick a random color theme from all ${THEMES.length} themes`}
          >
            🎲 Random
          </button>

          <Link
            href="/login"
            className="btn btn-primary btn-sm"
            title="Sign in or open your SaaS Dashboard"
          >
            🔐 Sign In
          </Link>
        </div>
      </header>

      <section className="landing-hero">
        <span className="serif-italic landing-hero-kicker">
          ✦ Prompt-driven, stateless interactive learning suite
        </span>
        <h1 className="serif-title landing-hero-title">
          Choose your studio,
          <em>learn without limits.</em>
        </h1>
        <p className="landing-hero-lead">
          Six modular workspaces hydrated entirely from AI-generated JSON—no accounts, no API keys,
          and no server storage. Pick a studio below, copy its engineered prompt, paste the JSON
          back in, and start studying right away.
        </p>
        <div className="landing-hero-pills">
          <span className="landing-meta-pill">6 Modular Studios</span>
          <span className="landing-meta-pill">{TOTAL_LIBRARY_DEMOS} Built-In Library Demos</span>
          <span className="landing-meta-pill">{THEMES.length} Synced Editorial Themes</span>
          <span className="landing-meta-pill">100% Local &amp; Stateless</span>
        </div>
      </section>

      <section aria-label="Available Studios">
        <div className="landing-section-head">
          <div>
            <span className="micro-label">STUDIO DIRECTORY · SELECT A WORKSPACE</span>
          </div>
          <span className="micro-label">EVERY STUDIO RETURNS HERE VIA ← HOME</span>
        </div>

        <div className="landing-grid">
          {STUDIO_PORTALS.map((studio) => (
            <Link
              key={studio.href}
              href={studio.href}
              className="landing-studio-card"
              style={{ ['--studio-accent' as string]: studio.accentHex }}
            >
              <div className="landing-card-top">
                <div className="landing-card-badge-group">
                  <span className="landing-card-emoji" aria-hidden="true">
                    {studio.emoji}
                  </span>
                  <span className="micro-label">{studio.number}</span>
                </div>
                <span className="landing-card-tag">{studio.tag}</span>
              </div>

              <div className="landing-card-body">
                <h2 className="landing-card-title">{studio.title}</h2>
                <p className="landing-card-desc">{studio.description}</p>
                <div className="landing-card-features">
                  {studio.features.map((feat) => (
                    <span key={feat} className="landing-feature-chip">
                      {feat}
                    </span>
                  ))}
                </div>
              </div>

              <div className="landing-card-footer">
                <span className="landing-card-cta">{studio.cta}</span>
                <span className="landing-card-route">{studio.href}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="landing-workflow" aria-label="How Case Archive works">
        <div className="card-band">
          <div>
            <span className="micro-label">STATELESS WORKFLOW</span>
            <strong style={{ display: 'block', fontSize: '15px' }}>
              How every studio works in 3 simple steps
            </strong>
          </div>
          <span className="micro-label">ZERO API KEYS · LOCAL BROWSER STORAGE</span>
        </div>
        <div className="landing-workflow-grid">
          <div className="landing-workflow-step">
            <span className="micro-label">STEP 01 · PROMPT</span>
            <h3>Copy the studio prompt</h3>
            <p>
              Open any studio and copy its engineered interview prompt into your preferred AI
              assistant to customize topic, depth, and format.
            </p>
          </div>
          <div className="landing-workflow-step">
            <span className="micro-label">STEP 02 · HYDRATE</span>
            <h3>Paste or drop the JSON</h3>
            <p>
              Paste the AI&apos;s JSON output—or pick one of the {TOTAL_LIBRARY_DEMOS} pre-validated demos from the
              Library—to validate and stage your workspace instantly.
            </p>
          </div>
          <div className="landing-workflow-step">
            <span className="micro-label">STEP 03 · MASTER</span>
            <h3>Interact, annotate &amp; export</h3>
            <p>
              Highlight passages, pass mastery quizzes, record videos, or export full-bleed PDF
              study decks and post-mortem reports.
            </p>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <span className="micro-label">CASE ARCHIVE · MODULAR LEARNING SUITE</span>
        <span className="micro-label">OBSERVE · QUESTION · TEST · REVISE</span>
      </footer>
    </main>
  );
}
