import type { GameTheme, NutColorId, ThemeId } from '../types/game';

export interface NutColorVisual {
  id: NutColorId;
  label: string;
  base: string;
  highlight: string;
  shadow: string;
  symbol: string;
}

/**
 * High-contrast, vibrant nut palette with subtle geometric symbols
 * for effortless colorblind accessibility and crisp visibility on budget LCD screens.
 */
export const NUT_COLORS: Record<NutColorId, NutColorVisual> = {
  coral: {
    id: 'coral',
    label: 'Ruby Red',
    base: '#FF4D6D',
    highlight: '#FF8FA3',
    shadow: '#B5173B',
    symbol: '●',
  },
  cyan: {
    id: 'cyan',
    label: 'Sky Cyan',
    base: '#00C2FF',
    highlight: '#7CE4FF',
    shadow: '#0077B6',
    symbol: '◆',
  },
  amber: {
    id: 'amber',
    label: 'Sun Gold',
    base: '#FFB703',
    highlight: '#FFE066',
    shadow: '#C97A00',
    symbol: '★',
  },
  emerald: {
    id: 'emerald',
    label: 'Mint Green',
    base: '#06D6A0',
    highlight: '#6BF0C9',
    shadow: '#048A65',
    symbol: '▲',
  },
  violet: {
    id: 'violet',
    label: 'Electric Violet',
    base: '#9B5DE5',
    highlight: '#C79BFF',
    shadow: '#5E2B97',
    symbol: '■',
  },
  rose: {
    id: 'rose',
    label: 'Bubblegum',
    base: '#F15BB5',
    highlight: '#FF9CE0',
    shadow: '#A32271',
    symbol: '✦',
  },
  indigo: {
    id: 'indigo',
    label: 'Cobalt Blue',
    base: '#4361EE',
    highlight: '#829BFF',
    shadow: '#24369E',
    symbol: '⬡',
  },
  lime: {
    id: 'lime',
    label: 'Neon Lime',
    base: '#8AC926',
    highlight: '#BFE86B',
    shadow: '#558210',
    symbol: '✚',
  },
  orange: {
    id: 'orange',
    label: 'Tangerine',
    base: '#FB5607',
    highlight: '#FF9666',
    shadow: '#A83200',
    symbol: '◉',
  },
};

export const ALL_NUT_COLOR_IDS: NutColorId[] = [
  'coral',
  'cyan',
  'amber',
  'emerald',
  'violet',
  'rose',
  'indigo',
  'lime',
  'orange',
];

export const GAME_THEMES: Record<ThemeId, GameTheme> = {
  workshop: {
    id: 'workshop',
    name: 'Classic Workshop',
    description: 'Clean steel bolts on midnight slate',
    price: 0,
    bgGradient: 'linear-gradient(180deg, #0B1021 0%, #16203C 55%, #0F172A 100%)',
    cardBg: 'rgba(255, 255, 255, 0.07)',
    boltMetal: '#94A3B8',
    boltCap: '#E2E8F0',
    accent: '#38BDF8',
    previewColors: ['#0F172A', '#38BDF8', '#94A3B8'],
  },
  neon: {
    id: 'neon',
    name: 'Neon Cyber',
    description: 'Glowing cyberpunk grid & chrome rods',
    price: 200,
    bgGradient: 'linear-gradient(180deg, #0D0221 0%, #1E0B4B 55%, #12062E 100%)',
    cardBg: 'rgba(168, 85, 247, 0.14)',
    boltMetal: '#C084FC',
    boltCap: '#22D3EE',
    accent: '#F472B6',
    previewColors: ['#1E0B4B', '#F472B6', '#22D3EE'],
  },
  pastel: {
    id: 'pastel',
    name: 'Candy Twilight',
    description: 'Warm berry dusk with satin brass bolts',
    price: 350,
    bgGradient: 'linear-gradient(180deg, #2B1037 0%, #4A1942 55%, #2D142C 100%)',
    cardBg: 'rgba(255, 182, 217, 0.12)',
    boltMetal: '#FDE68A',
    boltCap: '#FCA5A5',
    accent: '#FB7185',
    previewColors: ['#4A1942', '#FB7185', '#FDE68A'],
  },
  ocean: {
    id: 'ocean',
    name: 'Ocean Pearl',
    description: 'Deep reef blue & polished titanium',
    price: 500,
    bgGradient: 'linear-gradient(180deg, #04243B 0%, #0A4158 55%, #05263B 100%)',
    cardBg: 'rgba(56, 189, 248, 0.12)',
    boltMetal: '#7DD3FC',
    boltCap: '#E0F2FE',
    accent: '#2DD4BF',
    previewColors: ['#0A4158', '#2DD4BF', '#7DD3FC'],
  },
  royal: {
    id: 'royal',
    name: 'Royal Gold',
    description: 'Velvet obsidian with 24K gold hardware',
    price: 800,
    bgGradient: 'linear-gradient(180deg, #17120B 0%, #2C2111 55%, #140F08 100%)',
    cardBg: 'rgba(251, 191, 36, 0.1)',
    boltMetal: '#FBBF24',
    boltCap: '#FEF08A',
    accent: '#F59E0B',
    previewColors: ['#2C2111', '#FBBF24', '#FEF08A'],
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Vault',
    description: 'Lush forest glass & brushed platinum',
    price: 1000,
    bgGradient: 'linear-gradient(180deg, #052218 0%, #0A3D2C 55%, #041D14 100%)',
    cardBg: 'rgba(52, 211, 153, 0.12)',
    boltMetal: '#6EE7B7',
    boltCap: '#D1FAE5',
    accent: '#10B981',
    previewColors: ['#0A3D2C', '#10B981', '#6EE7B7'],
  },
};
