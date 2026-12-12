'use client';

import React, { useMemo } from 'react';
import type {
  SlideDecorationId,
  SlideFontScale,
  SlideItem,
  SlideOrientation,
  SlideQuestionItem,
  SlideSpotCorrection,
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

interface ParsedBracketChoice {
  index: number;
  options: string[];
  correctOption?: string;
}

/**
 * Extracts all `[optA / optB]` groups from a choose_form drill passage.
 * Supports either `*` marker inside brackets (e.g. `[*suis allé / allais]`)
 * or an external `correctChoices[]` array aligned by bracket index.
 */
function parseBracketChoices(
  passage: string,
  correctChoices?: string[]
): ParsedBracketChoice[] {
  const results: ParsedBracketChoice[] = [];
  const regex = /\[([^\]]+?\/[^\]]+?)\]/g;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(passage)) !== null) {
    const rawParts = match[1].split('/').map((s) => s.trim()).filter(Boolean);
    let starred: string | undefined;
    const cleaned = rawParts.map((part) => {
      if (part.startsWith('*')) {
        const clean = part.slice(1).trim();
        starred = clean;
        return clean;
      }
      return part;
    });
    const external = correctChoices?.[idx]?.trim();
    results.push({
      index: idx,
      options: cleaned,
      correctOption: starred || external,
    });
    idx += 1;
  }

  return results;
}

/**
 * Renders a drill passage with interactive workbook pills for `[optA / optB]`
 * and inline error corrections for `spot_error` drills.
 * - Unsolved slide: neutral crisp workbook pills (never leaking `*` markers).
 * - Exact-replica answer slide (`reveal=true`): highlights winning choice in
 *   vivid emerald green with ✅ checkmark and softly crosses out wrong option.
 */
function renderDrillPassage(
  passage: string,
  reveal: boolean,
  correctChoices?: string[],
  corrections?: SlideSpotCorrection[]
): React.ReactNode {
  const lines = passage.split(/\n+/).filter(Boolean);
  let bracketCounter = 0;

  return lines.map((line, lineIdx) => {
    // 1. Handle [option A / option B] brackets
    const hasBrackets = /\[[^\]]+?\/[^\]]+?\]/.test(line);
    if (hasBrackets) {
      const parts: React.ReactNode[] = [];
      const regex = /\[([^\]]+?\/[^\]]+?)\]/g;
      let lastIdx = 0;
      let match: RegExpExecArray | null;

      while ((match = regex.exec(line)) !== null) {
        if (match.index > lastIdx) {
          parts.push(
            <SlideRichText key={`t-${lineIdx}-${lastIdx}`} text={line.slice(lastIdx, match.index)} />
          );
        }

        const currentBracketIdx = bracketCounter++;
        const rawParts = match[1].split('/').map((s) => s.trim()).filter(Boolean);
        let starred: string | undefined;
        const cleaned = rawParts.map((part) => {
          if (part.startsWith('*')) {
            const clean = part.slice(1).trim();
            starred = clean;
            return clean;
          }
          return part;
        });
        const targetAnswer = (starred || correctChoices?.[currentBracketIdx] || '').trim().toLowerCase();

        parts.push(
          <span
            key={`b-${lineIdx}-${currentBracketIdx}`}
            className={`sl-choice-group ${reveal ? 'sl-choice-solved' : ''}`}
          >
            <span className="sl-choice-num">{currentBracketIdx + 1}</span>
            {cleaned.map((opt, oi) => {
              const isWinner =
                reveal && targetAnswer.length > 0 && opt.trim().toLowerCase() === targetAnswer;
              const isLoser = reveal && targetAnswer.length > 0 && !isWinner;
              return (
                <React.Fragment key={oi}>
                  {oi > 0 && !reveal && <span className="sl-choice-sep">/</span>}
                  <span
                    className={`sl-choice-opt ${isWinner ? 'sl-choice-correct' : ''} ${
                      isLoser ? 'sl-choice-wrong' : ''
                    }`}
                  >
                    {isWinner ? `✅ ${opt}` : opt}
                  </span>
                </React.Fragment>
              );
            })}
          </span>
        );

        lastIdx = match.index + match[0].length;
      }

      if (lastIdx < line.length) {
        parts.push(<SlideRichText key={`t-${lineIdx}-end`} text={line.slice(lastIdx)} />);
      }

      return <p key={lineIdx}>{parts}</p>;
    }

    // 2. Handle spot_error inline corrections
    if (corrections && corrections.length > 0) {
      let nodes: React.ReactNode[] = [line];
      corrections.forEach((corr, ci) => {
        if (!corr.wrong) return;
        const nextNodes: React.ReactNode[] = [];
        nodes.forEach((node, ni) => {
          if (typeof node !== 'string') {
            nextNodes.push(node);
            return;
          }
          const pos = node.indexOf(corr.wrong);
          if (pos === -1) {
            nextNodes.push(node);
            return;
          }
          if (pos > 0) nextNodes.push(node.slice(0, pos));
          if (reveal) {
            nextNodes.push(
              <span key={`err-${ci}-${ni}`} className="sl-error-fixed-wrap">
                <span className="sl-error-strike">{corr.wrong}</span>
                <span className="sl-error-right">✅ {corr.right}</span>
              </span>
            );
          } else {
            nextNodes.push(
              <span key={`err-${ci}-${ni}`} className="sl-error-candidate">
                {corr.wrong}
              </span>
            );
          }
          if (pos + corr.wrong.length < node.length) {
            nextNodes.push(node.slice(pos + corr.wrong.length));
          }
        });
        nodes = nextNodes;
      });

      return (
        <p key={lineIdx}>
          {nodes.map((n, ni) =>
            typeof n === 'string' ? <SlideRichText key={`s-${ni}`} text={n} /> : n
          )}
        </p>
      );
    }

    return (
      <p key={lineIdx}>
        <SlideRichText text={line} />
      </p>
    );
  });
}

