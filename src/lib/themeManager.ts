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
  {
    id: 'verdigris-patina',
    name: 'Verdigris Patina',
    desc: 'Oxidized sea-green wash, ivory paper & aged copper',
    swatches: ['#d3e5e0', '#f7fbf9', '#1e6e62', '#b3552d'],
  },
  {
    id: 'sakura-washi',
    name: 'Sakura Washi',
    desc: 'Soft blossom wash, warm rice paper, plum & crimson',
    swatches: ['#f2dfe5', '#fdf9fa', '#99345a', '#4a5a85'],
  },
  {
    id: 'sunlit-olive',
    name: 'Sunlit Olive',
    desc: 'Mediterranean linen, warm cream, olive grove & ochre',
    swatches: ['#e6e5d0', '#fbfaf3', '#5c6b22', '#ad5b26'],
  },
  {
    id: 'glacier-mint',
    name: 'Glacier Mint',
    desc: 'Crisp arctic mint, bright paper, sea teal & coral',
    swatches: ['#d3ebe6', '#f6fcfb', '#0f6b64', '#bf4838'],
  },
  {
    id: 'tuscan-linen',
    name: 'Tuscan Linen',
    desc: 'Sun-baked limestone, cream folio, burnt umber & sage',
    swatches: ['#ece1d5', '#fcf9f5', '#874627', '#3f6b56'],
  },
  {
    id: 'royal-sapphire',
    name: 'Royal Sapphire',
    desc: 'Porcelain mist, bright snow paper, jewel sapphire & gold',
    swatches: ['#d9e2f2', '#f8fafe', '#1d4499', '#996a18'],
  },
  {
    id: 'spiced-saffron',
    name: 'Spiced Saffron',
    desc: 'Warm marigold paper, cream ink, saffron spice & teal',
    swatches: ['#f2e4c7', '#fdfaf1', '#a65c12', '#1d6968'],
  },
  {
    id: 'plum-folio',
    name: 'Plum Folio',
    desc: 'Soft mauve linen, alabaster folio, damson plum & bronze',
    swatches: ['#e8dde9', '#fbf8fc', '#6b2d6e', '#996221'],
  },
  {
    id: 'eucalyptus-mist',
    name: 'Eucalyptus Mist',
    desc: 'Silvery sage mist, crisp paper, deep eucalyptus & clay',
    swatches: ['#d8e3df', '#f7faf9', '#2b5f58', '#a84b36'],
  },
  {
    id: 'cedar-library',
    name: 'Cedar Library',
    desc: 'Warm cedar wash, antique rag paper, mahogany & forest',
    swatches: ['#e8dcd2', '#fbf8f4', '#783c24', '#2e5e46'],
  },
  {
    id: 'arctic-silver',
    name: 'Arctic Silver',
    desc: 'Minimal neutral silver, bright white, graphite & cobalt',
    swatches: ['#e2e6ea', '#fafbfc', '#2f455c', '#b34334'],
  },
  {
    id: 'coral-sand',
    name: 'Coral Sand',
    desc: 'Warm shell ivory, sunlit sand, coastal coral & sea teal',
    swatches: ['#f2e2dc', '#fdf9f7', '#b54634', '#1d6a6e'],
  },
  {
    id: 'moss-botanical',
    name: 'Moss Botanical',
    desc: 'Woodland wash, cream herbarium, velvet moss & amber',
    swatches: ['#dbe3d3', '#f9faf4', '#385e2b', '#9c621c'],
  },
  {
    id: 'crimson-velvet',
    name: 'Crimson Velvet',
    desc: 'Deep merlot noir, warm cream ink, ruby rose & gold',
    swatches: ['#1e1216', '#2b1920', '#e06b82', '#deb062'],
    isDark: true,
  },
  {
    id: 'arctic-midnight',
    name: 'Arctic Midnight',
    desc: 'Glacial dark steel, frost white ink & luminous ice cyan',
    swatches: ['#101b22', '#172730', '#58c4dc', '#e6846e'],
    isDark: true,
  },
  {
    id: 'jade-temple',
    name: 'Jade Temple',
    desc: 'Deep lacquer charcoal, silk cream & imperial jade green',
    swatches: ['#101c1a', '#182a27', '#44c4a1', '#e09a56'],
    isDark: true,
  },
  {
    id: 'volcanic-ash',
    name: 'Volcanic Ash',
    desc: 'Basalt slate night, crisp chalk ink & ember tangerine',
    swatches: ['#171618', '#232124', '#eb7c49', '#67b89f'],
    isDark: true,
  },
  {
    id: 'nordic-spruce',
    name: 'Nordic Spruce',
    desc: 'Deep boreal forest night, birch ink & luminous pine',
    swatches: ['#111b17', '#1a2922', '#64c28f', '#df9b5a'],
    isDark: true,
  },
  {
    id: 'royal-obsidian',
    name: 'Royal Obsidian',
    desc: 'Midnight sapphire noir, pearl ink & gilded antique gold',
    swatches: ['#111524', '#1a2036', '#e0b354', '#72a8f0'],
    isDark: true,
  },
  {
    id: 'sepia-darkroom',
    name: 'Sepia Darkroom',
    desc: 'Warm film darkroom, parchment cream & amber safelight',
    swatches: ['#1c1814', '#29231d', '#d9a452', '#d9715b'],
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
