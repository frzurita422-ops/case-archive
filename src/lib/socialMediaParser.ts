import type {
  SocialComment,
  SocialFeedDictionary,
  SocialPost,
  SocialPostMeme,
} from '@/types/socialMedia';
import { extractJsonString, stripCommentsAndTrailingCommas } from '@/lib/caseParser';
import { getSocialMemeById } from '@/lib/socialMediaMemes';

export interface ParsedSocialFeedResult {
  parsed: SocialFeedDictionary;
  repaired: boolean;
  notes: string[];
}

export function sanitizeAndParseSocialJson(raw: string): ParsedSocialFeedResult {
  const cleanRaw = String(raw || '').replace(/^\uFEFF/, '').trim();
  try {
    return {
      parsed: JSON.parse(cleanRaw) as SocialFeedDictionary,
      repaired: false,
      notes: [],
    };
  } catch {
    // fall through to sanitization
  }

  const notes: string[] = [];
  const candidate = extractJsonString(cleanRaw);
  if (candidate !== cleanRaw) notes.push('stripped surrounding commentary/markdown fences');
  try {
    return {
      parsed: JSON.parse(candidate) as SocialFeedDictionary,
      repaired: true,
      notes,
    };
  } catch {
    // fall through
  }

  const cleaned = stripCommentsAndTrailingCommas(candidate);
  if (cleaned !== candidate) notes.push('removed comments or trailing commas');
  try {
    return {
      parsed: JSON.parse(cleaned) as SocialFeedDictionary,
      repaired: true,
      notes,
    };
  } catch (err) {
    if (!cleaned.includes('"') && (cleaned.includes('“') || cleaned.includes('”'))) {
      const quoteFixed = cleaned.replace(/[“”]/g, '"');
      try {
        notes.push('normalized curly structural quotes');
        return {
          parsed: JSON.parse(quoteFixed) as SocialFeedDictionary,
          repaired: true,
          notes,
        };
      } catch {
        // fall through
      }
    }
    throw err;
  }
}

export function validateSocialFeed(
  data: Partial<SocialFeedDictionary> | null | undefined
): string[] {
  const errors: string[] = [];
  if (!data || typeof data !== 'object') {
    return ['Root value must be a JSON object.'];
  }
  if (!data.feed_meta || typeof data.feed_meta !== 'object') {
    errors.push('Missing "feed_meta" object.');
  } else if (!data.feed_meta.feed_title && !data.feed_meta.topic) {
    errors.push('Missing "feed_meta.feed_title" or "feed_meta.topic".');
  }
  if (!Array.isArray(data.posts) || data.posts.length === 0) {
    errors.push('"posts" must be a non-empty array of social media posts.');
  } else {
    data.posts.forEach((p: Partial<SocialPost>, idx: number) => {
      if (!p || typeof p !== 'object') {
        errors.push(`posts[${idx}] must be an object.`);
        return;
      }
      if (!p.author_name && !p.handle) {
        errors.push(`posts[${idx}] is missing "author_name" or "handle".`);
      }
      if (!p.body && !p.svg_graphic && !p.meme?.meme_id) {
        errors.push(`posts[${idx}] must have "body" text, a "meme", or an "svg_graphic".`);
      }
    });
  }
  return errors;
}

function normalizeComments(comments: unknown, prefix: string): SocialComment[] {
  if (!Array.isArray(comments)) return [];
  return comments
    .filter((c): c is Partial<SocialComment> => Boolean(c && typeof c === 'object'))
    .map((c, idx) => {
      const id = c.id || `${prefix}_c${idx + 1}`;
      const handleRaw = c.handle || `@${String(c.author_name || 'user').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'user'}`;
      return {
        id,
        author_name: c.author_name || 'Community Member',
        handle: handleRaw.startsWith('@') ? handleRaw : `@${handleRaw}`,
        role: c.role,
        verified: Boolean(c.verified),
        timestamp: c.timestamp || '1h',
        body: String(c.body || ''),
        likes: typeof c.likes === 'number' && Number.isFinite(c.likes) ? c.likes : 0,
        replies: normalizeComments(c.replies, id),
      };
    });
}

