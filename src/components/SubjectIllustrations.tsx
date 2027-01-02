import React from 'react';
import { SubjectId } from '../types';

export type SubjectVisualKind = SubjectId | 'petrobangla' | 'buet';

export interface SubjectVisualToken {
  stripClass: string;
  iconWrapClass: string;
  barClass: string;
  accentTextClass: string;
  borderHoverClass: string;
}

export const SUBJECT_VISUAL_THEME: Record<SubjectVisualKind, SubjectVisualToken> = {
  english: {
    stripClass: 'bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500',
    iconWrapClass: 'bg-sky-50 text-sky-700 border border-sky-200/80',
    barClass: 'bg-sky-500',
    accentTextClass: 'group-hover:text-sky-700',
    borderHoverClass: 'hover:border-sky-300',
  },
  bangla: {
    stripClass: 'bg-gradient-to-r from-rose-500 via-pink-500 to-orange-400',
    iconWrapClass: 'bg-rose-50 text-rose-700 border border-rose-200/80',
    barClass: 'bg-rose-500',
    accentTextClass: 'group-hover:text-rose-700',
    borderHoverClass: 'hover:border-rose-300',
  },
  math: {
    stripClass: 'bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500',
    iconWrapClass: 'bg-violet-50 text-violet-700 border border-violet-200/80',
    barClass: 'bg-violet-500',
    accentTextClass: 'group-hover:text-violet-700',
    borderHoverClass: 'hover:border-violet-300',
  },
  gk: {
    stripClass: 'bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500',
    iconWrapClass: 'bg-amber-50 text-amber-700 border border-amber-200/80',
    barClass: 'bg-amber-500',
    accentTextClass: 'group-hover:text-amber-700',
    borderHoverClass: 'hover:border-amber-300',
  },
  cse: {
    stripClass: 'bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500',
    iconWrapClass: 'bg-teal-50 text-teal-700 border border-teal-200/80',
    barClass: 'bg-teal-600',
    accentTextClass: 'group-hover:text-teal-700',
    borderHoverClass: 'hover:border-teal-300',
  },
  petrobangla: {
    stripClass: 'bg-gradient-to-r from-teal-600 via-cyan-500 to-emerald-500',
    iconWrapClass: 'bg-teal-50 text-teal-700 border border-teal-200/90',
    barClass: 'bg-teal-600',
    accentTextClass: 'group-hover:text-teal-700',
    borderHoverClass: 'hover:border-teal-400',
  },
  buet: {
    stripClass: 'bg-gradient-to-r from-indigo-600 via-blue-500 to-sky-500',
    iconWrapClass: 'bg-indigo-50 text-indigo-700 border border-indigo-200/90',
    barClass: 'bg-indigo-600',
    accentTextClass: 'group-hover:text-indigo-700',
    borderHoverClass: 'hover:border-indigo-400',
  },
};

