'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import '@/components/library.css';
import { BrandWordmark } from '@/components/BrandWordmark';
import {
  getLibraryStudioMeta,
  LIBRARY_CATEGORIES,
  LIBRARY_STUDIOS,
  type LibraryDemoItem,
  type LibraryStudioId,
} from '@/lib/libraryCatalog';
import type { CaseStudyMetaRow } from '@/types/saas';
import { loadGlobalTheme } from '@/lib/globalTheme';
import {
  getOfflineCacheStatus,
  syncAllOfflineAssets,
  type OfflineCacheStatus,
  type OfflineSyncProgress,
} from '@/lib/offlineCache';

const PAGE_SIZE = 12;
const READ_STORAGE_KEY = 'case_archive_library_read_v1';
const SORT_ORDER_STORAGE_KEY = 'case_archive_library_sort_order_v1';
const SHUFFLE_SEED_STORAGE_KEY = 'case_archive_library_shuffle_seed_v1';
const VIEW_MODE_STORAGE_KEY = 'case_archive_library_view_mode_v1';

type ReadFilterMode = 'all' | 'unread' | 'read';
type SortOrderMode = 'random' | 'normal';
type DisplayViewMode = 'pagination' | 'feed';

function generateRandomSeed(previousSeed?: number): number {
  let next = Math.floor(Math.random() * 0x7fffffff) + 1;
  if (previousSeed && next === previousSeed) {
    next = ((next + 104729) % 0x7fffffff) + 1;
  }
  return next;
}

function loadSortOrder(): SortOrderMode {
  if (typeof window === 'undefined') return 'random';
  try {
    const raw = window.localStorage.getItem(SORT_ORDER_STORAGE_KEY);
    if (raw === 'normal' || raw === 'random') return raw;
  } catch {
    // Ignore storage read errors
  }
  return 'random';
}

function saveSortOrder(mode: SortOrderMode) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SORT_ORDER_STORAGE_KEY, mode);
  } catch {
    // Ignore storage write errors
  }
}

function loadOrCreateShuffleSeed(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(SHUFFLE_SEED_STORAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : NaN;
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
    const created = generateRandomSeed();
    window.localStorage.setItem(SHUFFLE_SEED_STORAGE_KEY, String(created));
    return created;
  } catch {
    return generateRandomSeed();
  }
}

function saveShuffleSeed(seed: number) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SHUFFLE_SEED_STORAGE_KEY, String(seed));
  } catch {
    // Ignore storage write errors
  }
}

function loadViewMode(): DisplayViewMode {
  if (typeof window === 'undefined') return 'pagination';
  try {
    const raw = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY);
    if (raw === 'feed' || raw === 'pagination') return raw;
  } catch {
    // Ignore storage read errors
  }
  return 'pagination';
}

function saveViewMode(mode: DisplayViewMode) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage write errors
  }
}

/** Deterministic seeded Fisher-Yates shuffle (Mulberry32) for hydration-safe randomization. */
function shuffleWithSeed<T>(items: readonly T[], seed: number): T[] {
  const arr = items.slice();
  let state = (seed >>> 0) || 1;
  const nextRand = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function loadReadSlugs(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(READ_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((s): s is string => typeof s === 'string'));
    }
  } catch {
    // Ignore storage read errors
  }
  return new Set();
}

function saveReadSlugs(slugs: Set<string>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(Array.from(slugs)));
  } catch {
    // Ignore storage quota errors
  }
}

