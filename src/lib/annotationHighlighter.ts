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

export interface CaretPoint {
  node: Text;
  offset: number;
}

interface CaretPositionLike {
  offsetNode: Node;
  offset: number;
}

type DocumentWithCaret = Document & {
  caretPositionFromPoint?: (x: number, y: number) => CaretPositionLike | null;
  caretRangeFromPoint?: (x: number, y: number) => Range | null;
};

function isNodeHighlightable(node: Node, root: HTMLElement): boolean {
  let curr: Node | null = node.parentNode;
  while (curr && curr !== root) {
    if (curr instanceof HTMLElement) {
      if (SKIP_TAGS.has(curr.tagName)) return false;
      if (
        curr.classList.contains('katex') ||
        curr.classList.contains('annotation-layer-ignore')
      ) {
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

function isPointNearTextNode(node: Text, offset: number, x: number, y: number): boolean {
  const len = node.nodeValue?.length || 0;
  if (len === 0) return false;
  try {
    const testRange = document.createRange();
    const start = Math.max(0, Math.min(offset, len - 1));
    const end = Math.min(len, start + 1);
    testRange.setStart(node, start);
    testRange.setEnd(node, end);
    const rect = testRange.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;
    const padX = 24;
    const padY = 18;
    return (
      x >= rect.left - padX &&
      x <= rect.right + padX &&
      y >= rect.top - padY &&
      y <= rect.bottom + padY
    );
  } catch {
    return false;
  }
}

/**
 * Resolves the exact highlightable text node + character offset under viewport
 * coordinates (x, y). Works across iPadOS Safari, Android Chrome, Desktop Chrome,
 * Edge, and Firefox.
 */
export function getCaretAtPoint(
  x: number,
  y: number,
  root: HTMLElement
): CaretPoint | null {
  const doc = document as DocumentWithCaret;
  let node: Node | null = null;
  let offset = 0;

  if (typeof doc.caretRangeFromPoint === 'function') {
    const r = doc.caretRangeFromPoint(x, y);
    if (r) {
      node = r.startContainer;
      offset = r.startOffset;
    }
  } else if (typeof doc.caretPositionFromPoint === 'function') {
    const pos = doc.caretPositionFromPoint(x, y);
    if (pos) {
      node = pos.offsetNode;
      offset = pos.offset;
    }
  }

  if (!node || node.nodeType !== Node.TEXT_NODE) return null;
  const textNode = node as Text;
  if (!root.contains(textNode)) return null;
  if (!isNodeHighlightable(textNode, root)) return null;
  if (!textNode.nodeValue || !textNode.nodeValue.trim()) return null;
  if (!isPointNearTextNode(textNode, offset, x, y)) return null;

  return { node: textNode, offset };
}

function expandStartToWordBoundary(node: Text, offset: number): number {
  const text = node.nodeValue || '';
  let idx = Math.max(0, Math.min(offset, text.length));
  while (idx > 0 && /\S/.test(text[idx - 1])) {
    idx--;
  }
  return idx;
}

function expandEndToWordBoundary(node: Text, offset: number): number {
  const text = node.nodeValue || '';
  let idx = Math.max(0, Math.min(offset, text.length));
  while (idx < text.length && /\S/.test(text[idx])) {
    idx++;
  }
  return idx;
}

/**
 * Builds an ordered DOM Range between two touch/stylus CaretPoints,
 * automatically supporting both left-to-right and right-to-left swipes
 * and snapping cleanly to whole words for easy finger highlighting on tablets.
 */
export function buildRangeFromCarets(
  anchor: CaretPoint,
  focus: CaretPoint,
  snapToWords = true
): Range | null {
  try {
    const aRange = document.createRange();
    aRange.setStart(anchor.node, anchor.offset);
    aRange.collapse(true);

    const fRange = document.createRange();
    fRange.setStart(focus.node, focus.offset);
    fRange.collapse(true);

    const cmp = aRange.compareBoundaryPoints(Range.START_TO_START, fRange);
    const startPt = cmp <= 0 ? anchor : focus;
    const endPt = cmp <= 0 ? focus : anchor;

    const startOffset = snapToWords
      ? expandStartToWordBoundary(startPt.node, startPt.offset)
      : startPt.offset;
    const endOffset = snapToWords
      ? expandEndToWordBoundary(endPt.node, endPt.offset)
      : endPt.offset;

    const range = document.createRange();
    range.setStart(startPt.node, startOffset);
    range.setEnd(endPt.node, endOffset);
    return range.collapsed ? null : range;
  } catch {
    return null;
  }
}

/**
 * Removes any temporary live swipe preview highlight overlay rectangles.
 */
export function clearDraftHighlights(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('.annotation-draft-rects').forEach((el) => el.remove());
}

/**
 * Renders a zero-mutation live translucent highlight preview using Range.getClientRects()
 * so text nodes are NEVER split or invalidated mid-swipe on tablets.
 */
export function applyDraftHighlightRange(
  root: HTMLElement,
  range: Range,
  color: AnnotationColor
): void {
  clearDraftHighlights(root);
  const rects = Array.from(range.getClientRects()).filter(
    (r) => r.width > 1 && r.height > 1
  );
  if (!rects.length) return;

  const rootRect = root.getBoundingClientRect();
  const scrollTop = root.id === 'modal-body' ? root.scrollTop : 0;
  const scrollLeft = root.id === 'modal-body' ? root.scrollLeft : 0;

  const layer = document.createElement('div');
  layer.className = 'annotation-draft-rects annotation-layer-ignore';
  layer.dataset.hlColor = color;

  for (const r of rects) {
    const box = document.createElement('span');
    box.className = 'annotation-draft-rect';
    box.style.left = `${Math.round(r.left - rootRect.left + scrollLeft)}px`;
    box.style.top = `${Math.round(r.top - rootRect.top + scrollTop)}px`;
    box.style.width = `${Math.round(r.width)}px`;
    box.style.height = `${Math.round(r.height)}px`;
    layer.appendChild(box);
  }

  root.appendChild(layer);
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
 * Checks whether the current browser Selection has highlightable text inside `root`.
 */
export function hasValidSelectionInRoot(root: HTMLElement): boolean {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return false;
  if (!selection.toString().trim()) return false;
  const range = selection.getRangeAt(0);
  return (
    root.contains(range.commonAncestorContainer) ||
    root.contains(range.startContainer) ||
    root.contains(range.endContainer)
  );
}

/**
 * Commits a DOM Range inside `root` into a persistent `<mark class="case-highlight">`
 * highlight and returns its storage descriptor.
 */
export function highlightRangeInRoot(
  root: HTMLElement,
  range: Range,
  color: AnnotationColor
): TextHighlight | null {
  clearDraftHighlights(root);

  if (
    !root.contains(range.commonAncestorContainer) &&
    !root.contains(range.startContainer) &&
    !root.contains(range.endContainer)
  ) {
    return null;
  }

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

  const selectedText = segments
    .map((seg) => (seg.node.nodeValue || '').slice(seg.start, seg.end))
    .join('');
  if (!selectedText.trim()) return null;

  // Capture prefix/suffix context from eligible text for exact restoration
  const fullText = allNodes.map((n) => n.nodeValue || '').join('');
  const firstSeg = segments[0];
  const lastSeg = segments[segments.length - 1];
  const prefixRaw = (firstSeg.node.nodeValue || '').slice(
    Math.max(0, firstSeg.start - 24),
    firstSeg.start
  );
  const suffixRaw = (lastSeg.node.nodeValue || '').slice(lastSeg.end, lastSeg.end + 24);

  const id = makeAnnotationId('hl');
  // Wrap in reverse order so splitting later nodes never invalidates earlier references
  for (let i = segments.length - 1; i >= 0; i--) {
    const seg = segments[i];
    wrapTextSlice(seg.node, seg.start, seg.end, id, color);
  }

  let prefix = prefixRaw;
  let suffix = suffixRaw;
  if (!prefix || !suffix) {
    const idx = fullText.indexOf(selectedText);
    if (idx !== -1) {
      if (!prefix) prefix = fullText.slice(Math.max(0, idx - 24), idx);
      if (!suffix) {
        suffix = fullText.slice(idx + selectedText.length, idx + selectedText.length + 24);
      }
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
 * Highlights the user's current text selection inside `root` and returns a
 * persistable TextHighlight descriptor (with surrounding context for reliable restore).
 */
export function highlightSelectionInRoot(
  root: HTMLElement,
  color: AnnotationColor
): TextHighlight | null {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return null;

  const range = selection.getRangeAt(0).cloneRange();
  const created = highlightRangeInRoot(root, range, color);
  if (created) {
    selection.removeAllRanges();
  }
  return created;
}

/**
 * Removes a single highlight ID from the DOM, unwrapping all its <mark> tags cleanly.
 */
export function unwrapHighlightById(root: HTMLElement, hlId: string): void {
  const marks = root.querySelectorAll<HTMLElement>(
    `mark.case-highlight[data-hl-id="${CSS.escape(hlId)}"]`
  );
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
  clearDraftHighlights(root);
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
    if (root.querySelector(`mark.case-highlight[data-hl-id="${CSS.escape(hl.id)}"]`)) {
      continue;
    }

    const nodes = collectTextNodes(root);
    if (nodes.length === 0) continue;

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
