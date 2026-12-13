'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { ThemeId } from '@/types/case';
import type { SocialComment, SocialFeedDictionary } from '@/types/socialMedia';
import { BrandWordmark } from '@/components/BrandWordmark';
import { SocialFeedView } from '@/components/SocialFeedView';
import { SocialMemeLibraryModal } from '@/components/SocialMemeLibraryModal';
import { SOCIAL_MEDIA_GENERATOR_PROMPT } from '@/lib/socialMediaPrompt';
import { loadGlobalTheme, saveGlobalTheme } from '@/lib/globalTheme';
import { consumeLibraryQueryParam } from '@/lib/libraryLoader';
import { useDoubleBackExitGuard } from '@/lib/backGuard';
import {
  countAllFeedComments,
  countVisualSvgPosts,
  normalizeSocialFeed,
  sanitizeAndParseSocialJson,
  validateSocialFeed,
} from '@/lib/socialMediaParser';
import {
  clearSocialState,
  loadSavedSocialState,
  saveSocialState,
  type SocialViewMode,
} from '@/lib/socialMediaStorage';
import { isValidThemeId, THEMES } from '@/lib/themeManager';
import { copyText, downloadText } from '@/lib/formatters';

function applyDocumentTheme(themeId: ThemeId) {
  if (typeof document === 'undefined') return;
  if (themeId === 'clinical-sage') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', themeId);
  }
}