export function LibraryGallery() {
  const [studioFilter, setStudioFilter] = useState<'all' | LibraryStudioId>('all');
  const [topicFilter, setTopicFilter] = useState<string>('All Topics');
  const [showTopics, setShowTopics] = useState<boolean>(false);
  const [readFilter, setReadFilter] = useState<ReadFilterMode>('unread');
  const [sortOrder, setSortOrder] = useState<SortOrderMode>('random');
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [viewMode, setViewMode] = useState<DisplayViewMode>('pagination');
  const [feedCount, setFeedCount] = useState<number>(PAGE_SIZE);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [readSlugs, setReadSlugs] = useState<Set<string>>(() => new Set());
  const [catalogItems, setCatalogItems] = useState<LibraryDemoItem[]>([]);
  const [catalogLoading, setCatalogLoading] = useState<boolean>(true);
  const [offlineStatus, setOfflineStatus] = useState<OfflineCacheStatus>({
    supported: true,
    cachedDemos: 0,
    totalDemos: 0,
    isComplete: false,
  });
  const [syncProgress, setSyncProgress] = useState<OfflineSyncProgress | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(true);

  const galleryTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    loadGlobalTheme('clinical-sage');
    const savedRead = loadReadSlugs();
    const savedSortOrder = loadSortOrder();
    const savedSeed = loadOrCreateShuffleSeed();
    const savedViewMode = loadViewMode();
    const onlineNow = typeof navigator === 'undefined' ? true : navigator.onLine;
    const t = window.setTimeout(() => {
      setReadSlugs(savedRead);
      setSortOrder(savedSortOrder);
      setShuffleSeed(savedSeed);
      setViewMode(savedViewMode);
      setIsOnline(onlineNow);
    }, 0);

    let cancelled = false;
    fetch('/api/case-studies?status=published', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((json: { items?: CaseStudyMetaRow[] }) => {
        if (cancelled) return;
        const mapped: LibraryDemoItem[] = (json.items ?? []).map((row) => ({
          id: row.id,
          slug: row.slug,
          studio: 'case-study',
          title: row.title,
          subtitle: row.subtitle,
          category: row.category,
          level: row.level,
          emoji: row.emoji || '🔎',
          tags: row.tags || [],
          stats: row.stats || `${row.record_count} Records`,
          estimatedTime: row.estimated_time || '',
          jsonPath: `/api/case-studies/${encodeURIComponent(row.slug)}`,
        }));
        setCatalogItems(mapped);
        setCatalogLoading(false);
        return getOfflineCacheStatus(mapped);
      })
      .then((status) => {
        if (!cancelled && status) setOfflineStatus(status);
      })
      .catch(() => {
        if (!cancelled) setCatalogLoading(false);
      });

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      cancelled = true;
      window.clearTimeout(t);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const toggleReadSlug = (slug: string, e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setReadSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) {
        next.delete(slug);
      } else {
        next.add(slug);
      }
      saveReadSlugs(next);
      return next;
    });
  };

  const handleOfflineSync = async () => {
    if (syncProgress !== null) return;
    setSyncProgress({ done: offlineStatus.cachedDemos, total: catalogItems.length, phase: 'routes' });
    try {
      const updated = await syncAllOfflineAssets((prog) => setSyncProgress(prog), catalogItems);
      setOfflineStatus(updated);
    } finally {
      setSyncProgress(null);
    }
  };

  const studioCounts = useMemo(() => {
    const counts: Record<string, number> = { all: catalogItems.length };
    for (const s of LIBRARY_STUDIOS) {
      counts[s.id] = catalogItems.filter((item) => item.studio === s.id).length;
    }
    return counts;
  }, [catalogItems]);

  const orderedCatalog = useMemo(() => {
    if (sortOrder === 'normal' || shuffleSeed === 0) {
      return catalogItems;
    }
    return shuffleWithSeed(catalogItems, shuffleSeed);
  }, [catalogItems, sortOrder, shuffleSeed]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orderedCatalog.filter((item) => {
      if (studioFilter !== 'all' && item.studio !== studioFilter) return false;
      if (topicFilter !== 'All Topics' && item.category !== topicFilter) return false;
      if (readFilter === 'read' && !readSlugs.has(item.slug)) return false;
      if (readFilter === 'unread' && readSlugs.has(item.slug)) return false;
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
  }, [orderedCatalog, studioFilter, topicFilter, readFilter, readSlugs, query]);

  const resetPaging = () => {
    setPage(1);
    setFeedCount(PAGE_SIZE);
  };

  const handleToggleSortOrder = () => {
    const nextMode: SortOrderMode = sortOrder === 'random' ? 'normal' : 'random';
    setSortOrder(nextMode);
    saveSortOrder(nextMode);
    resetPaging();
  };

  const handleRefreshRandomOrder = () => {
    const freshSeed = generateRandomSeed(shuffleSeed);
    setShuffleSeed(freshSeed);
    saveShuffleSeed(freshSeed);
    if (sortOrder !== 'random') {
      setSortOrder('random');
      saveSortOrder('random');
    }
    resetPaging();
  };

  const handleToggleViewMode = () => {
    const nextMode: DisplayViewMode = viewMode === 'pagination' ? 'feed' : 'pagination';
    setViewMode(nextMode);
    saveViewMode(nextMode);
    resetPaging();
  };

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const displayedItems =
    viewMode === 'feed'
      ? filteredItems.slice(0, feedCount)
      : filteredItems.slice(startIdx, startIdx + PAGE_SIZE);
  const remainingFeedCount = Math.max(0, filteredItems.length - displayedItems.length);

  // Sliding 4-page window: Page 1 -> [1,2,3,4], Page 2 -> [2,3,4,5], clamped at the tail
  const PAGE_WINDOW = 4;
  const windowStart = Math.max(1, Math.min(safePage, totalPages - PAGE_WINDOW + 1));
  const windowEnd = Math.min(totalPages, windowStart + PAGE_WINDOW - 1);
  const visiblePages = Array.from(
    { length: windowEnd - windowStart + 1 },
    (_, i) => windowStart + i
  );

  const changePage = (next: number) => {
    const clamped = Math.max(1, Math.min(totalPages, next));
    setPage(clamped);
    galleryTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResetFilters = () => {
    setStudioFilter('all');
    setTopicFilter('All Topics');
    setReadFilter('unread');
    setQuery('');
    resetPaging();
  };

  const handleShowAllDemos = () => {
    setStudioFilter('all');
    setTopicFilter('All Topics');
    setReadFilter('all');
    setQuery('');
    resetPaging();
  };

  const hasActiveFilters =
    studioFilter !== 'all' ||
    topicFilter !== 'All Topics' ||
    readFilter !== 'unread' ||
    query.trim().length > 0;

  return (
    <main className="home-shell">
      <header className="home-topbar">
        <Link href="/" className="wordmark-link" title="Return to Case Archive Landing Page">
          <BrandWordmark title="CASE ARCHIVE" subtitle="DEMO LIBRARY" />
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <Link href="/" className="btn btn-secondary btn-sm">
            ← Home
          </Link>
        </div>
      </header>

      <section className="home-hero">
        <span className="serif-italic home-kicker">
          📚 Curated gallery · {catalogItems.length} ready-to-launch JSON demos
        </span>
        <h1 className="serif-title home-headline">
          Explore the archive
          <em>click to load &amp; validate.</em>
        </h1>
        <p className="home-lead">
          Browse {catalogItems.length} pre-built, schema-verified JSON demos—including{' '}
          <strong>{studioCounts['case-study'] || 0} Case Studies</strong> (Brief, Normal, Long &amp;
          Very Long across 15 disciplines),{' '}
          <strong>{studioCounts['slide-studio'] || 0} Slide Studio decks</strong> (Japanese A0,
          Mandarin A0, French A1–C1 &amp; 20 STEM/Humanities decks), Career Path roadmaps, Social
          Media feeds, and CueDeck video storyboards. Click any card to jump straight to its studio
          with the dictionary already loaded and validated—ready to enter with one click.
        </p>
        <div className="home-links">
          <span>{studioCounts['case-study'] || 0} Case Studies</span>
          <span>·</span>
          <span>{studioCounts['slide-studio'] || 0} Slide Decks (A0–C1 &amp; STEM)</span>
          <span>·</span>
          <span>{studioCounts['career-path'] || 0} Career Paths</span>
          <span>·</span>
          <span>{studioCounts['social-media'] || 0} Social Feeds</span>
          <span>·</span>
          <span>{studioCounts['cuedeck'] || 0} CueDecks</span>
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
          <div className="lib-band-actions">
            {!isOnline && <span className="lib-offline-pill">✈ Offline Mode</span>}
            {offlineStatus.supported && (
              <button
                type="button"
                className={`lib-offline-btn ${offlineStatus.isComplete ? 'is-ready' : ''}`}
                disabled={syncProgress !== null || (!isOnline && !offlineStatus.isComplete)}
                onClick={handleOfflineSync}
                title="Download all 7 studios and all Demo Library JSON files to your device for offline use"
              >
                {syncProgress
                  ? syncProgress.phase === 'routes'
                    ? '⬇ Caching studios…'
                    : `⬇ Saving ${syncProgress.done}/${syncProgress.total}…`
                  : offlineStatus.isComplete
                    ? `✓ Offline Ready (${offlineStatus.cachedDemos}/${offlineStatus.totalDemos})`
                    : offlineStatus.cachedDemos > 0
                      ? `⬇ Save All Offline (${offlineStatus.cachedDemos}/${offlineStatus.totalDemos})`
                      : `⬇ Save All ${offlineStatus.totalDemos} Offline`}
              </button>
            )}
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
        </div>
        <div className="card-body">
          <div className="lib-search-row">
            <input
              type="search"
              className="lib-search-input"
              placeholder={`Search ${catalogItems.length} demos… (e.g., Test-Time Compute, CRISPR, Geothermal, Japanese A0, EU AI Act, Bank Run)`}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                resetPaging();
              }}
            />
          </div>

          {/* Studio Filter Tabs + Collapsible Topics Toggle */}
          <div
            className={`lib-studio-tabs ${showTopics ? 'is-topics-open' : ''}`}
            role="tablist"
            aria-label="Filter by studio"
          >
            <button
              type="button"
              role="tab"
              aria-selected={studioFilter === 'all'}
              className={`lib-studio-tab ${studioFilter === 'all' ? 'active' : ''}`}
              onClick={() => {
                setStudioFilter('all');
                resetPaging();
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
                  resetPaging();
                }}
              >
                <span>
                  {st.emoji} {st.shortLabel}
                </span>
                <span className="lib-studio-count">{studioCounts[st.id] || 0}</span>
              </button>
            ))}
            <button
              type="button"
              className={`lib-topics-toggle ${showTopics ? 'is-open' : ''} ${
                topicFilter !== 'All Topics' ? 'has-topic' : ''
              }`}
              aria-expanded={showTopics}
              onClick={() => setShowTopics((prev) => !prev)}
            >
              <span>{showTopics ? '▾' : '▸'}</span>
              <span>
                {topicFilter !== 'All Topics'
                  ? `Topic: ${topicFilter}`
                  : `Topics (${LIBRARY_CATEGORIES.length - 1})`}
              </span>
            </button>
          </div>

          {/* Topic Filter Chips (hidden by default to save space) */}
          {showTopics && (
            <div className="lib-topic-row" aria-label="Filter by subject topic">
              {LIBRARY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`lib-topic-chip ${topicFilter === cat ? 'active' : ''}`}
                  onClick={() => {
                    setTopicFilter(cat);
                    resetPaging();
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      </article>

      {/* Results Count, Display Mode, Order Toggle & Read Filter */}
      <div className="lib-results-bar">
        <span className="micro-label">
          {filteredItems.length === 0
            ? '0 DEMOS MATCHING FILTERS'
            : viewMode === 'feed'
              ? `SHOWING 1–${displayedItems.length} OF ${filteredItems.length} DEMOS · FEED VIEW`
              : `SHOWING ${startIdx + 1}–${Math.min(
                  startIdx + PAGE_SIZE,
                  filteredItems.length
                )} OF ${filteredItems.length} DEMOS · PAGE ${safePage} OF ${totalPages}`}
        </span>
        <div className="lib-results-controls">
          <button
            type="button"
            className={`lib-view-toggle ${viewMode === 'feed' ? 'is-feed' : ''}`}
            aria-pressed={viewMode === 'feed'}
            title={
              viewMode === 'feed'
                ? 'Feed view (Show More +12) — click to switch back to Pagination'
                : 'Pagination view (12 per page) — click to switch to Feed view'
            }
            onClick={handleToggleViewMode}
          >
            {viewMode === 'feed' ? '📜 Feed' : '📄 Pages'}
          </button>
          <div className="lib-order-group" role="group" aria-label="Display order controls">
            <button
              type="button"
              className={`lib-order-toggle ${sortOrder === 'random' ? 'is-random' : ''}`}
              aria-pressed={sortOrder === 'random'}
              title={
                sortOrder === 'random'
                  ? 'Showing saved random order — click to switch to normal order'
                  : 'Showing normal order — click to return to your saved random order'
              }
              onClick={handleToggleSortOrder}
            >
              {sortOrder === 'random' ? '🔀 Random' : '↕ Normal'}
            </button>
            {sortOrder === 'random' && (
              <button
                type="button"
                className="lib-order-refresh"
                aria-label="Refresh random order"
                title="Generate a new random order"
                onClick={handleRefreshRandomOrder}
              >
                ↻
              </button>
            )}
          </div>
          <div className="lib-read-filter-group" role="group" aria-label="Filter by read status">
            <button
              type="button"
              className={`lib-read-filter-btn ${readFilter === 'all' ? 'active' : ''}`}
              onClick={() => {
                setReadFilter('all');
                resetPaging();
              }}
            >
              All
            </button>
            <button
              type="button"
              className={`lib-read-filter-btn ${readFilter === 'unread' ? 'active' : ''}`}
              onClick={() => {
                setReadFilter('unread');
                resetPaging();
              }}
            >
              Unread ({catalogItems.length - readSlugs.size})
            </button>
            <button
              type="button"
              className={`lib-read-filter-btn ${readFilter === 'read' ? 'active' : ''}`}
              onClick={() => {
                setReadFilter('read');
                resetPaging();
              }}
            >
              ✓ Read ({readSlugs.size})
            </button>
          </div>
        </div>
      </div>

      {/* Card Matrix Grid */}
      {catalogLoading ? (
        <div className="lib-empty-state">
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>📚</div>
          <h3 className="serif-title" style={{ margin: '0 0 6px' }}>
            Loading Case Study Library…
          </h3>
          <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '14px' }}>
            Fetching published Case Studies from Supabase.
          </p>
        </div>
      ) : displayedItems.length === 0 ? (
        <div className="lib-empty-state">
          <div style={{ fontSize: '36px', marginBottom: '8px' }}>🔎</div>
          <h3 className="serif-title" style={{ margin: '0 0 6px' }}>
            No demos match that filter
          </h3>
          <p style={{ margin: '0 0 14px', color: 'var(--ink-secondary)', fontSize: '14px' }}>
            Try clearing your search keyword or switching back to All Studios / All Topics.
          </p>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleShowAllDemos}>
            Show All {catalogItems.length} Demos
          </button>
        </div>
      ) : (
        <section className="lib-grid" aria-label="Demo library cards">
          {displayedItems.map((item) => {
            const studio = getLibraryStudioMeta(item.studio);
            const targetHref = `${studio.route}?library=${encodeURIComponent(item.slug)}`;
            const cardStyle = {
              ['--card-accent' as string]: studio.accentHex,
              ['--card-soft' as string]: studio.softBgHex,
              ['--card-border' as string]: studio.borderHex,
            } as React.CSSProperties;

            const isRead = readSlugs.has(item.slug);

            return (
              <Link
                key={item.slug}
                href={targetHref}
                className={`lib-card ${isRead ? 'is-read' : ''}`}
                style={cardStyle}
              >
                <div className="lib-card-head">
                  <span className="lib-studio-pill">
                    <span>{studio.emoji}</span>
                    <span>{studio.shortLabel}</span>
                  </span>
                  <div className="lib-card-head-right">
                    <span className="micro-label">{item.estimatedTime}</span>
                    <button
                      type="button"
                      className={`lib-read-btn ${isRead ? 'is-read' : ''}`}
                      aria-pressed={isRead}
                      aria-label={isRead ? `Mark "${item.title}" as unread` : `Mark "${item.title}" as read`}
                      title={isRead ? 'Read — click to clear' : 'Mark as read'}
                      onClick={(e) => toggleReadSlug(item.slug, e)}
                    >
                      {isRead ? '✓ Read' : '○'}
                    </button>
                  </div>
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

      {/* Pagination Controls (default) OR Feed "Show More" Control */}
      {viewMode === 'pagination' && totalPages > 1 && (
        <nav className="lib-pagination" aria-label="Library pagination">
          <button
            type="button"
            className="lib-page-btn"
            disabled={safePage <= 1}
            onClick={() => changePage(safePage - 1)}
          >
            ← Prev
          </button>
          {visiblePages.map((p) => (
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
          <span className="lib-page-meta">
            Page {safePage} of {totalPages}
          </span>
        </nav>
      )}

      {viewMode === 'feed' && displayedItems.length > 0 && (
        <div className="lib-feed-more-bar">
          {remainingFeedCount > 0 ? (
            <>
              <button
                type="button"
                className="lib-show-more-btn"
                onClick={() => setFeedCount((prev) => prev + PAGE_SIZE)}
              >
                Show More (+{Math.min(PAGE_SIZE, remainingFeedCount)})
              </button>
              <span className="lib-page-meta">
                Showing {displayedItems.length} of {filteredItems.length} · {remainingFeedCount}{' '}
                remaining
              </span>
            </>
          ) : (
            <span className="lib-page-meta">
              All {filteredItems.length} matching demos displayed
            </span>
          )}
        </div>
      )}

      <footer className="home-footer">
        <span className="micro-label">
          CASE ARCHIVE · DEMO LIBRARY · {catalogItems.length} PRE-VALIDATED JSON DEMOS
        </span>
        <span className="micro-label">ZERO SERVER PERSISTENCE · INSTANT LOCAL VALIDATION</span>
      </footer>
    </main>
  );
}
