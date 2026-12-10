import katex from 'katex';

const SKIP_TAGS = new Set(['SCRIPT', 'NOSCRIPT', 'STYLE', 'TEXTAREA', 'PRE', 'CODE', 'SVG']);

interface MathSegment {
  type: 'text' | 'math';
  value: string;
  displayMode?: boolean;
}

/**
 * Splits a plain text string into text and LaTeX math segments.
 * Supports:
 *   - Display math: $$...$$ and \[...\]
 *   - Inline math:  \(...\) and $...$ (ignoring bare currency like "$100")
 */
export function splitMathSegments(input: string): MathSegment[] {
  const segments: MathSegment[] = [];
  const tokenRegex =
    /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$([^$\n]+?)\$/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(input)) !== null) {
    const start = match.index;
    const raw = match[0];

    // Guard against currency false-positives like "$50 and $75"
    if (match[4] !== undefined) {
      const inner = match[4];
      const looksLikeCurrency = /^\s|\s$/.test(inner) || /^\d[\d,.]*(?:\s|$)/.test(inner);
      if (looksLikeCurrency) {
        continue;
      }
    }

    if (start > lastIndex) {
      segments.push({ type: 'text', value: input.slice(lastIndex, start) });
    }

    if (match[1] !== undefined) {
      segments.push({ type: 'math', value: match[1].trim(), displayMode: true });
    } else if (match[2] !== undefined) {
      segments.push({ type: 'math', value: match[2].trim(), displayMode: true });
    } else if (match[3] !== undefined) {
      segments.push({ type: 'math', value: match[3].trim(), displayMode: false });
    } else if (match[4] !== undefined) {
      segments.push({ type: 'math', value: match[4].trim(), displayMode: false });
    }

    lastIndex = start + raw.length;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', value: input.slice(lastIndex) });
  }

  return segments;
}

/**
 * Offline KaTeX DOM renderer using the locally bundled `katex` package.
 * Walks text nodes inside `root` and renders LaTeX formulas in place.
 */
export function renderMathInElement(root: HTMLElement | null): void {
  if (!root || typeof document === 'undefined') return;

  const textNodes: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      let parent = node.parentElement;
      while (parent && parent !== root) {
        if (SKIP_TAGS.has(parent.tagName) || parent.classList.contains('katex')) {
          return NodeFilter.FILTER_REJECT;
        }
        parent = parent.parentElement;
      }
      const val = node.nodeValue || '';
      if (!val.includes('$') && !val.includes('\\(') && !val.includes('\\[')) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  let current: Node | null;
  while ((current = walker.nextNode()) !== null) {
    textNodes.push(current as Text);
  }

  for (const textNode of textNodes) {
    const raw = textNode.nodeValue || '';
    const segments = splitMathSegments(raw);
    if (!segments.some((s) => s.type === 'math')) continue;

    const frag = document.createDocumentFragment();
    for (const seg of segments) {
      if (seg.type === 'text') {
        frag.appendChild(document.createTextNode(seg.value));
      } else {
        const wrapper = document.createElement(seg.displayMode ? 'div' : 'span');
        wrapper.innerHTML = katex.renderToString(seg.value, {
          displayMode: Boolean(seg.displayMode),
          throwOnError: false,
          strict: false,
        });
        frag.appendChild(wrapper);
      }
    }
    textNode.parentNode?.replaceChild(frag, textNode);
  }
}
