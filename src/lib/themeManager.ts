import type { ThemeId } from '@/types/case';
import { esc } from '@/lib/formatters';
import { saveGlobalTheme } from '@/lib/globalTheme';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  desc: string;
  swatches: [string, string, string, string];
}

export const THEMES: ThemeDefinition[] = [
  {
    id: 'clinical-sage',
    name: 'Clinical Sage',
    desc: 'Mint-sage wash, cream paper, forest & terracotta',
    swatches: ['#d9e7dd', '#f8f6f0', '#2d624d', '#a73e2c'],
  },
  {
    id: 'judicial-parchment',
    name: 'Judicial Parchment',
    desc: 'Warm ivory parchment, navy ink, brass & burgundy',
    swatches: ['#e6dfd0', '#fbf9f4', '#24477a', '#9b2931'],
  },
  {
    id: 'studio-blueprint',
    name: 'Technical Blueprint',
    desc: 'Cool steel slate, crisp white, cobalt & rust',
    swatches: ['#dce6f1', '#f8fafc', '#1e508f', '#b8451e'],
  },
  {
    id: 'terracotta-press',
    name: 'Editorial Terracotta',
    desc: 'Warm blush sand, alabaster, espresso & clay',
    swatches: ['#eadbd3', '#fcf8f5', '#8e3b2e', '#a37b5a'],
  },
  {
    id: 'midnight-archive',
    name: 'Midnight Archive',
    desc: 'Dark obsidian slate, chalk ink, sage & bronze',
    swatches: ['#141c20', '#1e272c', '#69b595', '#e67c6b'],
  },
];

export function isValidThemeId(id: string): id is ThemeId {
  return THEMES.some((t) => t.id === id);
}

export function applyTheme(
  themeId: ThemeId,
  getElementById: (id: string) => HTMLElement | null,
  onThemeApplied?: (themeId: ThemeId) => void
): ThemeId {
  const chosen = THEMES.find((t) => t.id === themeId) || THEMES[0];

  if (typeof document !== 'undefined') {
    if (chosen.id === 'clinical-sage') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', chosen.id);
    }
  }

  onThemeApplied?.(chosen.id);
  saveGlobalTheme(chosen.id);

  const activeLabel = getElementById('active-theme-label');
  if (activeLabel) activeLabel.textContent = chosen.name.toUpperCase();

  const headerSelect = getElementById('hdr-theme-select') as HTMLSelectElement | null;
  if (headerSelect && headerSelect.value !== chosen.id) {
    headerSelect.value = chosen.id;
  }

  const homeSelect = getElementById('home-theme-select') as HTMLSelectElement | null;
  if (homeSelect && homeSelect.value !== chosen.id) {
    homeSelect.value = chosen.id;
  }

  const grid = getElementById('theme-grid');
  if (grid) {
    grid.querySelectorAll<HTMLElement>('.theme-card').forEach((card) => {
      card.classList.toggle('active', card.dataset.themeId === chosen.id);
    });
  }

  return chosen.id;
}

export function renderThemePicker(
  activeTheme: ThemeId,
  getElementById: (id: string) => HTMLElement | null,
  onSelectTheme: (themeId: ThemeId) => void
): void {
  const grid = getElementById('theme-grid');
  if (!grid) return;

  grid.innerHTML = THEMES.map(
    (t) => `
      <button type="button" class="theme-card ${activeTheme === t.id ? 'active' : ''}" data-theme-id="${esc(t.id)}">
        <div class="theme-swatches">
          ${t.swatches.map((hex) => `<span class="theme-swatch" style="background:${hex};"></span>`).join('')}
        </div>
        <div class="theme-name">${esc(t.name)}</div>
        <div class="theme-desc">${esc(t.desc)}</div>
      </button>
    `
  ).join('');

  grid.querySelectorAll<HTMLElement>('.theme-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.themeId;
      if (id && isValidThemeId(id)) {
        onSelectTheme(id);
      }
    });
  });
}
