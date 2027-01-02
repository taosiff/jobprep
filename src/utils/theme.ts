export type StudyTheme = 'paper' | 'sepia' | 'night';

export interface ThemeOption {
  id: StudyTheme;
  label: string;
  description: string;
  swatch: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'paper',
    label: 'Paper',
    description: 'Soft ivory-white daylight canvas',
    swatch: '#f6f8fb',
  },
  {
    id: 'sepia',
    label: 'Sepia',
    description: 'Warm eye-care parchment for reading',
    swatch: '#f2e8d5',
  },
  {
    id: 'night',
    label: 'Night',
    description: 'Calm midnight slate for low light',
    swatch: '#0f172a',
  },
];

const THEME_STORAGE_KEY = 'jobprep_study_theme_v1';

export function loadTheme(): StudyTheme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'paper' || saved === 'sepia' || saved === 'night') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'paper';
}

export function applyTheme(theme: StudyTheme): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme;
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore storage errors
  }
}
