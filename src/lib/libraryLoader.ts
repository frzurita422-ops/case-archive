import type { LibraryDemoItem, LibraryStudioId } from '@/lib/libraryCatalog';
import { LIBRARY_OFFLINE_CACHE } from '@/lib/offlineCache';
import { PENDING_DRAFT_KEY } from '@/components/dashboard/AdminCaseCreatorModal';
import type { CaseStudyFullRow, PendingDraftInspection } from '@/types/saas';

export interface LoadedLibraryDemo {
  item: LibraryDemoItem;
  rawJson: string;
  autoLaunch?: boolean;
}

async function readFromOfflineCache(cacheKey: string): Promise<string | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const libCache = await window.caches.open(LIBRARY_OFFLINE_CACHE);
    const hit = (await libCache.match(cacheKey)) || (await window.caches.match(cacheKey));
    if (hit && hit.ok) {
      return await hit.text();
    }
  } catch {
    // Ignore Cache Storage errors in private/restricted browsers
  }
  return null;
}

/**
 * Loads Case Study payloads into `/case-studio` from:
 *  1) `?inspectDraft=1` — Admin draft stored in sessionStorage for live inspection before publishing
 *  2) `?caseId=<uuid>` — Supabase `public.case_studies` record opened from `/dashboard`
 *  3) `?library=<slug>` — Supabase `public.case_studies` record opened from `/library`
 */
export async function consumeLibraryQueryParam(
  expectedStudio: LibraryStudioId
): Promise<LoadedLibraryDemo | null> {
  if (typeof window === 'undefined') return null;
  if (expectedStudio !== 'case-study') return null;

  const url = new URL(window.location.href);
  const isInspectDraft = url.searchParams.get('inspectDraft') === '1';
  const caseId = url.searchParams.get('caseId');
  const slug = url.searchParams.get('library');
  const fromDashboard = url.searchParams.get('from') === 'dashboard';

  // 1) Admin live Draft Inspection
  if (isInspectDraft) {
    const stored = window.sessionStorage.getItem(PENDING_DRAFT_KEY);
    if (!stored) return null;
    try {
      const draft = JSON.parse(stored) as PendingDraftInspection;
      return {
        item: {
          slug: 'draft-inspection',
          studio: 'case-study',
          title: draft.title,
          subtitle: draft.subtitle,
          category: draft.category,
          level: draft.level,
          emoji: draft.emoji,
          tags: draft.tags,
          stats: draft.stats,
          estimatedTime: draft.estimated_time,
          jsonPath: '',
        },
        rawJson: draft.rawJson,
        autoLaunch: true,
      };
    } catch {
      return null;
    }
  }

  const lookup = caseId || slug;
  if (!lookup) return null;

  // Clean ?library param when opened from public library (keep ?caseId & ?from=dashboard for InspectBar)
  if (slug && !caseId) {
    url.searchParams.delete('library');
    const cleanUrl = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(window.history.state, '', cleanUrl);
  }

  const apiUrl = `/api/case-studies/${encodeURIComponent(lookup)}`;

  const toLoaded = (row: CaseStudyFullRow): LoadedLibraryDemo => ({
    item: {
      id: row.id,
      slug: row.slug,
      studio: 'case-study',
      title: row.title,
      subtitle: row.subtitle,
      category: row.category,
      level: row.level,
      emoji: row.emoji,
      tags: row.tags || [],
      stats: row.stats || '',
      estimatedTime: row.estimated_time || '',
      jsonPath: apiUrl,
    },
    rawJson: JSON.stringify(row.payload),
    autoLaunch: fromDashboard || Boolean(caseId),
  });

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const cached = await readFromOfflineCache(apiUrl);
    if (cached) {
      const parsed = JSON.parse(cached) as { item?: CaseStudyFullRow };
      if (parsed.item) return toLoaded(parsed.item);
    }
  }

  try {
    const res = await fetch(apiUrl, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`Could not load case study (${res.status})`);
    }
    if ('caches' in window) {
      const clone = res.clone();
      window.caches
        .open(LIBRARY_OFFLINE_CACHE)
        .then((cache) => cache.put(apiUrl, clone))
        .catch(() => undefined);
    }
    const json = (await res.json()) as { item?: CaseStudyFullRow };
    if (!json.item) throw new Error('Case study payload missing.');
    return toLoaded(json.item);
  } catch (err) {
    const cached = await readFromOfflineCache(apiUrl);
    if (cached) {
      const parsed = JSON.parse(cached) as { item?: CaseStudyFullRow };
      if (parsed.item) return toLoaded(parsed.item);
    }
    throw err instanceof Error
      ? err
      : new Error('Could not load Case Study from Supabase.');
  }
}
