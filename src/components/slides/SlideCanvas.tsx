'use client';

import React, { useMemo } from 'react';
import type {
  SlideDecorationId,
  SlideFontScale,
  SlideItem,
  SlideOrientation,
  SlideQuestionItem,
} from '@/types/slides';
import { getSlideDecoration } from '@/lib/slideDecorations';
import { SlideDecorationOverlay } from '@/components/slides/SlideDecorationOverlay';
import { SlideRichText } from '@/lib/slideRichText';
import { renderChartBlock } from '@/lib/chartRenderer';

export interface SlideCanvasProps {
  slide: SlideItem;
  slideNumber: number;
  totalSlides: number;
  deckTitle?: string;
  orientation: SlideOrientation;
  fontScale: SlideFontScale;
  globalDecoration: SlideDecorationId;
  imagesByKey: Record<string, string>;
  compactPreview?: boolean;
}

const FONT_SCALE_FACTOR: Record<SlideFontScale, number> = {
  compact: 0.9,
  normal: 1,
  large: 1.12,
  xl: 1.24,
};

function QuestionList({ questions }: { questions?: SlideQuestionItem[] }) {
  if (!questions || questions.length === 0) return null;
  return (
    <div className="sl-questions">
      {questions.map((q, idx) => (
        <div key={q.id || `q-${idx}`} className="sl-question-card">
          <div className="sl-question-head">
            <span className="sl-num-pill">{idx + 1}</span>
            <p className="sl-question-prompt">
              <SlideRichText text={q.prompt} />
            </p>
          </div>
          {q.options && q.options.length > 0 && (
            <ul className="sl-option-list">
              {q.options.map((opt, oi) => (
                <li key={oi} className="sl-option-item">
                  <span className="sl-option-bullet">{String.fromCharCode(65 + oi)}</span>
                  <span>
                    <SlideRichText text={opt} />
                  </span>
                </li>
              ))}
            </ul>
          )}
          {q.kind === 'true_false' && (!q.options || q.options.length === 0) && (
            <div className="sl-tf-row">
              <span className="sl-tf-pill">○ True</span>
              <span className="sl-tf-pill">○ False</span>
            </div>
          )}
          {(q.kind === 'open' || q.kind === 'rewrite' || q.kind === 'unscramble') && (
            <div className="sl-write-line" aria-hidden="true" />
          )}
          {q.helper && (
            <p className="sl-question-helper">
              <SlideRichText text={q.helper} />
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * Renders any of the 17 modular slide archetypes in both Landscape (16:9)
 * and Portrait (3:4 / Letter Portrait) modes with crisp vector decorations,
 * uploaded images or big-emoji fallbacks, inline highlights, KaTeX math, and SVG charts.
 */
export function SlideCanvas({
  slide,
  slideNumber,
  totalSlides,
  deckTitle,
  orientation,
  fontScale,
  globalDecoration,
  imagesByKey,
  compactPreview = false,
}: SlideCanvasProps) {
  const activeDecId = slide.decoration || globalDecoration;
  const preset = getSlideDecoration(activeDecId);

  const resolvedImage =
    (slide.image_id && imagesByKey[slide.image_id]) || imagesByKey[slide.id] || null;

  const chartHtml = useMemo(() => {
    if (slide.layout !== 'chart_insight' || !slide.chart) return '';
    return renderChartBlock(slide.chart);
  }, [slide.layout, slide.chart]);

  const sheetStyle: React.CSSProperties = {
    ['--sl-bg' as string]: preset.bg,
    ['--sl-surface' as string]: preset.surface,
    ['--sl-surface-soft' as string]: preset.surfaceSoft,
    ['--sl-ink' as string]: preset.ink,
    ['--sl-ink-muted' as string]: preset.inkMuted,
    ['--sl-accent' as string]: preset.accent,
    ['--sl-accent-soft' as string]: preset.accentSoft,
    ['--sl-accent-2' as string]: preset.accentSecondary,
    ['--sl-border' as string]: preset.border,
    ['--sl-hl-bg' as string]: preset.highlightBg,
    ['--sl-hl-ink' as string]: preset.highlightInk,
    ['--sl-scale' as string]: String(FONT_SCALE_FACTOR[fontScale]),
    backgroundColor: preset.bg,
    backgroundImage: preset.patternCss,
    backgroundSize: preset.ornamentKind === 'notebook-margin' ? '100% 28px' : '24px 24px',
  };

  const renderHeader = () => (
    <header className="sl-header">
      <div className="sl-header-main">
        {slide.kicker && <div className="sl-kicker">{slide.kicker}</div>}
        <h2 className="sl-title">
          <SlideRichText text={slide.title} />
        </h2>
        {slide.subtitle && (
          <p className="sl-subtitle">
            <SlideRichText text={slide.subtitle} />
          </p>
        )}
      </div>
      {slide.badge && <span className="sl-top-badge">{slide.badge}</span>}
    </header>
  );

  const renderVisualBox = (fallbackEmoji = '✨', extraClass = '') => {
    if (resolvedImage) {
      return (
        <figure className={`sl-media-frame ${extraClass}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={resolvedImage} alt={slide.image_caption || slide.title} className="sl-media-img" />
          {slide.image_caption && <figcaption className="sl-media-cap">{slide.image_caption}</figcaption>}
        </figure>
      );
    }
    return (
      <div className={`sl-emoji-stage ${extraClass}`}>
        <span className="sl-emoji-giant" role="img" aria-hidden="true">
          {slide.hero_emoji || fallbackEmoji}
        </span>
        {slide.image_caption && <span className="sl-media-cap">{slide.image_caption}</span>}
      </div>
    );
  };

  const renderBody = () => {
    switch (slide.layout) {
      /* 1. COVER PAGE */
      case 'cover':
        return (
          <div className="sl-cover">
            <div className="sl-cover-center">
              {slide.kicker && <div className="sl-kicker sl-kicker-center">{slide.kicker}</div>}
              <h1 className="sl-cover-title">
                <SlideRichText text={slide.title} />
              </h1>
              {slide.subtitle && (
                <p className="sl-cover-subtitle">
                  <SlideRichText text={slide.subtitle} />
                </p>
              )}
              {slide.badge && <div className="sl-cover-badge">{slide.badge}</div>}
              <div className="sl-cover-visual">{renderVisualBox('📘', 'sl-media-cover')}</div>
            </div>
            {(slide.footer_left || slide.footer_right) && (
              <div className="sl-cover-foot">
                <span>{slide.footer_left || ''}</span>
                <span>{slide.footer_right || ''}</span>
              </div>
            )}
          </div>
        );

      /* 2. DISCOVERY MAP / OVERVIEW */
      case 'overview_map':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-overview-grid">
              <div className="sl-stations-list">
                {(slide.stations || []).map((st, idx) => (
                  <div key={idx} className="sl-station-card">
                    <div className="sl-station-num">{st.number || String(idx + 1).padStart(2, '0')}</div>
                    <div className="sl-station-content">
                      <div className="sl-station-title">
                        {st.emoji && <span className="sl-inline-emoji">{st.emoji}</span>}
                        <SlideRichText text={st.title} />
                      </div>
                      <p className="sl-station-desc">
                        <SlideRichText text={st.description} />
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="sl-overview-side">
                {renderVisualBox('🗺️', 'sl-media-compact')}
                {slide.trivia_box && (
                  <div className="sl-trivia-box">
                    <div className="sl-box-label">{slide.trivia_box.title || 'QUICK CHECK'}</div>
                    <p className="sl-trivia-q">
                      <SlideRichText text={slide.trivia_box.question} />
                    </p>
                    {slide.trivia_box.options && (
                      <div className="sl-chip-row">
                        {slide.trivia_box.options.map((opt, oi) => (
                          <span key={oi} className="sl-chip">
                            {String.fromCharCode(65 + oi)}. {opt}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      /* 3. WARM-UP / CONVERSATION BREAK */
      case 'warmup':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-warmup-grid">
              {(slide.prompt_cards || []).map((card, idx) => (
                <div key={idx} className="sl-warmup-card">
                  <div className="sl-warmup-orb">
                    <span>{card.emoji || (idx === 0 ? '💭' : '☕')}</span>
                  </div>
                  {card.label && <div className="sl-box-label">{card.label}</div>}
                  <p className="sl-warmup-q">
                    <SlideRichText text={card.question} />
                  </p>
                  {card.hint && (
                    <p className="sl-warmup-hint">
                      <SlideRichText text={card.hint} />
                    </p>
                  )}
                </div>
              ))}
            </div>
            {slide.partner_instruction && (
              <div className="sl-partner-pill">
                <span>🗣️</span>
                <span>
                  <SlideRichText text={slide.partner_instruction} />
                </span>
              </div>
            )}
          </div>
        );

      /* 4. VOCABULARY / CONCEPTS GRID */
      case 'vocab_grid': {
        const count = slide.vocab_items?.length || 0;
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className={`sl-vocab-grid ${count <= 4 ? 'cols-2' : 'cols-3'}`}>
              {(slide.vocab_items || []).map((v, idx) => (
                <div key={idx} className="sl-vocab-card">
                  <div className="sl-vocab-top">
                    <span className="sl-num-pill">{idx + 1}</span>
                    <div className="sl-vocab-term-wrap">
                      <span className="sl-vocab-term">{v.term}</span>
                      {v.part_of_speech && <span className="sl-vocab-pos">({v.part_of_speech})</span>}
                    </div>
                    {v.emoji && <span className="sl-vocab-emoji">{v.emoji}</span>}
                  </div>
                  <p className="sl-vocab-def">
                    <SlideRichText text={v.definition} />
                  </p>
                  {v.example && (
                    <p className="sl-vocab-ex">
                      <SlideRichText text={v.example} />
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      /* 5. VOCABULARY MATCH */
      case 'vocab_match':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-match-grid">
              <div className="sl-match-col">
                {(slide.match_pairs || []).map((pair, idx) => (
                  <div key={`t-${idx}`} className="sl-match-term">
                    <span className="sl-num-pill">{idx + 1}</span>
                    {pair.emoji && <span className="sl-inline-emoji">{pair.emoji}</span>}
                    <span className="sl-match-term-text">{pair.term}</span>
                    <span className="sl-match-blank">[ ___ ]</span>
                  </div>
                ))}
              </div>
              <div className="sl-match-col">
                {(slide.match_pairs || []).map((pair, idx) => (
                  <div key={`d-${idx}`} className="sl-match-def">
                    <span className="sl-letter-pill">{pair.letter || String.fromCharCode(65 + idx)}</span>
                    <p className="sl-match-def-text">
                      <SlideRichText text={pair.definition} />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      /* 6. MEMORY / RETRIEVAL RECALL GRID */
      case 'vocab_memory':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            {slide.memory_prompt && (
              <div className="sl-callout-bar">
                <span>🧠</span>
                <span>
                  <SlideRichText text={slide.memory_prompt} />
                </span>
              </div>
            )}
            <div className="sl-memory-grid">
              {(slide.memory_cards || []).map((card, idx) => (
                <div key={idx} className="sl-memory-tile">
                  <div className="sl-memory-num">{card.number ?? idx + 1}</div>
                  <div className="sl-memory-emoji">{card.emoji || '🃏'}</div>
                  <div className="sl-memory-term">{card.term}</div>
                  {card.clue && (
                    <div className="sl-memory-clue">
                      <SlideRichText text={card.clue} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      /* 7. PROGRESSIVE READING PASSAGE (MULTI-PART, LARGE READABLE TYPE) */
      case 'reading_passage':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-reading-split">
              <article className="sl-passage-card">
                {slide.passage_label && <div className="sl-passage-badge">{slide.passage_label}</div>}
                <div className="sl-passage-prose">
                  {(slide.passage_paragraphs || []).map((para, idx) => (
                    <p key={idx}>
                      <SlideRichText text={para} />
                    </p>
                  ))}
                </div>
                {slide.reading_tip && (
                  <div className="sl-reading-tip">
                    <span>💡</span>
                    <span>
                      <SlideRichText text={slide.reading_tip} />
                    </span>
                  </div>
                )}
              </article>
              <aside className="sl-reading-aside">
                {renderVisualBox('📖', 'sl-media-tall')}
              </aside>
            </div>
          </div>
        );

      /* 8. READING + COMPREHENSION SPLIT */
      case 'reading_comprehension':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-comp-split">
              <article className="sl-passage-card sl-passage-compact">
                {slide.passage_label && <div className="sl-passage-badge">{slide.passage_label}</div>}
                <div className="sl-passage-prose">
                  {(slide.passage_paragraphs || []).map((para, idx) => (
                    <p key={idx}>
                      <SlideRichText text={para} />
                    </p>
                  ))}
                </div>
              </article>
              <div className="sl-comp-questions">
                <QuestionList questions={slide.questions} />
              </div>
            </div>
          </div>
        );

      /* 9. GRAMMAR / CONCEPT FOCUS + MINI CHALLENGE */
      case 'grammar_focus':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-grammar-layout">
              <div className="sl-rule-panel">
                {slide.rule_summary && (
                  <p className="sl-rule-summary">
                    <SlideRichText text={slide.rule_summary} />
                  </p>
                )}
                {slide.rule_formula && (
                  <div className="sl-rule-formula">
                    <SlideRichText text={slide.rule_formula} />
                  </div>
                )}
                {slide.rule_rows && slide.rule_rows.length > 0 && (
                  <div className="sl-rule-table">
                    {slide.rule_rows.map((row, idx) => (
                      <div key={idx} className="sl-rule-row">
                        <div className="sl-rule-cell-label">
                          <strong>{row.label}</strong>
                          {row.form && <span className="sl-rule-form">{row.form}</span>}
                        </div>
                        <div className="sl-rule-cell-usage">
                          <SlideRichText text={row.usage} />
                        </div>
                        <div className="sl-rule-cell-ex">
                          <SlideRichText text={row.example} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {slide.questions && slide.questions.length > 0 && (
                <div className="sl-grammar-practice">
                  <QuestionList questions={slide.questions} />
                </div>
              )}
            </div>
          </div>
        );

      /* 10. PRACTICE DRILL PACK (Spot Error / Categorize / Choose Form / Sequencing) */
      case 'grammar_drill':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-drill-wrap">
              {slide.word_bank && slide.word_bank.length > 0 && (
                <div className="sl-wordbank-box">
                  <div className="sl-box-label">WORD BANK</div>
                  <div className="sl-chip-row">
                    {slide.word_bank.map((w, idx) => (
                      <span key={idx} className="sl-chip sl-chip-accent">
                        {w}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {slide.drill_passage && (
                <div className="sl-passage-card">
                  <div className="sl-passage-prose">
                    {slide.drill_passage.split(/\n+/).map((line, idx) => (
                      <p key={idx}>
                        <SlideRichText text={line} />
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {slide.categories && slide.categories.length > 0 && (
                <div className="sl-cat-grid">
                  {slide.categories.map((cat, idx) => (
                    <div key={idx} className="sl-cat-box">
                      <div className="sl-cat-title">{cat.title}</div>
                      {cat.items && cat.items.length > 0 ? (
                        <ul className="sl-simple-list">
                          {cat.items.map((it, ii) => (
                            <li key={ii}>
                              <SlideRichText text={it} />
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="sl-write-lines">
                          <div className="sl-write-line" />
                          <div className="sl-write-line" />
                          <div className="sl-write-line" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {slide.sequence_steps && slide.sequence_steps.length > 0 && (
                <div className="sl-seq-list">
                  {slide.sequence_steps.map((step, idx) => (
                    <div key={idx} className="sl-seq-item">
                      <span className="sl-seq-box">[ &nbsp; ]</span>
                      <span className="sl-seq-text">
                        <SlideRichText text={step} />
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <QuestionList questions={slide.questions} />
            </div>
          </div>
        );

      /* 11. VISUAL OBSERVATION ("What Do You See?") */
      case 'visual_observe':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-observe-split">
              <div className="sl-observe-visual">{renderVisualBox('👀', 'sl-media-observe')}</div>
              <div className="sl-observe-side">
                {slide.word_bank && slide.word_bank.length > 0 && (
                  <div className="sl-wordbank-box">
                    <div className="sl-box-label">WORD BOX</div>
                    <div className="sl-chip-row">
                      {slide.word_bank.map((w, idx) => (
                        <span key={idx} className="sl-chip sl-chip-accent">
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="sl-observe-prompts">
                  {(slide.observation_prompts || []).map((p, idx) => (
                    <div key={idx} className="sl-question-card">
                      <div className="sl-question-head">
                        <span className="sl-num-pill">{idx + 1}</span>
                        <p className="sl-question-prompt">
                          <SlideRichText text={p} />
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      /* 12. DATA & CONCEPT CHART INSIGHT */
      case 'chart_insight':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-chart-split">
              <div className="sl-chart-stage">
                {chartHtml ? (
                  <div
                    className="sl-chart-embed"
                    dangerouslySetInnerHTML={{ __html: chartHtml }}
                  />
                ) : (
                  renderVisualBox('📊', 'sl-media-tall')
                )}
              </div>
              <div className="sl-chart-side">
                {slide.takeaways && slide.takeaways.length > 0 && (
                  <div className="sl-takeaways-box">
                    <div className="sl-box-label">KEY TAKEAWAYS</div>
                    <ul className="sl-simple-list">
                      {slide.takeaways.map((t, idx) => (
                        <li key={idx}>
                          <SlideRichText text={t} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <QuestionList questions={slide.questions} />
              </div>
            </div>
          </div>
        );

      /* 13. QUOTE / CULTURAL PROVERB REFLECTION */
      case 'quote_reflection':
        return (
          <div className="sl-body-std sl-quote-layout">
            {renderHeader()}
            <div className="sl-quote-hero">
              <div className="sl-quote-icon">{slide.hero_emoji || '❝'}</div>
              <blockquote className="sl-quote-text">
                “<SlideRichText text={slide.quote_text || slide.title} />”
              </blockquote>
              {slide.quote_translation && (
                <p className="sl-quote-trans">
                  <SlideRichText text={slide.quote_translation} />
                </p>
              )}
              {slide.quote_author && <div className="sl-quote-author">— {slide.quote_author}</div>}
            </div>
            {slide.reflection_prompts && slide.reflection_prompts.length > 0 && (
              <div className="sl-quote-prompts">
                {slide.reflection_prompts.map((p, idx) => (
                  <div key={idx} className="sl-question-card">
                    <div className="sl-question-head">
                      <span className="sl-num-pill">{idx + 1}</span>
                      <p className="sl-question-prompt">
                        <SlideRichText text={p} />
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      /* 14. STRUCTURED DEBATE */
      case 'debate':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-debate-grid">
              {slide.debate_for && (
                <div className="sl-debate-card sl-debate-for">
                  <div className="sl-debate-head">
                    <span>{slide.debate_for.emoji || '👍'}</span>
                    <h3>{slide.debate_for.title}</h3>
                  </div>
                  <ul className="sl-simple-list">
                    {slide.debate_for.points.map((pt, idx) => (
                      <li key={idx}>
                        <SlideRichText text={pt} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {slide.debate_against && (
                <div className="sl-debate-card sl-debate-against">
                  <div className="sl-debate-head">
                    <span>{slide.debate_against.emoji || '🤔'}</span>
                    <h3>{slide.debate_against.title}</h3>
                  </div>
                  <ul className="sl-simple-list">
                    {slide.debate_against.points.map((pt, idx) => (
                      <li key={idx}>
                        <SlideRichText text={pt} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {slide.sentence_starters && slide.sentence_starters.length > 0 && (
              <div className="sl-starters-bar">
                <span className="sl-box-label" style={{ marginBottom: 0 }}>
                  STARTERS:
                </span>
                <div className="sl-chip-row">
                  {slide.sentence_starters.map((st, idx) => (
                    <span key={idx} className="sl-chip">
                      {st}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      /* 15. SELF-STUDY ANSWER KEY */
      case 'answer_key':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            {slide.answer_for_slide && (
              <div className="sl-callout-bar sl-callout-answer">
                <span>✅</span>
                <span>{slide.answer_for_slide}</span>
              </div>
            )}
            <div className="sl-answer-list">
              {(slide.answers || []).map((ans, idx) => (
                <div key={idx} className="sl-answer-row">
                  <span className="sl-answer-num">{ans.number || String(idx + 1)}</span>
                  <div className="sl-answer-body">
                    <div className="sl-answer-main">
                      {ans.prompt_ref && <span className="sl-answer-ref">{ans.prompt_ref}: </span>}
                      <strong className="sl-answer-val">
                        <SlideRichText text={ans.answer} />
                      </strong>
                    </div>
                    {ans.explanation && (
                      <p className="sl-answer-exp">
                        <SlideRichText text={ans.explanation} />
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      /* 16. LESSON RECAP & SELF-ASSESSMENT */
      case 'recap':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-recap-grid">
              {(slide.recap_pillars || []).map((pillar, idx) => (
                <div key={idx} className="sl-recap-card">
                  <div className="sl-recap-head">
                    <span>{pillar.emoji || '📌'}</span>
                    <h3>{pillar.title}</h3>
                  </div>
                  <ul className="sl-simple-list">
                    {pillar.items.map((item, ii) => (
                      <li key={ii}>
                        <SlideRichText text={item} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="sl-recap-bottom">
              <div className="sl-confidence-box">
                <span className="sl-box-label" style={{ marginBottom: 0 }}>
                  {slide.confidence_label || 'SELF-ASSESSMENT'}
                </span>
                <span className="sl-stars" aria-label="1 to 5 stars">
                  ☆ ☆ ☆ ☆ ☆
                </span>
              </div>
              {slide.homework_prompt && (
                <div className="sl-homework-box">
                  <span className="sl-box-label" style={{ marginBottom: '2px' }}>
                    NEXT STEP
                  </span>
                  <p>
                    <SlideRichText text={slide.homework_prompt} />
                  </p>
                </div>
              )}
            </div>
          </div>
        );

      /* 17. BACK COVER */
      case 'back_cover':
      default:
        return (
          <div className="sl-cover sl-back-cover">
            <div className="sl-cover-center">
              {slide.kicker && <div className="sl-kicker sl-kicker-center">{slide.kicker}</div>}
              <div className="sl-cover-visual">{renderVisualBox('🎉', 'sl-media-cover')}</div>
              <h1 className="sl-cover-title">
                <SlideRichText text={slide.title} />
              </h1>
              {slide.subtitle && (
                <p className="sl-cover-subtitle">
                  <SlideRichText text={slide.subtitle} />
                </p>
              )}
              {slide.footer_note && <div className="sl-cover-badge">{slide.footer_note}</div>}
            </div>
          </div>
        );
    }
  };

  return (
    <section
      className={`slide-sheet orient-${orientation} ${preset.isDark ? 'sl-dark' : ''} ${
        compactPreview ? 'sl-compact-preview' : ''
      }`}
      style={sheetStyle}
      data-slide-id={slide.id}
      data-layout={slide.layout}
    >
      <SlideDecorationOverlay preset={preset} />
      <div className="slide-inner">
        {renderBody()}
        <footer className="sl-page-foot">
          <span className="sl-foot-deck">{slide.footer_note && slide.layout !== 'back_cover' ? slide.footer_note : deckTitle || ''}</span>
          <span className="sl-foot-num">
            {slideNumber} / {totalSlides}
          </span>
        </footer>
      </div>
    </section>
  );
}