/** 34x34 geometric open-book + compass star SVG brand logo */
export const BrandLogoSvg: React.FC<{ className?: string }> = ({ className = 'h-9 w-9' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="brandGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop stopColor="#0f766e" />
        <stop offset="1" stopColor="#0284c7" />
      </linearGradient>
    </defs>
    <rect width="36" height="36" rx="10" fill="url(#brandGrad)" />
    {/* Open book pages */}
    <path
      d="M9 13.5C9 12.67 9.67 12 10.5 12H15.5C16.88 12 18 13.12 18 14.5V25C18 23.9 17.1 23 16 23H10.5C9.67 23 9 22.33 9 21.5V13.5Z"
      fill="white"
      fillOpacity="0.92"
    />
    <path
      d="M27 13.5C27 12.67 26.33 12 25.5 12H20.5C19.12 12 18 13.12 18 14.5V25C18 23.9 18.9 23 20 23H25.5C26.33 23 27 22.33 27 21.5V13.5Z"
      fill="white"
      fillOpacity="0.72"
    />
    {/* Compass star accent */}
    <path
      d="M18 6.5L19.1 9.1L21.7 10.2L19.1 11.3L18 13.9L16.9 11.3L14.3 10.2L16.9 9.1L18 6.5Z"
      fill="#fcd34d"
    />
  </svg>
);

/** Subtle decorative vector grid + geometric orbits for the Home Hero Banner */
export const HomeHeroBackdropSvg: React.FC = () => (
  <svg
    viewBox="0 0 420 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="pointer-events-none select-none absolute -right-6 -top-4 h-[230px] w-[420px] opacity-60"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="heroGlow" cx="72%" cy="45%" r="55%">
        <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.16" />
        <stop offset="60%" stopColor="#0ea5e9" stopOpacity="0.06" />
        <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
      </radialGradient>
      <pattern id="heroDots" x="0" y="0" width="22" height="22" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.15" fill="currentColor" className="text-slate-300" />
      </pattern>
    </defs>
    <rect x="40" y="0" width="380" height="220" fill="url(#heroDots)" />
    <ellipse cx="315" cy="108" rx="155" ry="110" fill="url(#heroGlow)" />
    <circle
      cx="322"
      cy="108"
      r="68"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeDasharray="4 6"
      className="text-teal-400/50"
    />
    <circle
      cx="322"
      cy="108"
      r="102"
      stroke="currentColor"
      strokeWidth="1"
      className="text-sky-400/35"
    />
    {/* Subtle open-book / floating diamond accents */}
    <path
      d="M254 66l6-6 6 6-6 6-6-6Z"
      fill="currentColor"
      className="text-amber-400/60"
    />
    <circle cx="388" cy="60" r="4" fill="currentColor" className="text-violet-400/55" />
    <circle cx="272" cy="168" r="3.5" fill="currentColor" className="text-rose-400/50" />
  </svg>
);

/** Circular SVG progress ring with centered tabular percentage */
export const ProgressRingSvg: React.FC<{
  pct: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}> = ({ pct, size = 72, strokeWidth = 6, label }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="text-teal-600 transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-sm font-bold text-slate-900 tabular-nums leading-none">
          {clamped}%
        </span>
        {label && (
          <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </span>
        )}
      </div>
    </div>
  );
};

