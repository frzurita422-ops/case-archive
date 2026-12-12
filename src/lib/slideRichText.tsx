'use client';

import React from 'react';
import katex from 'katex';
import { splitMathSegments } from '@/lib/mathRenderer';

/**
 * Renders rich inline study markup safely as React elements:
 *   - ==highlighted text==  -> <mark className="slide-hl">
 *   - **bold text**         -> <strong>
 *   - *italic text*         -> <em>
 *   - `inline code`         -> <code className="slide-inline-code">
 *   - $math$ / $$math$$     -> Offline bundled KaTeX HTML
 */
function renderInlineTokens(text: string, keyPrefix: string): React.ReactNode[] {
  const regex = /(==[^=\n]+?==|\*\*[^*\n]+?\*\*|\*[^*\n]+?\*|`[^`\n]+?`)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-t-${idx++}`;

    if (token.startsWith('==') && token.endsWith('==')) {
      parts.push(
        <mark key={key} className="slide-hl">
          {token.slice(2, -2)}
        </mark>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(<em key={key}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code key={key} className="slide-inline-code">
          {token.slice(1, -1)}
        </code>
      );
    } else {
      parts.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

export function SlideRichText({ text }: { text?: string }) {
  if (!text) return null;

  const segments = splitMathSegments(text);

  return (
    <>
      {segments.map((seg, i) => {
        if (seg.type === 'math') {
          try {
            const html = katex.renderToString(seg.value, {
              displayMode: Boolean(seg.displayMode),
              throwOnError: false,
              strict: 'ignore',
            });
            return (
              <span
                key={`m-${i}`}
                className={seg.displayMode ? 'slide-math-block' : 'slide-math-inline'}
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return <code key={`m-${i}`}>{seg.value}</code>;
          }
        }
        return (
          <React.Fragment key={`s-${i}`}>
            {renderInlineTokens(seg.value, `s-${i}`)}
          </React.Fragment>
        );
      })}
    </>
  );
}