/**
 * Renders fill-in-the-blank prompts: shows clean blank slots on the activity
 * slide and fills them inline with vivid emerald green ✅ pills on the replica answer slide!
 */
function renderFillBlankPrompt(prompt: string, answer: string | undefined, reveal: boolean) {
  const blankRegex = /_{3,}/g;
  if (!blankRegex.test(prompt)) {
    return (
      <>
        <SlideRichText text={prompt} />
        {reveal && answer && (
          <span className="sl-blank-solved" style={{ marginLeft: '6px' }}>
            ✅ {answer}
          </span>
        )}
      </>
    );
  }

  const answerParts = answer
    ? answer
        .split(/\s*(?:…|\.\.\.|;|\/|\|)\s*/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const segments = prompt.split(/_{3,}/);
  return segments.map((seg, i) => (
    <React.Fragment key={i}>
      <SlideRichText text={seg} />
      {i < segments.length - 1 &&
        (reveal && (answerParts[i] || answer) ? (
          <span className="sl-blank-solved">✅ {answerParts[i] || answer}</span>
        ) : (
          <span className="sl-blank-slot" aria-label="blank">
            ________
          </span>
        ))}
    </React.Fragment>
  ));
}

function QuestionList({
  questions,
  reveal = false,
}: {
  questions?: SlideQuestionItem[];
  reveal?: boolean;
}) {
  if (!questions || questions.length === 0) return null;

  return (
    <div className="sl-questions">
      {questions.map((q, idx) => {
        const isFillBlank = q.kind === 'fill_blank' || /_{3,}/.test(q.prompt);
        const tfTrueLabel = q.tf_labels?.[0] || 'True';
        const tfFalseLabel = q.tf_labels?.[1] || 'False';

        // Determine resolved True/False boolean answer
        let resolvedBool: boolean | undefined = q.correct_bool;
        if (resolvedBool === undefined && typeof q.correct_answer === 'string') {
          const norm = q.correct_answer.trim().toLowerCase();
          if (['true', 'vrai', 'verdadero', 'wahr', 'vero', 'verdadeiro', 't'].includes(norm)) {
            resolvedBool = true;
          } else if (['false', 'faux', 'falso', 'falsch', 'f'].includes(norm)) {
            resolvedBool = false;
          }
        }

        return (
          <div
            key={q.id || `q-${idx}`}
            className={`sl-question-card ${reveal ? 'sl-question-solved' : ''}`}
          >
            <div className="sl-question-head">
              <span className="sl-num-pill">{idx + 1}</span>
              <p className="sl-question-prompt">
                {isFillBlank ? (
                  renderFillBlankPrompt(q.prompt, q.correct_answer, reveal)
                ) : (
                  <SlideRichText text={q.prompt} />
                )}
              </p>
            </div>

            {/* Multiple Choice Options — On Answer Replica, drop wrong distractors to make room for green ✅ + explanation with ZERO overflow! */}
            {q.options && q.options.length > 0 && (() => {
              const matchedIdx = q.options.findIndex(
                (opt, oi) =>
                  q.correct_option_index === oi ||
                  (typeof q.correct_answer === 'string' &&
                    opt.trim().toLowerCase() === q.correct_answer.trim().toLowerCase())
              );
              const showCompactSolved = reveal && matchedIdx !== -1;

              if (showCompactSolved) {
                return (
                  <div className="sl-mcq-solved-slot">
                    <div className="sl-option-item sl-option-correct">
                      <span className="sl-option-bullet">✅</span>
                      <span>
                        <SlideRichText text={q.options[matchedIdx]} />
                      </span>
                    </div>
                    {q.explanation && (
                      <p className="sl-answer-inline-note sl-note-in-mcq">
                        💡 <SlideRichText text={q.explanation} />
                      </p>
                    )}
                  </div>
                );
              }

              return (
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
              );
            })()}

            {/* True / False Pills */}
            {q.kind === 'true_false' && (!q.options || q.options.length === 0) && (
              <div className="sl-tf-row">
                <span
                  className={`sl-tf-pill ${
                    reveal && resolvedBool === true
                      ? 'sl-tf-correct'
                      : reveal && resolvedBool === false
                        ? 'sl-tf-dim'
                        : ''
                  }`}
                >
                  {reveal && resolvedBool === true ? `✅ ${tfTrueLabel}` : `○ ${tfTrueLabel}`}
                </span>
                <span
                  className={`sl-tf-pill ${
                    reveal && resolvedBool === false
                      ? 'sl-tf-correct'
                      : reveal && resolvedBool === true
                        ? 'sl-tf-dim'
                        : ''
                  }`}
                >
                  {reveal && resolvedBool === false ? `✅ ${tfFalseLabel}` : `○ ${tfFalseLabel}`}
                </span>
              </div>
            )}

            {/* Open-Ended / Rewrite / Unscramble */}
            {(q.kind === 'open' || q.kind === 'rewrite' || q.kind === 'unscramble') &&
              (reveal && q.correct_answer ? (
                <div className="sl-open-answer-box">
                  <span className="sl-open-answer-check">✅</span>
                  <span>
                    <SlideRichText text={q.correct_answer} />
                  </span>
                </div>
              ) : (
                <div className="sl-write-line" aria-hidden="true" />
              ))}

            {/* Reserved in-place note slot for non-MCQ questions so box height NEVER jumps on Answer Replica! */}
            {!(q.options && q.options.length > 0) && (q.explanation || q.helper) && (
              <div className="sl-note-slot">
                {reveal && q.explanation ? (
                  <p className="sl-answer-inline-note">
                    💡 <SlideRichText text={q.explanation} />
                  </p>
                ) : q.helper ? (
                  <p className="sl-question-helper">
                    <SlideRichText text={q.helper} />
                  </p>
                ) : (
                  <p className="sl-answer-inline-note sl-note-reserved" aria-hidden="true">
                    💡 {q.explanation}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Renders any of the 17 modular slide archetypes in both Landscape (16:9)
 * and Portrait (3:4 / Letter Portrait) modes with crisp vector decorations,
 * rich visual fill (no half-empty slides!), exact-replica solved answer overlays,
 * uploaded images or lively emoji emblems, inline highlights, KaTeX math, and SVG charts.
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
  const reveal = Boolean(slide.is_answer_slide);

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
      <div className="sl-header-badges">
        {reveal && (
          <span className="sl-answer-replica-badge">
            {slide.answer_badge || '✅ ANSWER KEY'}
          </span>
        )}
        {slide.badge && <span className="sl-top-badge">{slide.badge}</span>}
      </div>
    </header>
  );

  const renderVisualBox = (fallbackEmoji = '✨', extraClass = '') => {
    if (resolvedImage) {
      return (
        <figure className={`sl-media-frame ${extraClass}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resolvedImage}
            alt={slide.image_caption || slide.title}
            className="sl-media-img"
          />
          {slide.image_caption && (
            <figcaption className="sl-media-cap">{slide.image_caption}</figcaption>
          )}
        </figure>
      );
    }
    const isCover = extraClass.includes('sl-media-cover');
    return (
      <div className={`sl-emoji-stage ${extraClass}`}>
        <div className={`sl-emoji-medallion ${isCover ? 'sl-emoji-medallion-cover' : ''}`}>
          <span className="sl-emoji-giant" role="img" aria-hidden="true">
            {slide.hero_emoji || fallbackEmoji}
          </span>
        </div>
        {slide.accent_emojis && slide.accent_emojis.length > 0 && (
          <div className="sl-emoji-constellation" aria-hidden="true">
            {slide.accent_emojis.slice(0, 4).map((em, i) => (
              <span key={i} className="sl-constellation-item">
                {em}
              </span>
            ))}
          </div>
        )}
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
                    <div className="sl-station-num">
                      {st.number || String(idx + 1).padStart(2, '0')}
                    </div>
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
                  <div className={`sl-trivia-box ${reveal ? 'sl-trivia-solved' : ''}`}>
                    <div className="sl-box-label">{slide.trivia_box.title || 'QUICK CHECK'}</div>
                    <p className="sl-trivia-q">
                      <SlideRichText text={slide.trivia_box.question} />
                    </p>
                    {slide.trivia_box.options && (
                      <div className="sl-chip-row">
                        {slide.trivia_box.options.map((opt, oi) => {
                          const isHit =
                            reveal &&
                            (slide.trivia_box?.correct_option_index === oi ||
                              (typeof slide.trivia_box?.correct_answer === 'string' &&
                                opt.trim().toLowerCase() ===
                                  slide.trivia_box.correct_answer.trim().toLowerCase()));
                          return (
                            <span
                              key={oi}
                              className={`sl-chip ${isHit ? 'sl-chip-correct' : ''}`}
                            >
                              {isHit ? `✅ ${opt}` : `${String.fromCharCode(65 + oi)}. ${opt}`}
                            </span>
                          );
                        })}
                      </div>
                    )}
                    {reveal && slide.trivia_box.explanation && (
                      <p className="sl-answer-inline-note" style={{ marginLeft: 0 }}>
                        💡 <SlideRichText text={slide.trivia_box.explanation} />
                      </p>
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
                  <span className="sl-card-watermark" aria-hidden="true">
                    {card.emoji || (idx === 0 ? '💭' : '☕')}
                  </span>
                  <div className="sl-warmup-orb">
                    <span>{card.emoji || (idx === 0 ? '💭' : '☕')}</span>
                  </div>
                  {card.label && <div className="sl-box-label">{card.label}</div>}
                  <p className="sl-warmup-q">
                    <SlideRichText text={card.question} />
                  </p>
                  {card.hint && (
                    <div className="sl-warmup-hint-box">
                      <span>💬</span>
                      <p className="sl-warmup-hint">
                        <SlideRichText text={card.hint} />
                      </p>
                    </div>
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
                      {v.part_of_speech && (
                        <span className="sl-vocab-pos">({v.part_of_speech})</span>
                      )}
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

      /* 5. VOCABULARY MATCH (Exact-replica answer fills [ ___ ] with ✅ C + highlights pairs!) */
      case 'vocab_match': {
        const pairs = slide.match_pairs || [];
        // Map each right-hand letter to the matching term number for solved visual clarity
        const numberByLetter = new Map<string, number>();
        pairs.forEach((p, idx) => {
          if (p.match_letter) {
            numberByLetter.set(p.match_letter.trim().toUpperCase(), idx + 1);
          }
        });

        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-match-grid">
              <div className="sl-match-col">
                {pairs.map((pair, idx) => (
                  <div
                    key={`t-${idx}`}
                    className={`sl-match-term ${reveal && pair.match_letter ? 'sl-match-solved' : ''}`}
                  >
                    <span className="sl-num-pill">{idx + 1}</span>
                    {pair.emoji && <span className="sl-inline-emoji">{pair.emoji}</span>}
                    <span className="sl-match-term-text">{pair.term}</span>
                    {reveal && pair.match_letter ? (
                      <span className="sl-match-solved-pill">
                        ✅ {pair.match_letter.toUpperCase()}
                      </span>
                    ) : (
                      <span className="sl-match-blank">[ ___ ]</span>
                    )}
                  </div>
                ))}
              </div>
              <div className="sl-match-col">
                {pairs.map((pair, idx) => {
                  const letter = (pair.letter || String.fromCharCode(65 + idx)).toUpperCase();
                  const matchedNum = numberByLetter.get(letter);
                  return (
                    <div
                      key={`d-${idx}`}
                      className={`sl-match-def ${reveal && matchedNum ? 'sl-match-solved' : ''}`}
                    >
                      <span className="sl-letter-pill">{letter}</span>
                      <p className="sl-match-def-text">
                        <SlideRichText text={pair.definition} />
                      </p>
                      {reveal && matchedNum && (
                        <span className="sl-match-pair-tag">#{matchedNum} ✅</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      }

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
              {(slide.memory_cards || []).map((card, idx) => {
                const isWinner = reveal && Boolean(card.is_correct);
                return (
                  <div
                    key={idx}
                    className={`sl-memory-tile ${isWinner ? 'sl-memory-correct' : ''}`}
                  >
                    <div className="sl-memory-num">{card.number ?? idx + 1}</div>
                    {isWinner && <div className="sl-memory-check">✅</div>}
                    <div className="sl-memory-emoji">{card.emoji || '🃏'}</div>
                    <div className="sl-memory-term">{card.term}</div>
                    {card.clue && (
                      <div className="sl-memory-clue">
                        <SlideRichText text={card.clue} />
                      </div>
                    )}
                  </div>
                );
              })}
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
                <span className="sl-card-watermark" aria-hidden="true">
                  {slide.hero_emoji || '📖'}
                </span>
                {slide.passage_label && (
                  <div className="sl-passage-badge">{slide.passage_label}</div>
                )}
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

      /* 8. READING + COMPREHENSION SPLIT (Exact-replica answer marks MCQ/T-F/Open green!) */
      case 'reading_comprehension':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-comp-split">
              <article className="sl-passage-card sl-passage-compact">
                <span className="sl-card-watermark" aria-hidden="true">
                  {slide.hero_emoji || '📖'}
                </span>
                {slide.passage_label && (
                  <div className="sl-passage-badge">{slide.passage_label}</div>
                )}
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
              <div className="sl-comp-questions">
                <QuestionList questions={slide.questions} reveal={reveal} />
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
                  <QuestionList questions={slide.questions} reveal={reveal} />
                </div>
              )}
            </div>
          </div>
        );

      /* 10. PRACTICE DRILL PACK — Rich, balanced workbook layout with zero blank voids! */
      case 'grammar_drill': {
        const hasPassageOnly =
          Boolean(slide.drill_passage) &&
          (!slide.categories || slide.categories.length === 0) &&
          (!slide.sequence_steps || slide.sequence_steps.length === 0) &&
          (!slide.questions || slide.questions.length === 0);

        const parsedBrackets = slide.drill_passage
          ? parseBracketChoices(slide.drill_passage, slide.correct_choices)
          : [];

        if (hasPassageOnly && slide.drill_passage) {
          return (
            <div className="sl-body-std">
              {renderHeader()}
              <div className="sl-drill-hero-split">
                <article className="sl-passage-card sl-drill-passage-hero">
                  <span className="sl-card-watermark" aria-hidden="true">
                    {slide.hero_emoji || '✍️'}
                  </span>
                  {slide.passage_label && (
                    <div className="sl-passage-badge">{slide.passage_label}</div>
                  )}
                  <div className="sl-passage-prose sl-passage-large">
                    {renderDrillPassage(
                      slide.drill_passage,
                      reveal,
                      slide.correct_choices,
                      slide.corrections
                    )}
                  </div>
                  {(slide.drill_tip || slide.reading_tip || slide.rule_summary || slide.answer_summary_note) && (
                    <div className={`sl-reading-tip ${reveal && slide.answer_summary_note ? 'sl-tip-solved' : ''}`}>
                      <span>{reveal && slide.answer_summary_note ? '✨' : '💡'}</span>
                      <span>
                        {reveal && slide.answer_summary_note ? (
                          <SlideRichText text={slide.answer_summary_note} />
                        ) : (
                          <>
                            {slide.drill_tip_label && <strong>{slide.drill_tip_label}: </strong>}
                            <SlideRichText
                              text={slide.drill_tip || slide.reading_tip || slide.rule_summary}
                            />
                          </>
                        )}
                      </span>
                    </div>
                  )}
                </article>

                <aside className="sl-drill-companion">
                  {renderVisualBox('✍️', 'sl-media-compact')}

                  {/* Numbered Workbook Answer Tracker (mirrors every bracket or error!) */}
                  {parsedBrackets.length > 0 && (
                    <div className={`sl-tracker-card ${reveal ? 'sl-tracker-solved' : ''}`}>
                      <div className="sl-box-label">
                        {reveal
                          ? slide.answer_badge || '✅ SOLUTIONS'
                          : slide.drill_tip_label || `1–${parsedBrackets.length}`}
                      </div>
                      <div className="sl-tracker-list">
                        {parsedBrackets.map((b) => (
                          <div key={b.index} className="sl-tracker-row">
                            <span className="sl-num-pill">{b.index + 1}</span>
                            {reveal && b.correctOption ? (
                              <span className="sl-tracker-answer">✅ {b.correctOption}</span>
                            ) : (
                              <span className="sl-tracker-blank" aria-hidden="true" />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {parsedBrackets.length === 0 &&
                    slide.corrections &&
                    slide.corrections.length > 0 && (
                      <div className={`sl-tracker-card ${reveal ? 'sl-tracker-solved' : ''}`}>
                        <div className="sl-box-label">
                          {reveal
                            ? slide.answer_badge || '✅ CORRECTIONS'
                            : `1–${slide.corrections.length}`}
                        </div>
                        <div className="sl-tracker-list">
                          {slide.corrections.map((c, ci) => (
                            <div key={ci} className="sl-tracker-row">
                              <span className="sl-num-pill">{ci + 1}</span>
                              {reveal ? (
                                <span className="sl-tracker-answer">✅ {c.right}</span>
                              ) : (
                                <span className="sl-tracker-blank" aria-hidden="true" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </aside>
              </div>
            </div>
          );
        }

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
                    {renderDrillPassage(
                      slide.drill_passage,
                      reveal,
                      slide.correct_choices,
                      slide.corrections
                    )}
                  </div>
                </div>
              )}

              {slide.categories && slide.categories.length > 0 && (
                <div className="sl-cat-grid">
                  {slide.categories.map((cat, idx) => {
                    const displayItems =
                      reveal && cat.solution_items && cat.solution_items.length > 0
                        ? cat.solution_items
                        : cat.items;
                    return (
                      <div
                        key={idx}
                        className={`sl-cat-box ${
                          reveal && cat.solution_items?.length ? 'sl-cat-solved' : ''
                        }`}
                      >
                        <div className="sl-cat-title">{cat.title}</div>
                        {displayItems && displayItems.length > 0 ? (
                          <div className="sl-chip-row" style={{ marginTop: '6px' }}>
                            {displayItems.map((it, ii) => (
                              <span
                                key={ii}
                                className={`sl-chip ${reveal ? 'sl-chip-correct' : ''}`}
                              >
                                {reveal ? '✅ ' : ''}
                                <SlideRichText text={it} />
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="sl-write-lines">
                            <div className="sl-write-line" />
                            <div className="sl-write-line" />
                            <div className="sl-write-line" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {slide.sequence_steps && slide.sequence_steps.length > 0 && (
                <div className="sl-seq-list">
                  {slide.sequence_steps.map((step, idx) => {
                    const orderNum = slide.correct_order?.[idx];
                    return (
                      <div
                        key={idx}
                        className={`sl-seq-item ${reveal && orderNum ? 'sl-seq-solved' : ''}`}
                      >
                        {reveal && orderNum !== undefined ? (
                          <span className="sl-seq-badge-solved">✅ {orderNum}</span>
                        ) : (
                          <span className="sl-seq-box">[ &nbsp; ]</span>
                        )}
                        <span className="sl-seq-text">
                          <SlideRichText text={step} />
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              <QuestionList questions={slide.questions} reveal={reveal} />

              {(slide.drill_tip || slide.reading_tip) && (
                <div className="sl-reading-tip">
                  <span>💡</span>
                  <span>
                    <SlideRichText text={slide.drill_tip || slide.reading_tip} />
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      }

      /* 11. VISUAL OBSERVATION ("What Do You See?") */
      case 'visual_observe':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-observe-split">
              <div className="sl-observe-visual">
                {renderVisualBox('👀', 'sl-media-observe')}
              </div>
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
                <QuestionList questions={slide.questions} reveal={reveal} />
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
              {slide.quote_author && (
                <div className="sl-quote-author">— {slide.quote_author}</div>
              )}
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

      /* 14. STRUCTURED DEBATE — Rich emblem medallions, statement cards & subtle corner watermark */
      case 'debate':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-debate-grid">
              {slide.debate_for && (
                <div className="sl-debate-card sl-debate-for">
                  <span className="sl-card-watermark" aria-hidden="true">
                    {slide.debate_for.emoji || '👍'}
                  </span>
                  <div className="sl-debate-head">
                    <span className="sl-card-medallion">{slide.debate_for.emoji || '👍'}</span>
                    <h3>{slide.debate_for.title}</h3>
                  </div>
                  <div className="sl-debate-points">
                    {slide.debate_for.points.map((pt, idx) => (
                      <div key={idx} className="sl-debate-point-card">
                        <span className="sl-num-pill">{String(idx + 1).padStart(2, '0')}</span>
                        <p>
                          <SlideRichText text={pt} />
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {slide.debate_against && (
                <div className="sl-debate-card sl-debate-against">
                  <span className="sl-card-watermark" aria-hidden="true">
                    {slide.debate_against.emoji || '🤔'}
                  </span>
                  <div className="sl-debate-head">
                    <span className="sl-card-medallion sl-card-medallion-alt">
                      {slide.debate_against.emoji || '🤔'}
                    </span>
                    <h3>{slide.debate_against.title}</h3>
                  </div>
                  <div className="sl-debate-points">
                    {slide.debate_against.points.map((pt, idx) => (
                      <div key={idx} className="sl-debate-point-card">
                        <span className="sl-letter-pill">{String(idx + 1).padStart(2, '0')}</span>
                        <p>
                          <SlideRichText text={pt} />
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {slide.sentence_starters && slide.sentence_starters.length > 0 && (
              <div className="sl-starters-bar">
                <span className="sl-box-label" style={{ marginBottom: 0 }}>
                  💬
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

      /* 15. LEGACY / STANDALONE ANSWER KEY */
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
                      {ans.prompt_ref && (
                        <span className="sl-answer-ref">{ans.prompt_ref}: </span>
                      )}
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

      /* 16. LESSON RECAP & SELF-ASSESSMENT — Big emoji medallions + mastery check pills */
      case 'recap':
        return (
          <div className="sl-body-std">
            {renderHeader()}
            <div className="sl-recap-grid">
              {(slide.recap_pillars || []).map((pillar, idx) => (
                <div key={idx} className="sl-recap-card">
                  <span className="sl-card-watermark" aria-hidden="true">
                    {pillar.emoji || '📌'}
                  </span>
                  <div className="sl-recap-head">
                    <span className="sl-card-medallion">{pillar.emoji || '📌'}</span>
                    <h3>{pillar.title}</h3>
                  </div>
                  <div className="sl-recap-items">
                    {pillar.items.map((item, ii) => (
                      <div key={ii} className="sl-recap-pill-item">
                        <span className="sl-recap-check">✓</span>
                        <span>
                          <SlideRichText text={item} />
                        </span>
                      </div>
                    ))}
                  </div>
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
                    🎯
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
        reveal ? 'sl-is-answer-replica' : ''
      } ${compactPreview ? 'sl-compact-preview' : ''}`}
      style={sheetStyle}
      data-slide-id={slide.id}
      data-layout={slide.layout}
      data-answer-replica={reveal ? 'true' : 'false'}
    >
      <SlideDecorationOverlay preset={preset} />
      <div className="slide-inner">
        {renderBody()}
        <footer className="sl-page-foot">
          <span className="sl-foot-deck">
            {slide.footer_note && slide.layout !== 'back_cover'
              ? slide.footer_note
              : deckTitle || ''}
          </span>
          <span className="sl-foot-num">
            {slideNumber} / {totalSlides}
          </span>
        </footer>
      </div>
    </section>
  );
}