/** Thematic 44x44 rounded-xl SVG emblem for every Subject & Exam Hub card */
export const SubjectEmblemSvg: React.FC<{
  kind: SubjectVisualKind;
  sizeClass?: string;
}> = ({ kind, sizeClass = 'h-11 w-11' }) => {
  const token = SUBJECT_VISUAL_THEME[kind];

  return (
    <div
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-xl shadow-2xs ${token.iconWrapClass}`}
      aria-hidden="true"
    >
      {kind === 'english' && (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
          <line x1="16" y1="8" x2="2" y2="22" />
          <line x1="17.5" y1="15" x2="9" y2="15" />
        </svg>
      )}
      {kind === 'bangla' && (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Stylized lotus + classic Bangla letterform cadence */}
          <path d="M12 4c2.4 2.8 3.2 5.4 3.2 8 0 2.6-1.4 4.8-3.2 6-1.8-1.2-3.2-3.4-3.2-6 0-2.6.8-5.2 3.2-8Z" />
          <path d="M4.5 11.5c2.6-.2 5 1 6.5 3.3.5.8.8 1.6 1 2.7-3.4-.2-6.2-2.2-7.5-6Z" />
          <path d="M19.5 11.5c-2.6-.2-5 1-6.5 3.3-.5.8-.8 1.6-1 2.7 3.4-.2 6.2-2.2 7.5-6Z" />
          <path d="M6 20h12" />
        </svg>
      )}
      {kind === 'math' && (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="5.5" r="2" />
          <path d="M10.5 7.2 5.5 20" />
          <path d="M13.5 7.2 18.5 20" />
          <path d="M7.5 14.5a6.5 6.5 0 0 0 9 0" />
          <path d="M4 20h4M16 20h4" />
        </svg>
      )}
      {kind === 'gk' && (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <ellipse cx="12" cy="12" rx="4" ry="9" />
          <path d="M3.5 9h17M3.5 15h17" />
        </svg>
      )}
      {kind === 'cse' && (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="7" y="7" width="10" height="10" rx="2" />
          <path d="M10 10h4v4h-4z" />
          <path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4" />
        </svg>
      )}
      {kind === 'petrobangla' && (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2" />
        </svg>
      )}
      {kind === 'buet' && (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 2.5v2.4M12 19.1v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7" />
        </svg>
      )}
    </div>
  );
};

/** Smart 38x38 rounded-xl SVG badge for every Level 2 Section / Book card */
export const SectionEmblemSvg: React.FC<{
  partId: string;
  subject: SubjectId;
  sizeClass?: string;
}> = ({ partId, subject, sizeClass = 'h-10 w-10' }) => {
  const id = partId.toLowerCase();

  let wrapClass = SUBJECT_VISUAL_THEME[subject].iconWrapClass;
  let glyph: React.ReactNode;

  if (id.includes('prediction') || id.includes('current')) {
    wrapClass = 'bg-amber-50 text-amber-700 border border-amber-200/80';
    glyph = (
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
      </svg>
    );
  } else if (id.includes('literature')) {
    wrapClass = 'bg-sky-50 text-sky-700 border border-sky-200/80';
    glyph = (
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        <path d="M9 7h7M9 11h5" />
      </svg>
    );
  } else if (id.includes('idiom') || id.includes('preposition')) {
    wrapClass = 'bg-indigo-50 text-indigo-700 border border-indigo-200/80';
    glyph = (
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3v18M3 12h18" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="12" cy="12" r="9" />
      </svg>
    );
  } else if (id.includes('vocab') || id.includes('wordsmart')) {
    wrapClass = 'bg-emerald-50 text-emerald-700 border border-emerald-200/80';
    glyph = (
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="m5 8 6 6" />
        <path d="m4 14 6-6 2-3" />
        <path d="M2 5h12M7 2h1" />
        <path d="m22 22-5-10-5 10" />
        <path d="M14 18h6" />
      </svg>
    );
  } else if (id.includes('analysis') || id.includes('vs-iba') || id.includes('guide')) {
    wrapClass = 'bg-violet-50 text-violet-700 border border-violet-200/80';
    glyph = (
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3v18h18" />
        <path d="M7 16v-5M12 16V8M17 16v-3" />
      </svg>
    );
  } else if (id.includes('intl') || id.includes('mp3')) {
    wrapClass = 'bg-sky-50 text-sky-700 border border-sky-200/80';
    glyph = (
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M3.6 9h16.8M3.6 15h16.8" />
        <ellipse cx="12" cy="12" rx="3.8" ry="9" />
      </svg>
    );
  } else if (id.includes('petrobangla')) {
    wrapClass = 'bg-teal-50 text-teal-700 border border-teal-200/80';
    glyph = (
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2" />
      </svg>
    );
  } else if (id.includes('buet')) {
    wrapClass = 'bg-indigo-50 text-indigo-700 border border-indigo-200/80';
    glyph = (
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3v2M12 19v2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4 7 17M17 7l1.4-1.4" />
      </svg>
    );
  } else if (id.includes('dsa') || id.includes('software') || id.includes('cse')) {
    wrapClass = 'bg-teal-50 text-teal-700 border border-teal-200/80';
    glyph = (
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
        <line x1="14" y1="4" x2="10" y2="20" />
      </svg>
    );
  } else if (id.includes('bma') || id.includes('george') || id.includes('bcs')) {
    wrapClass = 'bg-amber-50 text-amber-700 border border-amber-200/80';
    glyph = (
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2 15 8.5l7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.1l1.5-7L2 9.3l7-.8Z" />
      </svg>
    );
  } else if (id.includes('class9') || id.includes('agradoot')) {
    wrapClass = 'bg-rose-50 text-rose-700 border border-rose-200/80';
    glyph = (
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" />
        <path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" />
      </svg>
    );
  } else {
    glyph = (
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2 2 7l10 5 10-5-10-5z" />
        <path d="m2 12 10 5 10-5" />
        <path d="m2 17 10 5 10-5" />
      </svg>
    );
  }

  return (
    <div
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-xl shadow-2xs ${wrapClass}`}
      aria-hidden="true"
    >
      {glyph}
    </div>
  );
};
