import {
  findLibraryItemBySlug,
  type LibraryDemoItem,
  type LibraryStudioId,
} from '@/lib/libraryCatalog';

export interface LoadedLibraryDemo {
  item: LibraryDemoItem;
  rawJson: string;
}

/**
 * Checks if the current URL contains `?library=<slug>` matching the active studio.
 * If present, strips the query param cleanly from browser history (so refreshes keep
 * user progress instead of re-fetching) and fetches the static pre-validated JSON file.
 */
export async function consumeLibraryQueryParam(
  expectedStudio: LibraryStudioId
): Promise<LoadedLibraryDemo | null> {
  if (typeof window === 'undefined') return null;

  const url = new URL(window.location.href);
  const slug = url.searchParams.get('library');
  if (!slug) return null;

  const item = findLibraryItemBySlug(slug);
  if (!item || item.studio !== expectedStudio) return null;

  // Clean URL immediately while preserving Next.js App Router history state
  url.searchParams.delete('library');
  const cleanUrl = `${url.pathname}${url.search}${url.hash}`;
  window.history.replaceState(window.history.state, '', cleanUrl);

  const res = await fetch(item.jsonPath, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Could not load demo file (${res.status})`);
  }
  const rawJson = await res.text();
  return { item, rawJson };
}
