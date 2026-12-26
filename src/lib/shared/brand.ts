export const BRAND_MARK = {
  viewBox: '0 0 160 200',
  width: 160,
  height: 200,
  pin: 'M80,169 C60,149 20,109 20,64 A60,60 0 0 1 140,64 C140,109 100,149 80,169 Z',
  disc: { cx: 80, cy: 59, r: 40 },
  buildingLeft: 'M80,28 L60,48 L60,104 L80,104 Z',
  buildingRight: 'M80,28 L100,48 L100,104 L80,104 Z',
  shadow: { cx: 80, cy: 182, rx: 28, ry: 8 },
} as const;

export interface BrandColors {
  pinTop: string;
  pinBottom: string;
  disc: string;
  buildingLight: string;
  buildingShade: string;
  shadow: string;
  shadowOpacity: number;
  wordmark: string;
}

export const BRAND_COLORS = {
  light: {
    pinTop: '#8B5CF6',
    pinBottom: '#6D28D9',
    disc: '#3B1590',
    buildingLight: '#EDE5FF',
    buildingShade: '#C3A9FD',
    shadow: '#B9A5E8',
    shadowOpacity: 0.7,
    wordmark: '#3B1590',
  },
  dark: {
    pinTop: '#A78BFA',
    pinBottom: '#7C3AED',
    disc: '#2E1065',
    buildingLight: '#F5F1FF',
    buildingShade: '#C3A9FD',
    shadow: '#7C3AED',
    shadowOpacity: 0.45,
    wordmark: '#F4F2FA',
  },
} as const satisfies Record<'light' | 'dark', BrandColors>;

export const SPLASH_TIMELINE = {
  drop: { delay: 100, duration: 950 },
  shadow: { delay: 550, duration: 600 },
  ring: { delay: 750, duration: 1200 },
  disc: { delay: 850, duration: 500 },
  building: { delay: 1200, duration: 700 },
  wordmark: { delay: 1600, duration: 800 },
  shade: { delay: 1750, duration: 500 },
  total: 2600,
} as const;