function normalizeMeme(raw: unknown): SocialPostMeme | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const id = String(obj.meme_id || obj.memeId || obj.id || '').trim().toLowerCase();
  if (!id) return undefined;
  const matched = getSocialMemeById(id);
  const top = typeof obj.top_text === 'string'
    ? obj.top_text.trim()
    : typeof obj.topText === 'string'
      ? obj.topText.trim()
      : undefined;
  const bottom = typeof obj.bottom_text === 'string'
    ? obj.bottom_text.trim()
    : typeof obj.bottomText === 'string'
      ? obj.bottomText.trim()
      : undefined;
  const labels = Array.isArray(obj.labels)
    ? obj.labels.map((x) => String(x || '').trim()).filter(Boolean)
    : undefined;
  const caption = typeof obj.caption === 'string' ? obj.caption.trim() : undefined;

  return {
    meme_id: matched ? matched.id : id,
    ...(top ? { top_text: top } : {}),
    ...(bottom ? { bottom_text: bottom } : {}),
    ...(labels && labels.length > 0 ? { labels } : {}),
    ...(caption ? { caption } : {}),
  };
}

export function normalizeSocialFeed(data: SocialFeedDictionary): SocialFeedDictionary {
  const posts: SocialPost[] = (data.posts || []).map((p, idx) => {
    const id = p.id || `post_${idx + 1}`;
    const handleRaw =
      p.handle ||
      `@${String(p.author_name || 'author').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'author'}`;
    const extractedTags = Array.from(
      new Set(
        [
          ...(Array.isArray(p.hashtags) ? p.hashtags : []),
          ...(String(p.body || '').match(/#[A-Za-z0-9_]+/g) || []),
        ].map((t) => (t.startsWith('#') ? t : `#${t}`))
      )
    );

    return {
      ...p,
      id,
      author_name: p.author_name || 'Archive Member',
      handle: handleRaw.startsWith('@') ? handleRaw : `@${handleRaw}`,
      verified: Boolean(p.verified),
      timestamp: p.timestamp || `${idx + 1}h`,
      body: String(p.body || ''),
      hashtags: extractedTags,
      meme: normalizeMeme(p.meme),
      svg_graphic: p.svg_graphic ? sanitizeInlineSvg(p.svg_graphic) : undefined,
      likes: typeof p.likes === 'number' && Number.isFinite(p.likes) ? p.likes : 0,
      retweets: typeof p.retweets === 'number' && Number.isFinite(p.retweets) ? p.retweets : 0,
      views: p.views || undefined,
      comments: normalizeComments(p.comments, id),
    };
  });

  return {
    feed_meta: {
      platform_name: data.feed_meta?.platform_name || 'ArchiveStream',
      feed_title: data.feed_meta?.feed_title || data.feed_meta?.topic || 'Social Media Feed',
      topic: data.feed_meta?.topic || data.feed_meta?.feed_title || 'General Discussion',
      subtitle: data.feed_meta?.subtitle || '',
      volume_tier: data.feed_meta?.volume_tier,
      tone: data.feed_meta?.tone,
      emoji_level: data.feed_meta?.emoji_level,
      trending_tags: Array.isArray(data.feed_meta?.trending_tags)
        ? data.feed_meta.trending_tags.map((t) => (t.startsWith('#') ? t : `#${t}`))
        : [],
    },
    posts,
  };
}

/**
 * Safely sanitizes AI-generated inline SVG markup by stripping dangerous elements
 * (<script>, <foreignObject>, <iframe>, <object>) and inline event handlers / javascript: URLs.
 */
export function sanitizeInlineSvg(svgRaw: string): string {
  const trimmed = String(svgRaw || '').trim();
  if (!trimmed.toLowerCase().includes('<svg')) return '';

  const startIdx = trimmed.toLowerCase().indexOf('<svg');
  const endIdx = trimmed.toLowerCase().lastIndexOf('</svg>');
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) return '';

  let svg = trimmed.slice(startIdx, endIdx + 6);

  // Strip dangerous tags and their bodies
  svg = svg.replace(/<\s*(script|foreignObject|iframe|object|embed|style)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
  svg = svg.replace(/<\s*(script|foreignObject|iframe|object|embed)[^>]*\/?>/gi, '');
  // Strip inline event handlers like onclick="..." or onload='...'
  svg = svg.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  // Strip javascript: / data:text/html URIs in href/xlink:href
  svg = svg.replace(/(xlink:)?href\s*=\s*(?:"\s*(?:javascript|data:text\/html)[^"]*"|'\s*(?:javascript|data:text\/html)[^']*')/gi, '');

  return svg;
}

export function countCommentsRecursive(comments?: SocialComment[]): number {
  if (!Array.isArray(comments)) return 0;
  return comments.reduce((sum, c) => sum + 1 + countCommentsRecursive(c.replies), 0);
}

export function countAllFeedComments(feed: SocialFeedDictionary): number {
  return feed.posts.reduce((sum, p) => sum + countCommentsRecursive(p.comments), 0);
}

export function countVisualSvgPosts(feed: SocialFeedDictionary): number {
  return feed.posts.filter((p) => Boolean(p.svg_graphic || p.meme?.meme_id)).length;
}

export function formatCompactCount(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(num);
}
