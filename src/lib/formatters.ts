export function esc(str: unknown) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function copyText(text: string, label: string, onDone?: (msg: string) => void) {
  try {
    await navigator.clipboard.writeText(text);
    onDone?.(`${label} copied to clipboard.`);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    onDone?.(`${label} copied to clipboard.`);
  }
}

export function downloadText(filename: string, text: string, onDone?: (msg: string) => void) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  onDone?.(`Downloaded ${filename}`);
}

export function targetDisplayName(target: string) {
  const t = String(target || '').trim().toLowerCase();
  if (!t || t === 'evidence_drawer' || t === 'drawer' || t === 'exhibit' || t === 'plate' || t === 'atlas') {
    return 'Evidence Drawer · Visual Exhibit';
  }
  const m = t.match(/^record_0?(\d+)$/);
  if (m) return `Evidence Drawer · Ref Record ${String(Number(m[1])).padStart(2, '0')}`;
  return 'Evidence Drawer · Visual Exhibit';
}

/**
 * Strips static "Option A/B/C/D..." prefixes from AI explanations so
 * runtime option shuffling never causes letter-reference mismatches.
 */
export function sanitizeExplanation(text: unknown): string {
  return String(text || '')
    .replace(
      /\bOption\s+[A-D]\s*(is\s+correct|correctly|captures|recognizes|directly|accurately)?[:.,]?\s*/gi,
      ''
    )
    .trim();
}