export default function SocialMediaPage() {
  const [rawJson, setRawJson] = useState('');
  const [feed, setFeed] = useState<SocialFeedDictionary | null>(null);
  const [theme, setTheme] = useState<ThemeId>('clinical-sage');
  const [viewMode, setViewMode] = useState<SocialViewMode>('setup');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [retweetedIds, setRetweetedIds] = useState<Set<string>>(new Set());
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [readPostIds, setReadPostIds] = useState<Set<string>>(new Set());
  const [userRepliesByPost, setUserRepliesByPost] = useState<Record<string, SocialComment[]>>({});
  const [dragOver, setDragOver] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [memeLibraryOpen, setMemeLibraryOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error';
    title: string;
    details?: string[];
  } | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((msg: string, durationMs = 2600) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), durationMs);
  }, []);

  useDoubleBackExitGuard(viewMode === 'feed' && Boolean(feed), showToast);

  useEffect(() => {
    const saved = loadSavedSocialState();
    const initialTheme = loadGlobalTheme(saved.theme);
    applyDocumentTheme(initialTheme);

    const timer = window.setTimeout(() => {
      setTheme(initialTheme);
      const hasLibParam =
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).has('library');

      if (hasLibParam) {
        void consumeLibraryQueryParam('social-media')
          .then((loaded) => {
            if (!loaded) return;
            const { parsed } = sanitizeAndParseSocialJson(loaded.rawJson);
            const errors = validateSocialFeed(parsed);
            if (errors.length > 0) {
              setFeedback({
                kind: 'error',
                title: 'Library Social Media feed validation failed:',
                details: errors,
              });
              return;
            }
            const normalized = normalizeSocialFeed(parsed);
            setFeed(normalized);
            setRawJson(loaded.rawJson);
            setSelectedPostId(null);
            setLikedIds(new Set());
            setRetweetedIds(new Set());
            setBookmarkedIds(new Set());
            setReadPostIds(new Set());
            setUserRepliesByPost({});
            setViewMode('setup');
            const commentsCount = countAllFeedComments(normalized);
            const svgCount = countVisualSvgPosts(normalized);
            setFeedback({
              kind: 'success',
              title: `Loaded "${normalized.feed_meta.feed_title}" from Library — ${normalized.posts.length} posts, ${commentsCount} replies, ${svgCount} visuals validated and ready.`,
            });
            showToast(`Loaded "${loaded.item.title}" from Library`);
          })
          .catch(() => {
            showToast('Could not load Social Media demo from Library.');
          })
          .finally(() => {
            setHydrated(true);
          });
        return;
      }

      if (saved.feed) {
        const normalized = normalizeSocialFeed(saved.feed);
        setFeed(normalized);
        setRawJson(saved.rawJson || JSON.stringify(normalized, null, 2));
        setViewMode(saved.viewMode);
        setSelectedPostId(saved.selectedPostId);
        setLikedIds(new Set(saved.likedIds));
        setRetweetedIds(new Set(saved.retweetedIds));
        setBookmarkedIds(new Set(saved.bookmarkedIds));
        setReadPostIds(new Set(saved.readPostIds));
        setUserRepliesByPost(saved.userRepliesByPost);
      } else if (saved.rawJson) {
        setRawJson(saved.rawJson);
      }
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [showToast]);

  useEffect(() => {
    if (!hydrated) return;
    saveSocialState({
      feed,
      rawJson,
      theme,
      viewMode,
      selectedPostId,
      likedIds: Array.from(likedIds),
      retweetedIds: Array.from(retweetedIds),
      bookmarkedIds: Array.from(bookmarkedIds),
      readPostIds: Array.from(readPostIds),
      userRepliesByPost,
    });
  }, [
    hydrated,
    feed,
    rawJson,
    theme,
    viewMode,
    selectedPostId,
    likedIds,
    retweetedIds,
    bookmarkedIds,
    readPostIds,
    userRepliesByPost,
  ]);

  useEffect(() => {
    if (!previewOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewOpen]);

  const handleSelectTheme = (nextTheme: ThemeId) => {
    setTheme(nextTheme);
    applyDocumentTheme(nextTheme);
    saveGlobalTheme(nextTheme);
  };

  const parseAndStageJson = (text: string) => {
    if (!text.trim()) {
      setFeedback({ kind: 'error', title: 'Paste or upload a Social Media Feed JSON first.' });
      return;
    }

    try {
      const { parsed, repaired, notes } = sanitizeAndParseSocialJson(text);
      const errors = validateSocialFeed(parsed);
      if (errors.length > 0) {
        setFeed(null);
        setViewMode('setup');
        setFeedback({
          kind: 'error',
          title: 'The JSON parsed, but required Social Media Feed fields are missing:',
          details: errors,
        });
        return;
      }

      const normalized = normalizeSocialFeed(parsed);
      setFeed(normalized);
      setRawJson(text);
      setSelectedPostId(null);
      setLikedIds(new Set());
      setRetweetedIds(new Set());
      setBookmarkedIds(new Set());
      setReadPostIds(new Set());
      setUserRepliesByPost({});
      setViewMode('setup');

      const totalComments = countAllFeedComments(normalized);
      const svgCount = countVisualSvgPosts(normalized);
      setFeedback({
        kind: 'success',
        title: `Validated "${normalized.feed_meta.feed_title}" — ${normalized.posts.length} posts, ${totalComments} replies, ${svgCount} SVG visuals ready.`,
        details:
          repaired && notes.length > 0
            ? [`Auto-sanitized AI output: ${notes.join('; ')}.`]
            : undefined,
      });
      showToast('Social Media feed validated. Ready to launch.');
    } catch (err) {
      setFeed(null);
      setViewMode('setup');
      setFeedback({
        kind: 'error',
        title: `Could not parse JSON: ${err instanceof Error ? err.message : 'Invalid JSON syntax.'}`,
        details: [
          'Make sure you copied the full JSON object from your AI response (starting with { and ending with }).',
        ],
      });
    }
  };

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      setRawJson(text);
      parseAndStageJson(text);
    };
    reader.readAsText(file);
  };

  const handleClear = () => {
    setRawJson('');
    setFeed(null);
    setViewMode('setup');
    setSelectedPostId(null);
    setLikedIds(new Set());
    setRetweetedIds(new Set());
    setBookmarkedIds(new Set());
    setReadPostIds(new Set());
    setUserRepliesByPost({});
    setFeedback(null);
    clearSocialState(theme);
    if (fileInputRef.current) fileInputRef.current.value = '';
    showToast('Social Media feed cleared.');
  };

  const toggleSetId = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, id: string) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectPost = (postId: string | null) => {
    setSelectedPostId(postId);
    if (postId) {
      setReadPostIds((prev) => {
        if (prev.has(postId)) return prev;
        const next = new Set(prev);
        next.add(postId);
        return next;
      });
    }
  };

  const handleAddReply = (postId: string, text: string) => {
    const newComment: SocialComment = {
      id: `user_reply_${Date.now().toString(36)}`,
      author_name: 'You',
      handle: '@learner',
      role: 'Reader',
      verified: false,
      timestamp: 'Just now',
      body: text,
      likes: 1,
      replies: [],
    };
    setUserRepliesByPost((prev) => ({
      ...prev,
      [postId]: [newComment, ...(prev[postId] || [])],
    }));
    showToast('Reply posted locally.');
  };

  const totalComments = feed ? countAllFeedComments(feed) : 0;
  const visualCount = feed ? countVisualSvgPosts(feed) : 0;

  return (
    <div className="social-page-root">
      {toastMessage && (
        <div className={`toast ${toastMessage.startsWith('⚠') ? 'toast-warn' : ''}`}>
          {toastMessage}
        </div>
      )}

      <main className="home-shell social-shell">
        <header className="home-topbar">
          <Link href="/" className="wordmark-link" title="Return to Case Archive Hub">
            <BrandWordmark title="CASE ARCHIVE" subtitle="SOCIAL MEDIA SIMULATOR" />
          </Link>

          <div className="career-topbar-actions">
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

        {viewMode === 'setup' && (
          <>
            <section className="home-hero">
              <span className="serif-italic home-kicker">💬 Interactive social timeline &amp; threaded discourse</span>
              <h1 className="serif-title home-headline">
                Browse the topic
                <em>like a live feed.</em>
              </h1>
              <p className="home-lead">
                Generate a full-fledged simulated social media feed on any topic—complete with handles, likes, retweets, inline AI-generated SVG graphics, quote posts, trending hashtags, and clickable multi-level comment threads you can open, reply to, and bookmark.
              </p>
              <div className="home-links">
                <span>Few to Very Long post volumes</span>
                <span>·</span>
                <span>Clickable nested comment threads</span>
                <span>·</span>
                <span>30 built-in preset memes (with optional top/bottom text)</span>
                <span>·</span>
                <span>Custom speech &amp; emoji intensity</span>
              </div>
            </section>

            <section className="archive-grid">
              {/* Step 0: Social Media Feed Generator Prompt */}
              <article className="paper-card">
                <div className="card-band">
                  <div>
                    <span className="micro-label">ENGINEERED SOCIAL FEED PROMPT</span>
                    <strong style={{ display: 'block', fontSize: '15px' }}>
                      Step 0 — Copy or download the Social Media Generator Prompt
                    </strong>
                  </div>
                  <span className="micro-label">INTERVIEW-DRIVEN · STATELESS</span>
                </div>
                <div className="card-body">
                  <div className="prompt-box">
                    <div>
                      <span className="micro-label">PROMPT · SOCIAL TIMELINE ARCHITECT</span>
                      <h3>Social Media Feed &amp; Thread Generator Prompt</h3>
                      <p>
                        Instructs any AI to interview you first with lettered options and smart defaults—topic, feed size (Few, Normal, A Lot, or Very Long), speech style, emoji intensity, and visual density using <strong>30 zero-token built-in preset memes</strong> (with optional top/bottom phrases or clean image-only reactions) plus optional custom SVGs.
                      </p>
                    </div>
                    <div className="prompt-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() =>
                          void copyText(
                            SOCIAL_MEDIA_GENERATOR_PROMPT,
                            'Social Media Generator Prompt',
                            showToast
                          )
                        }
                      >
                        Copy prompt
                      </button>
                      <button
                        type="button"
                        className="btn btn-paper btn-sm"
                        onClick={() =>
                          downloadText(
                            'case-archive-social-media-prompt.txt',
                            SOCIAL_MEDIA_GENERATOR_PROMPT,
                            showToast
                          )
                        }
                      >
                        Download .txt
                      </button>
                      <button
                        type="button"
                        className="btn btn-paper btn-sm"
                        onClick={() => setMemeLibraryOpen(true)}
                      >
                        Browse 30 Preset Memes
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setPreviewOpen(true)}
                      >
                        Preview
                      </button>
                    </div>
                  </div>
                </div>
              </article>

              {/* Step 1: JSON Input */}
              <article className="paper-card">
                <div className="card-band">
                  <div>
                    <span className="micro-label">TIMELINE INPUT · JSON DICTIONARY</span>
                    <strong style={{ display: 'block', fontSize: '15px' }}>
                      Step 1 — Paste or upload your Social Media JSON
                    </strong>
                  </div>
                  <span className="micro-label">
                    {feed ? 'VALIDATED · READY TO LAUNCH' : 'AWAITING INPUT'}
                  </span>
                </div>
                <div className="card-body">
                  <textarea
                    className={`json-textarea ${dragOver ? 'dragover' : ''}`}
                    spellCheck={false}
                    value={rawJson}
                    onChange={(e) => setRawJson(e.target.value)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOver(false);
                      handleFileChange(e.dataTransfer.files?.[0]);
                    }}
                    placeholder={
                      'Paste the Social Media Feed JSON generated by your AI here, or drag & drop a .json file onto this box...\n\n{\n  "feed_meta": { "platform_name": "ArchiveStream", "feed_title": "...", "topic": "..." },\n  "posts": [\n    {\n      "author_name": "...", "handle": "@...", "body": "...",\n      "svg_graphic": "<svg ...>...</svg>",\n      "likes": 412, "retweets": 89,\n      "comments": [ ...nested replies... ]\n    }\n  ]\n}'
                    }
                  />
                  <div className="setup-toolbar">
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => parseAndStageJson(rawJson)}
                      >
                        Load &amp; Validate Feed
                      </button>
                      <label className="btn btn-paper" style={{ cursor: 'pointer' }}>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".json,application/json,.txt"
                          className="sr-only"
                          onChange={(e) => {
                            handleFileChange(e.target.files?.[0]);
                            e.target.value = '';
                          }}
                        />
                        Load .json file
                      </label>
                      <button type="button" className="btn btn-secondary" onClick={handleClear}>
                        Clear
                      </button>
                    </div>
                    <span className="micro-label">AUTO-SANITIZES JSON &amp; SVGS · SAVED LOCALLY</span>
                  </div>

                  {feedback && (
                    <div
                      className={`status-banner ${feedback.kind === 'error' ? 'error' : 'success'}`}
                    >
                      <strong>{feedback.title}</strong>
                      {feedback.details && feedback.details.length > 0 && (
                        <ul>
                          {feedback.details.map((d, idx) => (
                            <li key={idx}>{d}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {feed && (
                    <div className="summary-metrics">
                      <div className="summary-metric">
                        <span className="micro-label">FEED</span>
                        <strong>{feed.feed_meta.feed_title}</strong>
                      </div>
                      <div className="summary-metric">
                        <span className="micro-label">POSTS</span>
                        <strong>{feed.posts.length}</strong>
                      </div>
                      <div className="summary-metric">
                        <span className="micro-label">THREAD REPLIES</span>
                        <strong>{totalComments}</strong>
                      </div>
                      <div className="summary-metric">
                        <span className="micro-label">SVG VISUALS</span>
                        <strong>{visualCount}</strong>
                      </div>
                    </div>
                  )}
                </div>
              </article>

              {/* Step 2: Collapsed Theme Picker + Clear & Launch Buttons */}
              {feed && (
                <article className="paper-card">
                  <div className="card-band">
                    <div>
                      <span className="micro-label">STEP 2 · LAUNCH SOCIAL FEED</span>
                      <strong style={{ display: 'block', fontSize: '15px' }}>
                        Ready to enter your Social Media feed
                      </strong>
                    </div>
                    <span className="micro-label">
                      {feed.posts.length} POSTS · {totalComments} REPLIES
                    </span>
                  </div>
                  <div className="card-body">
                    <details
                      className="career-theme-drawer"
                      style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}
                    >
                      <summary className="career-theme-summary">
                        <span className="micro-label">
                          VISUAL THEME:{' '}
                          {THEMES.find((t) => t.id === theme)?.name.toUpperCase() || 'CLINICAL SAGE'}
                        </span>
                        <span className="micro-label">CHOOSE THEME ▾</span>
                      </summary>
                      <div className="theme-grid" style={{ marginTop: '12px' }}>
                        {THEMES.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            className={`theme-card ${theme === t.id ? 'active' : ''}`}
                            onClick={() => handleSelectTheme(t.id)}
                          >
                            <div className="theme-swatches">
                              {t.swatches.map((hex) => (
                                <span key={hex} className="theme-swatch" style={{ background: hex }} />
                              ))}
                            </div>
                            <div className="theme-name">{t.name}</div>
                            <div className="theme-desc">{t.desc}</div>
                          </button>
                        ))}
                      </div>
                    </details>

                    <div
                      className="setup-toolbar"
                      style={{
                        marginTop: '16px',
                        paddingTop: '16px',
                        borderTop: '1px solid var(--border-hairline)',
                      }}
                    >
                      <div className="micro-label">VALIDATED &amp; READY TO BROWSE</div>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-secondary" onClick={handleClear}>
                          Clear
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => {
                            setViewMode('feed');
                            if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          Enter Social Feed →
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )}
            </section>
          </>
        )}

        {viewMode === 'feed' && feed && (
          <SocialFeedView
            feed={feed}
            activeTheme={theme}
            selectedPostId={selectedPostId}
            likedIds={likedIds}
            retweetedIds={retweetedIds}
            bookmarkedIds={bookmarkedIds}
            readPostIds={readPostIds}
            userRepliesByPost={userRepliesByPost}
            onSelectPost={handleSelectPost}
            onToggleLike={(id) => toggleSetId(setLikedIds, id)}
            onToggleRetweet={(postId) => toggleSetId(setRetweetedIds, postId)}
            onToggleBookmark={(postId) => toggleSetId(setBookmarkedIds, postId)}
            onToggleRead={(postId) => toggleSetId(setReadPostIds, postId)}
            onAddReply={handleAddReply}
            onSelectTheme={handleSelectTheme}
            onOpenMemeLibrary={() => setMemeLibraryOpen(true)}
            onBackToSetup={() => setViewMode('setup')}
            onClearFeed={handleClear}
          />
        )}

        <footer className="home-footer">
          <span className="micro-label">CASE ARCHIVE · SOCIAL MEDIA SIMULATOR</span>
          <span className="micro-label">BROWSE · QUESTION · DEBATE</span>
        </footer>
      </main>

      <SocialMemeLibraryModal
        open={memeLibraryOpen}
        onClose={() => setMemeLibraryOpen(false)}
        onCopyMemeId={(id) => void copyText(id, `Meme ID "${id}"`, showToast)}
      />

      {/* Prompt Preview Modal */}
      {previewOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="social-prompt-preview-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewOpen(false);
          }}
        >
          <div className="modal-dialog">
            <div className="modal-header">
              <div>
                <span className="micro-label">PROMPT PREVIEW · SOCIAL TIMELINE ARCHITECT</span>
                <h2 className="serif-title modal-title" id="social-prompt-preview-title">
                  Social Media Generator Prompt
                </h2>
              </div>
              <button
                type="button"
                className="modal-close"
                aria-label="Close prompt preview"
                onClick={() => setPreviewOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <pre
                style={{
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  lineHeight: 1.55,
                  background: 'var(--surface-card-inner)',
                  padding: '16px',
                  border: '1px solid var(--border-hairline)',
                  margin: 0,
                }}
              >
                {SOCIAL_MEDIA_GENERATOR_PROMPT}
              </pre>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() =>
                  void copyText(
                    SOCIAL_MEDIA_GENERATOR_PROMPT,
                    'Social Media Generator Prompt',
                    showToast
                  )
                }
              >
                Copy full prompt
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setPreviewOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
