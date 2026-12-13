import type { ThemeId } from '@/types/case';
import { esc } from '@/lib/formatters';
import { saveGlobalTheme } from '@/lib/globalTheme';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  desc: string;
  swatches: [string, string, string, string];
  isDark?: boolean;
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
    isDark: true,
  },
  {
    id: 'nordic-frost',
    name: 'Nordic Frost',
    desc: 'Glacier ice wash, crisp snow paper, fjord blue & ember',
    swatches: ['#d9e5ec', '#f8fbfd', '#1d5b79', '#b84a39'],
  },
  {
    id: 'oxford-burgundy',
    name: 'Oxford Burgundy',
    desc: 'Library linen, ivory folio, oxblood crimson & brass',
    swatches: ['#e9dedd', '#fbf8f7', '#7c2434', '#8f6522'],
  },
  {
    id: 'kyoto-matcha',
    name: 'Kyoto Matcha',
    desc: 'Warm washi wash, ceremonial matcha & persimmon',
    swatches: ['#dfe6d4', '#faf9f2', '#4a6b33', '#b85028'],
  },
  {
    id: 'sahara-sandstone',
    name: 'Sahara Sandstone',
    desc: 'Sunlit dune sand, limestone cream, sienna & cedar',
    swatches: ['#ecdfd0', '#fcf9f3', '#9c5221', '#2f6a62'],
  },
  {
    id: 'coastal-slate',
    name: 'Coastal Slate',
    desc: 'Seafoam mist, crisp salt paper, Atlantic teal & coral',
    swatches: ['#d6e6e8', '#f6fbfb', '#17616e', '#c04f3b'],
  },
  {
    id: 'lavender-vellum',
    name: 'Lavender Vellum',
    desc: 'Soft iris wash, cotton vellum, royal plum & plum gold',
    swatches: ['#e4dff0', '#faf8fd', '#5a3d8a', '#b0485e'],
  },
  {
    id: 'golden-amber',
    name: 'Golden Amber',
    desc: 'Honeyed rag paper, warm ivory, antique ochre & spruce',
    swatches: ['#eee3ca', '#fdfaf2', '#946212', '#2f6556'],
  },
  {
    id: 'rosewood-atelier',
    name: 'Rosewood Atelier',
    desc: 'Blush rose linen, alabaster paper, rosewood & sage',
    swatches: ['#eedfe3', '#fdf8f9', '#8f3452', '#3d6b59'],
  },
  {
    id: 'alpine-pine',
    name: 'Alpine Pine',
    desc: 'Cool birch mist, mountain cream, deep spruce & rust',
    swatches: ['#d4e3dc', '#f6faf7', '#1c5742', '#a84729'],
  },
  {
    id: 'indigo-inkwell',
    name: 'Indigo Inkwell',
    desc: 'Calligraphy rag paper, pearl folio, deep indigo & vermilion',
    swatches: ['#dce1f0', '#f8f9fd', '#2e3f8f', '#b43e2f'],
  },
  {
    id: 'obsidian-emerald',
    name: 'Obsidian Emerald',
    desc: 'Deep carbon charcoal, chalk text, vivid emerald & gold',
    swatches: ['#101816', '#182420', '#4cc38a', '#e09f56'],
    isDark: true,
  },
  {
    id: 'espresso-noir',
    name: 'Espresso Noir',
    desc: 'Dark roasted walnut, warm parchment ink & gilded caramel',
    swatches: ['#1c1613', '#271f1b', '#d99b52', '#df6d5b'],
    isDark: true,
  },
  {
    id: 'abyssal-cobalt',
    name: 'Abyssal Cobalt',
    desc: 'Deep ocean midnight, crisp silver text & luminous sky blue',
    swatches: ['#101827', '#182338', '#5fa8f5', '#eb7a67'],
    isDark: true,
  },
  {
    id: 'amethyst-dusk',
    name: 'Amethyst Dusk',
    desc: 'Twilight plum velvet, soft pearl ink & radiant orchid',
    swatches: ['#191424', '#231d33', '#b388eb', '#e58a7b'],
    isDark: true,
  },
  {
    id: 'copper-foundry',
    name: 'Copper Foundry',
    desc: 'Dark iron slate, warm cream ink & burnished copper',
    swatches: ['#191817', '#242220', '#df8552', '#64b89c'],
    isDark: true,
  },
];

const DARK_THEME_SET = new Set<ThemeId>(
  THEMES.filter((t) => t.isDark).map((t) => t.id)
);

export function isValidThemeId(id: string): id is ThemeId {
  return THEMES.some((t) => t.id === id);
}

export function isDarkTheme(id: ThemeId): boolean {
  return DARK_THEME_SET.has(id);
}

export function pickRandomTheme(exclude?: ThemeId): ThemeId {
  const pool = exclude ? THEMES.filter((t) => t.id !== exclude) : THEMES;
  const idx = Math.floor(Math.random() * pool.length);
  return (pool[idx] || THEMES[0]).id;
}

export function applyDocumentTheme(themeId: ThemeId): ThemeId {
  const chosen = THEMES.find((t) => t.id === themeId) || THEMES[0];
  if (typeof document !== 'undefined') {
    if (chosen.id === 'clinical-sage') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', chosen.id);
    }
    document.documentElement.setAttribute(
      'data-theme-mode',
      chosen.isDark ? 'dark' : 'light'
    );
  }
  return chosen.id;
}

export function applyTheme(
  themeId: ThemeId,
  getElementById: (id: string) => HTMLElement | null,
  onThemeApplied?: (themeId: ThemeId) => void
): ThemeId {
  const chosenId = applyDocumentTheme(themeId);
  const chosen = THEMES.find((t) => t.id === chosenId) || THEMES[0];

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
