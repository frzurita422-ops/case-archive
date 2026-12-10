import {
  makeAnnotationId,
  type AnnotationColor,
  type TextHighlight,
} from '@/lib/annotationStorage';

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'TEXTAREA',
  'INPUT',
  'SELECT',
  'SVG',
  'CANVAS',
  'CODE',
  'PRE',
]);

function isNodeHighlightable(node: Node, root: HTMLElement): boolean {
  let curr: Node | null = node.parentNode;
  while (curr && curr !== root) {
    if (curr instanceof HTMLElement) {
      if (SKIP_TAGS.has(curr.tagName)) return false;
      if (curr.classList.contains('katex') || curr.classList.contains('annotation-layer-ignore')) {
        return false;
      }
      if (curr.classList.contains('case-highlight')) return false;
    }
    curr = curr.parentNode;
  }
  return true;
}

function collectTextNodes(root: HTMLElement): Text[] {
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      return isNodeHighlightable(node, root)
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    },
  });
  let current = walker.nextNode();
  while (current) {
    nodes.push(current as Text);
    current = walker.nextNode();
  }
  return nodes;
}

function wrapTextSlice(
  textNode: Text,
  startOffset: number,
  endOffset: number,
  id: string,
  color: AnnotationColor
): void {
  const len = textNode.nodeValue?.length || 0;
  const s = Math.max(0, Math.min(startOffset, len));
  const e = Math.max(s, Math.min(endOffset, len));
  if (s >= e) return;

  let target = textNode;
  if (s > 0) {
    target = target.splitText(s);
  }
  if (e - s < (target.nodeValue?.length || 0)) {
    target.splitText(e - s);
  }

  const mark = document.createElement('mark');
  mark.className = 'case-highlight';
  mark.dataset.hlId = id;
  mark.dataset.hlColor = color;
  target.parentNode?.insertBefore(mark, target);
  mark.appendChild(target);
}

/**
 * Highlights the user's current text selection inside `root` and returns a
 * persistable TextHighlight descriptor (with surrounding context for reliable restore).
 */
export function highlightSelectionInRoot(
  root: HTMLElement,
  color: AnnotationColor
): TextHighlight | null {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return null;

  const range = selection.getRangeAt(0);
  if (!root.contains(range.commonAncestorContainer)) return null;

  const selectedText = selection.toString();
  if (!selectedText || !selectedText.trim()) return null;

  const allNodes = collectTextNodes(root);
  const segments: Array<{ node: Text; start: number; end: number }> = [];

  for (const node of allNodes) {
    if (!range.intersectsNode(node)) continue;
    const nodeLen = node.nodeValue?.length || 0;
    const start = node === range.startContainer ? range.startOffset : 0;
    const end = node === range.endContainer ? range.endOffset : nodeLen;
    if (end > start) {
      segments.push({ node, start, end });
    }
  }

  if (segments.length === 0) return null;

  // Capture prefix/suffix context from the full plain text of root for exact restoration
  const fullText = root.textContent || '';
  const firstSeg = segments[0];
  const lastSeg = segments[segments.length - 1];
  const prefixRaw = (firstSeg.node.nodeValue || '').slice(Math.max(0, firstSeg.start - 24), firstSeg.start);
  const suffixRaw = (lastSeg.node.nodeValue || '').slice(lastSeg.end, lastSeg.end + 24);

  const id = makeAnnotationId('hl');
  // Wrap in reverse order so splitting later nodes never invalidates earlier references
  for (let i = segments.length - 1; i >= 0; i--) {
    const seg = segments[i];
    wrapTextSlice(seg.node, seg.start, seg.end, id, color);
  }

  selection.removeAllRanges();

  // Compute slightly richer fallback context if prefix/suffix were empty
  let prefix = prefixRaw;
  let suffix = suffixRaw;
  if (!prefix || !suffix) {
    const idx = fullText.indexOf(selectedText);
    if (idx !== -1) {
      if (!prefix) prefix = fullText.slice(Math.max(0, idx - 24), idx);
      if (!suffix) suffix = fullText.slice(idx + selectedText.length, idx + selectedText.length + 24);
    }
  }

  return {
    id,
    text: selectedText,
    prefix,
    suffix,
    color,
  };
}

/**
 * Removes a single highlight ID from the DOM, unwrapping all its <mark> tags cleanly.
 */
export function unwrapHighlightById(root: HTMLElement, hlId: string): void {
  const marks = root.querySelectorAll<HTMLElement>(`mark.case-highlight[data-hl-id="${CSS.escape(hlId)}"]`);
  marks.forEach((mark) => {
    const parent = mark.parentNode;
    if (!parent) return;
    while (mark.firstChild) {
      parent.insertBefore(mark.firstChild, mark);
    }
    parent.removeChild(mark);
    parent.normalize();
  });
}

/**
 * Unwraps all highlights inside `root`.
 */
export function clearHighlightsInDom(root: HTMLElement): void {
  const marks = root.querySelectorAll<HTMLElement>('mark.case-highlight');
  marks.forEach((mark) => {
    const parent = mark.parentNode;
    if (!parent) return;
    while (mark.firstChild) {
      parent.insertBefore(mark.firstChild, mark);
    }
    parent.removeChild(mark);
    parent.normalize();
  });
}

/**
 * Re-applies persisted highlights inside `root` by locating each highlight's exact
 * text + surrounding prefix/suffix across live text nodes.
 */
export function restoreHighlightsInDom(root: HTMLElement, highlights: TextHighlight[]): void {
  if (!highlights.length) return;

  for (const hl of highlights) {
    // Skip if already present in DOM
    if (root.querySelector(`mark.case-highlight[data-hl-id="${CSS.escape(hl.id)}"]`)) {
      continue;
    }

    const nodes = collectTextNodes(root);
    if (nodes.length === 0) continue;

    // Build concatenated text map across eligible text nodes
    const offsets: Array<{ node: Text; start: number; end: number }> = [];
    let joined = '';
    for (const node of nodes) {
      const val = node.nodeValue || '';
      const start = joined.length;
      joined += val;
      offsets.push({ node, start, end: joined.length });
    }

    let matchStart = -1;
    if (hl.prefix || hl.suffix) {
      const anchored = `${hl.prefix}${hl.text}${hl.suffix}`;
      const anchoredIdx = joined.indexOf(anchored);
      if (anchoredIdx !== -1) {
        matchStart = anchoredIdx + hl.prefix.length;
      }
    }
    if (matchStart === -1) {
      matchStart = joined.indexOf(hl.text);
    }
    if (matchStart === -1) continue;

    const matchEnd = matchStart + hl.text.length;
    const toWrap: Array<{ node: Text; start: number; end: number }> = [];
    for (const item of offsets) {
      if (item.end <= matchStart || item.start >= matchEnd) continue;
      toWrap.push({
        node: item.node,
        start: Math.max(0, matchStart - item.start),
        end: Math.min(item.end - item.start, matchEnd - item.start),
      });
    }

    for (let i = toWrap.length - 1; i >= 0; i--) {
      const seg = toWrap[i];
      wrapTextSlice(seg.node, seg.start, seg.end, hl.id, hl.color);
    }
  }
}
