'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import '@/components/library.css';
import type { ThemeId } from '@/types/case';
import { BrandWordmark } from '@/components/BrandWordmark';
import {
  getLibraryStudioMeta,
  LIBRARY_CATALOG,
  LIBRARY_CATEGORIES,
  LIBRARY_STUDIOS,
  type LibraryStudioId,
} from '@/lib/libraryCatalog';
import { loadGlobalTheme, saveGlobalTheme } from '@/lib/globalTheme';
import { isValidThemeId, THEMES } from '@/lib/themeManager';

const PAGE_SIZE = 12;

function applyDocumentTheme(themeId: ThemeId) {
  if (typeof document === 'undefined') return;
  if (themeId === 'clinical-sage') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', themeId);
  }
}

export function LibraryGallery() {
  const [theme, setTheme] = useState<ThemeId>('clinical-sage');
  const [studioFilter, setStudioFilter] = useState<'all' | LibraryStudioId>('all');
  const [topicFilter, setTopicFilter] = useState<string>('All Topics');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const galleryTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const saved = loadGlobalTheme('clinical-sage');
    applyDocumentTheme(saved);
    const t = window.setTimeout(() => setTheme(saved), 0);
    return () => window.clearTimeout(t);
  }, []);

  const handleSelectTheme = (nextTheme: ThemeId) => {
    setTheme(nextTheme);
    applyDocumentTheme(nextTheme);
    saveGlobalTheme(nextTheme);
  };

  const studioCounts = useMemo(() => {
    const counts: Record<string, number> = { all: LIBRARY_CATALOG.length };
    for (const s of LIBRARY_STUDIOS) {
      counts[s.id] = LIBRARY_CATALOG.filter((item) => item.studio === s.id).length;
    }
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LIBRARY_CATALOG.filter((item) => {
      if (studioFilter !== 'all' && item.studio !== studioFilter) return false;
      if (topicFilter !== 'All Topics' && item.category !== topicFilter) return false;
      if (!q) return true;
      const studioMeta = getLibraryStudioMeta(item.studio);
      const haystack = [
        item.title,
        item.subtitle,
        item.category,
        item.level,
        item.stats,
        studioMeta.label,
        ...item.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [studioFilter, topicFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageItems = filteredItems.slice(startIdx, startIdx + PAGE_SIZE);

  const changePage = (next: number) => {
    const clamped = Math.max(1, Math.min(totalPages, next));
    setPage(clamped);
    galleryTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResetFilters = () => {
    setStudioFilter('all');
    setTopicFilter('All Topics');
    setQuery('');
    setPage(1);
  };

  const hasActiveFilters =
    studioFilter !== 'all' || topicFilter !== 'All Topics' || query.trim().length > 0;

  return (
    <main className="home-shell">
      <header className="home-topbar">
        <Link href="/" className="wordmark-link" title="Return to Case Archive Hub">
          <BrandWordmark title="CASE ARCHIVE" subtitle="DEMO LIBRARY" />
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <select
            className="theme-select-compact"
            aria-label="Color theme"
            value={theme}
            onChange={(e) => {
              if (isValidThemeId(e.target.value)) handleSelectTheme(e.target.value);
            }}
          >
            {THEMES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <Link href="/" className="btn btn-secondary btn-sm">
            ← Home
          </Link>
        </div>
      </header>

      <section className="home-hero">
        <span className="serif-italic home-kicker">
          📚 Curated gallery · {LIBRARY_CATALOG.length} ready-to-launch JSON demos
        </span>
        <h1 className="serif-title home-headline">
          Explore the archive
          <em>click to load &amp; validate.</em>
        </h1>
        <p className="home-lead">
          Browse {LIBRARY_CATALOG.length} pre-built, schema-verified JSON demos—including{' '}
          <strong>{studioCounts['case-study'] || 0} Case Studies</strong> (Brief, Normal, Long &amp;
          Very Long across 15 disciplines), Slide Studio decks (including A0/A1 Japanese, Mandarin
          &amp; French), Career Path roadmaps, Social Media feeds, and CueDeck video storyboards.
          Click any card to jump straight to its studio with
          the dictionary already loaded and validated—ready to enter with one click.
        </p>
        <div className="home-links">
          <span>24 Case Studies</span>
          <span>·</span>
          <span>24 Slide Decks (A0–B2 &amp; STEM)</span>
          <span>·</span>
          <span>5 Career Paths</span>
          <span>·</span>
          <span>5 Social Feeds</span>
          <span>·</span>
          <span>2 CueDecks</span>
        </div>
      </section>

      <div ref={galleryTopRef} />

      {/* Filters & Search Card */}
      <article className="paper-card lib-controls-card">
        <div className="card-band">
          <div>
            <span className="micro-label">FILTER &amp; DISCOVER</span>
            <strong style={{ display: 'block', fontSize: '15px' }}>
              Filter by Studio, Subject Topic, Language Level, or Keyword
            </strong>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleResetFilters}
            >
              Reset filters
            </button>
          )}
        </div>
        <div className="card-body">
          <div className="lib-search-row">
            <input
              type="search"
              className="lib-search-input"
              placeholder={`Search ${LIBRARY_CATALOG.length} demos… (e.g., Test-Time Compute, CRISPR, Geothermal, Japanese A0, EU AI Act, Bank Run)`}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>

          {/* Studio Filter Tabs */}
          <div className="lib-studio-tabs" role="tablist" aria-label="Filter by studio">
            <button
              type="button"
              role="tab"
              aria-selected={studioFilter === 'all'}
              className={`lib-studio-tab ${studioFilter === 'all' ? 'active' : ''}`}
              onClick={() => {
                setStudioFilter('all');
                setPage(1);
              }}
            >
              <span>📚 All Studios</span>
              <span className="lib-studio-count">{studioCounts.all}</span>
            </button>
            {LIBRARY_STUDIOS.map((st) => (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={studioFilter === st.id}
                className={`lib-studio-tab ${studioFilter === st.id ? 'active' : ''}`}
                onClick={() => {
                  setStudioFilter(st.id);
                  setPage(1);
                }}
              >
                <span>
                  {st.emoji} {st.shortLabel}
                </span>
                <span className="lib-studio-count">{studioCounts[st.id] || 0}</span>
              </button>
            ))}
          </div>

          {/* Topic Filter Chips */}
          <div className="lib-topic-row" aria-label="Filter by subject topic">
            {LIBRARY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`lib-topic-chip ${topicFilter === cat ? 'active' : ''}`}
                onClick={() => {
                  setTopicFilter(cat);
                  setPage(1);
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </article>

      {/* Results Count */}
      <div className="lib-results-bar">
        <span className="micro-label">
          {filteredItems.length === 0
            ? '0 DEMOS MATCHING FILTERS'
            : `SHOWING ${startIdx + 1}–${Math.min(
                startIdx + PAGE_SIZE,
                filteredItems.length
              )} OF ${filteredItems.length} DEMOS · PAGE ${safePage} OF ${totalPages}`}
        </span>
        <span className="micro-label">CLICK ANY CARD TO AUTO-LOAD &amp; VALIDATE</span>
      </div>

      {/* Card Matrix Grid */}
      {pageItems.length === 0 ? (
        <div className="lib-empty-state">
          <div style={{ fontSize: '36px', marginBottom: '8px' }}>🔎</div>
          <h3 className="serif-title" style={{ margin: '0 0 6px' }}>
            No demos match that filter
          </h3>
          <p style={{ margin: '0 0 14px', color: 'var(--ink-secondary)', fontSize: '14px' }}>
            Try clearing your search keyword or switching back to All Studios / All Topics.
          </p>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleResetFilters}>
            Show All {LIBRARY_CATALOG.length} Demos
          </button>
        </div>
      ) : (
        <section className="lib-grid" aria-label="Demo library cards">
          {pageItems.map((item) => {
            const studio = getLibraryStudioMeta(item.studio);
            const targetHref = `${studio.route}?library=${encodeURIComponent(item.slug)}`;
            const cardStyle = {
              ['--card-accent' as string]: studio.accentHex,
              ['--card-soft' as string]: studio.softBgHex,
              ['--card-border' as string]: studio.borderHex,
            } as React.CSSProperties;

            return (
              <Link key={item.slug} href={targetHref} className="lib-card" style={cardStyle}>
                <div className="lib-card-head">
                  <span className="lib-studio-pill">
                    <span>{studio.emoji}</span>
                    <span>{studio.shortLabel}</span>
                  </span>
                  <span className="micro-label">{item.estimatedTime}</span>
                </div>

                <div className="lib-card-body">
                  <div className="lib-card-hero">
                    <span className="lib-emoji-badge" aria-hidden="true">
                      {item.emoji}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <h2 className="lib-card-title">{item.title}</h2>
                      <span className="lib-card-level">
                        {item.category} · {item.level}
                      </span>
                    </div>
                  </div>

                  <p className="lib-card-sub">{item.subtitle}</p>

                  <div className="lib-tag-row">
                    {item.tags.slice(0, 4).map((tag, i) => (
                      <span key={i} className="lib-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="lib-card-foot">
                  <span className="lib-card-stats">{item.stats}</span>
                  <span className="lib-card-cta">{studio.ctaLabel}</span>
                </div>
              </Link>
            );
          })}
        </section>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <nav className="lib-pagination" aria-label="Library pagination">
          <button
            type="button"
            className="lib-page-btn"
            disabled={safePage <= 1}
            onClick={() => changePage(safePage - 1)}
          >
            ← Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              className={`lib-page-btn ${p === safePage ? 'active' : ''}`}
              aria-current={p === safePage ? 'page' : undefined}
              onClick={() => changePage(p)}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            className="lib-page-btn"
            disabled={safePage >= totalPages}
            onClick={() => changePage(safePage + 1)}
          >
            Next →
          </button>
        </nav>
      )}

      <footer className="home-footer">
        <span className="micro-label">
          CASE ARCHIVE · DEMO LIBRARY · {LIBRARY_CATALOG.length} PRE-VALIDATED JSON DEMOS
        </span>
        <span className="micro-label">ZERO SERVER PERSISTENCE · INSTANT LOCAL VALIDATION</span>
      </footer>
    </main>
  );
}
