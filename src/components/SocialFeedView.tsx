'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ThemeId } from '@/types/case';
import type { SocialComment, SocialFeedDictionary, SocialPost } from '@/types/socialMedia';
import {
  countAllFeedComments,
  countCommentsRecursive,
  countVisualSvgPosts,
  formatCompactCount,
} from '@/lib/socialMediaParser';
import { renderSocialPresetMemeSvg } from '@/lib/socialMediaMemes';
import { renderMathInElement } from '@/lib/mathRenderer';
import { THEMES } from '@/lib/themeManager';

interface SocialFeedViewProps {
  feed: SocialFeedDictionary;
  activeTheme: ThemeId;
  selectedPostId: string | null;
  likedIds: Set<string>;
  retweetedIds: Set<string>;
  bookmarkedIds: Set<string>;
  readPostIds: Set<string>;
  userRepliesByPost: Record<string, SocialComment[]>;
  onSelectPost: (postId: string | null) => void;
  onToggleLike: (id: string) => void;
  onToggleRetweet: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onToggleRead: (postId: string) => void;
  onAddReply: (postId: string, text: string) => void;
  onSelectTheme: (themeId: ThemeId) => void;
  onOpenMemeLibrary: () => void;
  onBackToSetup: () => void;
  onClearFeed: () => void;
}

const AVATAR_PALETTE = [
  '#2d624d',
  '#24477a',
  '#8e3b2e',
  '#5b4b8a',
  '#1e6b7b',
  '#7c5a2b',
  '#3e6b48',
  '#9b2931',
];

function avatarColorFor(handle: string): string {
  let hash = 0;
  for (let i = 0; i < handle.length; i++) {
    hash = (hash * 31 + handle.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

function getInitials(name: string): string {
  const parts = String(name || 'U')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function renderFormattedBody(
  body: string,
  onClickTag: (tag: string) => void
) {
  const parts = body.split(/(#[A-Za-z0-9_]+)/g);
  return parts.map((part, idx) => {
    if (/^#[A-Za-z0-9_]+$/.test(part)) {
      return (
        <button
          key={idx}
          type="button"
          className="social-inline-tag"
          onClick={(e) => {
            e.stopPropagation();
            onClickTag(part);
          }}
        >
          {part}
        </button>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function CommentNode({
  comment,
  depth,
  likedIds,
  onToggleLike,
  onClickTag,
}: {
  comment: SocialComment;
  depth: number;
  likedIds: Set<string>;
  onToggleLike: (id: string) => void;
  onClickTag: (tag: string) => void;
}) {
  const liked = likedIds.has(comment.id);
  const likeCount = comment.likes + (liked ? 1 : 0);

  return (
    <article className={`social-comment-card ${depth > 0 ? 'is-nested' : ''}`}>
      <div className="social-post-head">
        <span
          className={`social-avatar ${depth > 0 ? 'is-sm' : ''}`}
          style={{ background: avatarColorFor(comment.handle) }}
        >
          {getInitials(comment.author_name)}
        </span>
        <div className="social-author-meta">
          <div className="social-author-row">
            <strong className="social-author-name">{comment.author_name}</strong>
            {comment.verified && (
              <span className="social-verified" title="Verified voice" aria-label="Verified">
                ✓
              </span>
            )}
            <span className="social-handle">{comment.handle}</span>
            <span className="social-dot">·</span>
            <span className="social-time">{comment.timestamp}</span>
            {comment.role && <span className="social-role-pill">{comment.role}</span>}
          </div>
          <p className="social-comment-body">
            {renderFormattedBody(comment.body, onClickTag)}
          </p>
          <div className="social-comment-actions">
            <button
              type="button"
              className={`social-action-btn ${liked ? 'is-liked' : ''}`}
              onClick={() => onToggleLike(comment.id)}
            >
              <span>{liked ? '♥' : '♡'}</span>
              <span>{formatCompactCount(likeCount)}</span>
            </button>
          </div>
        </div>
      </div>

      {comment.replies && comment.replies.length > 0 && (
        <div className="social-nested-replies">
          {comment.replies.map((reply) => (
            <CommentNode
              key={reply.id}
              comment={reply}
              depth={depth + 1}
              likedIds={likedIds}
              onToggleLike={onToggleLike}
              onClickTag={onClickTag}
            />
          ))}
        </div>
      )}
    </article>
  );
}

export function SocialFeedView({
  feed,
  activeTheme,
  selectedPostId,
  likedIds,
  retweetedIds,
  bookmarkedIds,
  readPostIds,
  userRepliesByPost,
  onSelectPost,
  onToggleLike,
  onToggleRetweet,
  onToggleBookmark,
  onToggleRead,
  onAddReply,
  onSelectTheme,
  onOpenMemeLibrary,
  onBackToSetup,
  onClearFeed,
}: SocialFeedViewProps) {
  const [filterTab, setFilterTab] = useState<'all' | 'unread' | 'visuals' | 'bookmarked'>('all');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [activeAuthor, setActiveAuthor] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [replyDraft, setReplyDraft] = useState('');
  const [lightboxSvg, setLightboxSvg] = useState<{ svg: string; caption?: string } | null>(null);

  const feedContainerRef = useRef<HTMLDivElement | null>(null);
  const savedScrollYRef = useRef<number>(0);
  const shouldRestoreScrollRef = useRef<boolean>(false);

  const selectedPost = useMemo(
    () => (selectedPostId ? feed.posts.find((p) => p.id === selectedPostId) || null : null),
    [feed.posts, selectedPostId]
  );

  // Restore exact feed scroll position when returning from a post thread
  useEffect(() => {
    if (!selectedPostId && shouldRestoreScrollRef.current) {
      shouldRestoreScrollRef.current = false;
      const targetY = savedScrollYRef.current;
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
      });
    }
  }, [selectedPostId]);

  const handleOpenPost = (postId: string) => {
    if (typeof window !== 'undefined') {
      savedScrollYRef.current = window.scrollY;
    }
    onSelectPost(postId);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const handleBackToFeed = () => {
    shouldRestoreScrollRef.current = true;
    onSelectPost(null);
  };

  // Render offline KaTeX inside posts and threads when content changes
  useEffect(() => {
    if (feedContainerRef.current) {
      renderMathInElement(feedContainerRef.current);
    }
  }, [feed, selectedPostId, filterTab, activeTag, activeAuthor, searchQuery, userRepliesByPost]);

  // Close SVG lightbox on Escape
  useEffect(() => {
    if (!lightboxSvg) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxSvg(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxSvg]);

  // Aggregate trending hashtags & featured authors from the loaded feed
  const trendingTags = useMemo(() => {
    const counts = new Map<string, number>();
    (feed.feed_meta.trending_tags || []).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1));
    feed.posts.forEach((p) => {
      (p.hashtags || []).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1));
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [feed]);

  const featuredAuthors = useMemo(() => {
    const map = new Map<string, { name: string; handle: string; role?: string; verified?: boolean; count: number }>();
    feed.posts.forEach((p) => {
      const prev = map.get(p.handle);
      if (prev) {
        prev.count += 1;
      } else {
        map.set(p.handle, {
          name: p.author_name,
          handle: p.handle,
          role: p.role,
          verified: p.verified,
          count: 1,
        });
      }
    });
    return Array.from(map.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [feed.posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return feed.posts.filter((p) => {
      if (filterTab === 'unread' && readPostIds.has(p.id)) return false;
      if (filterTab === 'visuals' && !p.svg_graphic && !p.meme?.meme_id) return false;
      if (filterTab === 'bookmarked' && !bookmarkedIds.has(p.id)) return false;
      if (
        activeTag &&
        !(p.hashtags || []).some((t) => t.toLowerCase() === activeTag.toLowerCase()) &&
        !p.body.toLowerCase().includes(activeTag.toLowerCase())
      ) {
        return false;
      }
      if (activeAuthor && p.handle !== activeAuthor) return false;
      if (q) {
        const hay = `${p.author_name} ${p.handle} ${p.role || ''} ${p.body} ${(p.hashtags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [feed.posts, filterTab, readPostIds, bookmarkedIds, activeTag, activeAuthor, searchQuery]);

  const handleTagClick = (tag: string) => {
    onSelectPost(null);
    setActiveTag((prev) => (prev?.toLowerCase() === tag.toLowerCase() ? null : tag));
  };

  const getTotalRepliesForPost = (post: SocialPost) =>
    countCommentsRecursive(post.comments) + (userRepliesByPost[post.id]?.length || 0);

  const handleSubmitReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost || !replyDraft.trim()) return;
    onAddReply(selectedPost.id, replyDraft.trim());
    setReplyDraft('');
  };

  const renderPostCard = (post: SocialPost, isDetail: boolean) => {
    const liked = likedIds.has(post.id);
    const retweeted = retweetedIds.has(post.id);
    const bookmarked = bookmarkedIds.has(post.id);
    const isRead = readPostIds.has(post.id);
    const likesCount = post.likes + (liked ? 1 : 0);
    const retweetsCount = post.retweets + (retweeted ? 1 : 0);
    const replyCount = getTotalRepliesForPost(post);
    const visualSvg = post.meme?.meme_id
      ? renderSocialPresetMemeSvg(post.meme, false)
      : post.svg_graphic;
    const visualCaption = post.meme?.caption || post.svg_caption;

    return (
      <article
        key={post.id}
        className={`paper-card social-post-card ${isDetail ? 'is-detail' : 'is-clickable'} ${!isDetail && isRead ? 'is-read' : ''}`}
        onClick={() => {
          if (!isDetail) {
            handleOpenPost(post.id);
          }
        }}
      >
        {(post.pinned || post.reposted_by) && (
          <div className="social-post-context-banner">
            {post.pinned ? '📌 Pinned Post' : `🔁 Reposted by ${post.reposted_by}`}
          </div>
        )}

        <div className="social-post-inner">
          <div className="social-post-head">
            <span
              className="social-avatar"
              style={{ background: avatarColorFor(post.handle) }}
            >
              {getInitials(post.author_name)}
            </span>

            <div className="social-author-meta">
              <div className="social-author-row">
                <strong className="social-author-name">{post.author_name}</strong>
                {post.verified && (
                  <span className="social-verified" title="Verified voice" aria-label="Verified">
                    ✓
                  </span>
                )}
                <span className="social-handle">{post.handle}</span>
                <span className="social-dot">·</span>
                <span className="social-time">{post.timestamp}</span>
                {post.role && <span className="social-role-pill">{post.role}</span>}
                {isRead && (
                  <button
                    type="button"
                    className="social-read-badge"
                    title="Already read (click to mark unread)"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleRead(post.id);
                    }}
                  >
                    ✓ Read
                  </button>
                )}
              </div>

              <div className={`social-post-body ${isDetail ? 'is-detail' : ''}`}>
                {renderFormattedBody(post.body, handleTagClick)}
              </div>

              {visualSvg && (
                <figure
                  className="social-svg-frame"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxSvg({ svg: visualSvg, caption: visualCaption });
                  }}
                  title="Click to enlarge visual"
                >
                  <div
                    className="social-svg-canvas"
                    dangerouslySetInnerHTML={{ __html: visualSvg }}
                  />
                  {visualCaption && (
                    <figcaption className="social-svg-caption">{visualCaption}</figcaption>
                  )}
                </figure>
              )}

              {post.quoted_post && (
                <div className="social-quote-card" onClick={(e) => e.stopPropagation()}>
                  <div className="social-author-row" style={{ marginBottom: '4px' }}>
                    <strong className="social-author-name" style={{ fontSize: '12.5px' }}>
                      {post.quoted_post.author_name}
                    </strong>
                    <span className="social-handle">{post.quoted_post.handle}</span>
                    {post.quoted_post.timestamp && (
                      <>
                        <span className="social-dot">·</span>
                        <span className="social-time">{post.quoted_post.timestamp}</span>
                      </>
                    )}
                  </div>
                  <p className="social-quote-body">{post.quoted_post.body}</p>
                </div>
              )}

              <div className="social-action-bar" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className="social-action-btn"
                  title="Open comment thread"
                  onClick={() => {
                    if (!isDetail) handleOpenPost(post.id);
                  }}
                >
                  <span>💬</span>
                  <span>{formatCompactCount(replyCount)}</span>
                </button>

                <button
                  type="button"
                  className={`social-action-btn ${retweeted ? 'is-retweeted' : ''}`}
                  title="Repost / Retweet"
                  onClick={() => onToggleRetweet(post.id)}
                >
                  <span>🔁</span>
                  <span>{formatCompactCount(retweetsCount)}</span>
                </button>

                <button
                  type="button"
                  className={`social-action-btn ${liked ? 'is-liked' : ''}`}
                  title="Like post"
                  onClick={() => onToggleLike(post.id)}
                >
                  <span>{liked ? '♥' : '♡'}</span>
                  <span>{formatCompactCount(likesCount)}</span>
                </button>

                <button
                  type="button"
                  className={`social-action-btn ${bookmarked ? 'is-bookmarked' : ''}`}
                  title="Bookmark post"
                  onClick={() => onToggleBookmark(post.id)}
                >
                  <span>{bookmarked ? '★' : '☆'}</span>
                  <span>{bookmarked ? 'Saved' : 'Save'}</span>
                </button>

                {post.views && (
                  <span className="social-views-pill" title="Impressions">
                    👁 {post.views}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div ref={feedContainerRef} className="social-studio-shell">
      {/* Top Feed Header Card */}
      <div className="paper-card social-header-card">
        <div className="card-band">
          <div>
            <span className="micro-label">
              {feed.feed_meta.platform_name?.toUpperCase() || 'ARCHIVESTREAM'} ·{' '}
              {feed.feed_meta.topic.toUpperCase()}
            </span>
            <strong style={{ display: 'block', fontSize: '16px' }}>
              {feed.feed_meta.feed_title}
            </strong>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-paper btn-sm" onClick={onOpenMemeLibrary}>
              Browse 30 Memes
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onBackToSetup}>
              ← Setup &amp; Prompt
            </button>
            <button type="button" className="btn btn-danger-outline btn-sm" onClick={onClearFeed}>
              Clear Feed
            </button>
          </div>
        </div>

        <div className="card-body" style={{ paddingTop: '12px', paddingBottom: '14px' }}>
          <div className="social-submeta-row">
            {feed.feed_meta.subtitle && (
              <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                {feed.feed_meta.subtitle}
              </p>
            )}
            <span className="micro-label">
              {readPostIds.size}/{feed.posts.length} READ · {countAllFeedComments(feed)} REPLIES ·{' '}
              {countVisualSvgPosts(feed)} VISUALS / MEMES
            </span>
          </div>
        </div>
      </div>

      {/* Main Two-Column Twitter/X Layout */}
      <div className="social-layout-grid">
        <div className="social-main-column">
          {selectedPost ? (
            /* DEDICATED POST & THREADED COMMENT VIEW */
            <div className="social-thread-view">
              <div className="paper-card social-back-bar">
                <button
                  type="button"
                  className="btn btn-paper btn-sm"
                  onClick={handleBackToFeed}
                >
                  ← Back to Feed
                </button>
                <span className="micro-label">
                  POST THREAD · {getTotalRepliesForPost(selectedPost)} REPLIES
                </span>
              </div>

              {renderPostCard(selectedPost, true)}

              {/* Local Reply Composer */}
              <form className="paper-card social-reply-composer" onSubmit={handleSubmitReply}>
                <span className="micro-label">JOIN THE THREAD (SAVED LOCALLY)</span>
                <textarea
                  className="social-reply-input"
                  rows={2}
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  placeholder={`Reply to ${selectedPost.handle}...`}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={!replyDraft.trim()}
                  >
                    Post Reply
                  </button>
                </div>
              </form>

              {/* Comment Tree */}
              <div className="social-comments-stack">
                <span className="micro-label">
                  REPLIES ({getTotalRepliesForPost(selectedPost)})
                </span>
                {[
                  ...(userRepliesByPost[selectedPost.id] || []),
                  ...(selectedPost.comments || []),
                ].map((c) => (
                  <CommentNode
                    key={c.id}
                    comment={c}
                    depth={0}
                    likedIds={likedIds}
                    onToggleLike={onToggleLike}
                    onClickTag={handleTagClick}
                  />
                ))}
                {getTotalRepliesForPost(selectedPost) === 0 && (
                  <div className="paper-card" style={{ padding: '18px', fontSize: '13.5px', color: 'var(--ink-muted)' }}>
                    No replies on this post yet—write the first reply above!
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* HOME TIMELINE FEED VIEW */
            <>
              <div className="paper-card social-filter-bar">
                <div className="social-tabs-row">
                  <button
                    type="button"
                    className={`social-filter-tab ${filterTab === 'all' ? 'active' : ''}`}
                    onClick={() => setFilterTab('all')}
                  >
                    All ({feed.posts.length})
                  </button>
                  <button
                    type="button"
                    className={`social-filter-tab ${filterTab === 'unread' ? 'active' : ''}`}
                    onClick={() => setFilterTab('unread')}
                  >
                    Unread ({Math.max(0, feed.posts.length - readPostIds.size)})
                  </button>
                  <button
                    type="button"
                    className={`social-filter-tab ${filterTab === 'visuals' ? 'active' : ''}`}
                    onClick={() => setFilterTab('visuals')}
                  >
                    Visuals ({countVisualSvgPosts(feed)})
                  </button>
                  <button
                    type="button"
                    className={`social-filter-tab ${filterTab === 'bookmarked' ? 'active' : ''}`}
                    onClick={() => setFilterTab('bookmarked')}
                  >
                    Saved ({bookmarkedIds.size})
                  </button>
                </div>
                <input
                  type="search"
                  className="social-search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search posts, @handles, or #tags..."
                />
              </div>

              {(activeTag || activeAuthor) && (
                <div className="social-active-filters">
                  {activeTag && (
                    <button
                      type="button"
                      className="social-chip-clear"
                      onClick={() => setActiveTag(null)}
                    >
                      Tag: {activeTag} ×
                    </button>
                  )}
                  {activeAuthor && (
                    <button
                      type="button"
                      className="social-chip-clear"
                      onClick={() => setActiveAuthor(null)}
                    >
                      Author: {activeAuthor} ×
                    </button>
                  )}
                </div>
              )}

              <div className="social-posts-stream">
                {filteredPosts.map((post) => renderPostCard(post, false))}
                {filteredPosts.length === 0 && (
                  <div className="paper-card" style={{ padding: '24px', textAlign: 'center', color: 'var(--ink-muted)' }}>
                    No posts match the current filter.
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right Discovery & Theme Sidebar */}
        <aside className="social-right-rail">
          {trendingTags.length > 0 && (
            <div className="paper-card social-rail-card">
              <div className="card-band" style={{ padding: '11px 16px' }}>
                <span className="micro-label">TRENDING IN THIS FEED</span>
              </div>
              <div className="card-body" style={{ padding: '12px 14px' }}>
                <div className="social-trending-list">
                  {trendingTags.map(([tag, count]) => (
                    <button
                      key={tag}
                      type="button"
                      className={`social-trend-btn ${activeTag?.toLowerCase() === tag.toLowerCase() ? 'active' : ''}`}
                      onClick={() => handleTagClick(tag)}
                    >
                      <strong>{tag}</strong>
                      <span className="micro-label">{count} posts</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {featuredAuthors.length > 0 && (
            <div className="paper-card social-rail-card">
              <div className="card-band" style={{ padding: '11px 16px' }}>
                <span className="micro-label">VOICES IN THIS FEED</span>
              </div>
              <div className="card-body" style={{ padding: '12px 14px' }}>
                <div className="social-voices-list">
                  {featuredAuthors.map((a) => (
                    <button
                      key={a.handle}
                      type="button"
                      className={`social-voice-btn ${activeAuthor === a.handle ? 'active' : ''}`}
                      onClick={() => {
                        onSelectPost(null);
                        setActiveAuthor((prev) => (prev === a.handle ? null : a.handle));
                      }}
                    >
                      <span
                        className="social-avatar is-sm"
                        style={{ background: avatarColorFor(a.handle) }}
                      >
                        {getInitials(a.name)}
                      </span>
                      <span style={{ textAlign: 'left', minWidth: 0, flex: 1 }}>
                        <strong className="social-voice-name">
                          {a.name} {a.verified ? '✓' : ''}
                        </strong>
                        <span className="social-voice-handle">
                          {a.handle} · {a.count} {a.count === 1 ? 'post' : 'posts'}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="paper-card social-rail-card">
            <div className="card-body" style={{ padding: '12px 14px' }}>
              <details className="career-theme-drawer" style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}>
                <summary className="career-theme-summary">
                  <span className="micro-label">
                    THEME: {THEMES.find((t) => t.id === activeTheme)?.name.toUpperCase() || 'CLINICAL SAGE'}
                  </span>
                  <span className="micro-label">CHANGE ▾</span>
                </summary>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' }}>
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`theme-card ${activeTheme === t.id ? 'active' : ''}`}
                      style={{ padding: '8px 10px' }}
                      onClick={() => onSelectTheme(t.id)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                        <span className="theme-name">{t.name}</span>
                        <div className="theme-swatches">
                          {t.swatches.map((hex) => (
                            <span key={hex} className="theme-swatch" style={{ width: '12px', height: '12px', background: hex }} />
                          ))}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </details>
            </div>
          </div>
        </aside>
      </div>

      {/* SVG Visual Lightbox */}
      {lightboxSvg && (
        <div
          className="lightbox-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxSvg(null);
          }}
        >
          <button
            type="button"
            className="btn btn-paper btn-sm"
            style={{ position: 'fixed', top: '18px', right: '18px' }}
            onClick={() => setLightboxSvg(null)}
          >
            Close [Esc]
          </button>
          <div
            className="social-svg-lightbox-box"
            dangerouslySetInnerHTML={{ __html: lightboxSvg.svg }}
          />
          {lightboxSvg.caption && <div className="lightbox-caption">{lightboxSvg.caption}</div>}
        </div>
      )}
    </div>
  );
}
