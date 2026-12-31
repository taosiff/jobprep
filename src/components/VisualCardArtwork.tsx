import React from 'react';
import { VisualStudyCard } from '../types';

interface VisualCardArtworkProps {
  card: VisualStudyCard;
  isIdiom: boolean;
  compact?: boolean;
}

type PrepVisualKey =
  | 'in'
  | 'into'
  | 'out'
  | 'from'
  | 'to'
  | 'on'
  | 'over'
  | 'under'
  | 'with'
  | 'by'
  | 'at'
  | 'for'
  | 'of'
  | 'against'
  | 'between'
  | 'through'
  | 'about'
  | 'after'
  | 'default';

function detectPrepKey(prep?: string): PrepVisualKey {
  if (!prep) return 'default';
  const first = prep
    .toLowerCase()
    .split(/[,/|\s]+/)
    .find(Boolean);
  switch (first) {
    case 'in':
    case 'within':
      return 'in';
    case 'into':
      return 'into';
    case 'out':
    case 'off':
    case 'away':
      return 'out';
    case 'from':
      return 'from';
    case 'to':
    case 'towards':
    case 'toward':
      return 'to';
    case 'on':
    case 'upon':
      return 'on';
    case 'over':
    case 'above':
      return 'over';
    case 'under':
    case 'beneath':
    case 'below':
      return 'under';
    case 'with':
      return 'with';
    case 'by':
    case 'near':
    case 'beside':
      return 'by';
    case 'at':
      return 'at';
    case 'for':
      return 'for';
    case 'of':
      return 'of';
    case 'against':
      return 'against';
    case 'between':
    case 'among':
      return 'between';
    case 'through':
    case 'across':
      return 'through';
    case 'about':
    case 'around':
      return 'about';
    case 'after':
      return 'after';
    default:
      return 'default';
  }
}

function getPrepositionPalette(key: PrepVisualKey) {
  switch (key) {
    case 'in':
    case 'into':
      return { bg: 'from-sky-50 to-indigo-50', border: 'border-sky-200/80', accent: '#0284c7', soft: '#bae6fd', label: 'INSIDE / ENTER' };
    case 'from':
    case 'out':
      return { bg: 'from-rose-50 to-amber-50', border: 'border-rose-200/80', accent: '#e11d48', soft: '#fecdd3', label: 'AWAY / SEPARATE' };
    case 'to':
    case 'for':
      return { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200/80', accent: '#059669', soft: '#a7f3d0', label: 'TARGET / DIRECTION' };
    case 'on':
    case 'over':
      return { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200/80', accent: '#d97706', soft: '#fde68a', label: 'SURFACE / ABOVE' };
    case 'under':
      return { bg: 'from-slate-50 to-cyan-50', border: 'border-cyan-200/80', accent: '#0891b2', soft: '#a5f3fc', label: 'BELOW / COVERED' };
    case 'with':
    case 'by':
      return { bg: 'from-violet-50 to-fuchsia-50', border: 'border-violet-200/80', accent: '#7c3aed', soft: '#ddd6fe', label: 'TOGETHER / LINKED' };
    case 'at':
      return { bg: 'from-teal-50 to-emerald-50', border: 'border-teal-200/80', accent: '#0d9488', soft: '#99f6e4', label: 'EXACT POINT' };
    case 'against':
      return { bg: 'from-orange-50 to-rose-50', border: 'border-orange-200/80', accent: '#ea580c', soft: '#fed7aa', label: 'OPPOSING / PUSH' };
    case 'between':
    case 'through':
      return { bg: 'from-indigo-50 to-sky-50', border: 'border-indigo-200/80', accent: '#4f46e5', soft: '#c7d2fe', label: 'MIDDLE / ACROSS' };
    default:
      return { bg: 'from-indigo-50 to-teal-50', border: 'border-indigo-200/80', accent: '#4338ca', soft: '#c7d2fe', label: 'PREPOSITION LINK' };
  }
}

function getIdiomTheme(category?: string) {
  const c = (category ?? '').toLowerCase();
  if (c.includes('aviation') || c.includes('aircraft')) {
    return { bg: 'from-sky-50 via-cyan-50 to-indigo-50', border: 'border-sky-200/80', accent: '#0284c7', soft: '#bae6fd', motif: 'clouds' as const };
  }
  if (c.includes('nautical')) {
    return { bg: 'from-cyan-50 via-teal-50 to-sky-50', border: 'border-cyan-200/80', accent: '#0891b2', soft: '#a5f3fc', motif: 'waves' as const };
  }
  if (c.includes('gambling') || c.includes('money') || c.includes('business')) {
    return { bg: 'from-emerald-50 via-teal-50 to-amber-50', border: 'border-emerald-200/80', accent: '#059669', soft: '#a7f3d0', motif: 'coins' as const };
  }
  if (c.includes('hunting') || c.includes('military') || c.includes('gun')) {
    return { bg: 'from-amber-50 via-orange-50 to-rose-50', border: 'border-amber-200/80', accent: '#d97706', soft: '#fde68a', motif: 'target' as const };
  }
  if (c.includes('sport') || c.includes('game')) {
    return { bg: 'from-lime-50 via-emerald-50 to-teal-50', border: 'border-lime-200/80', accent: '#16a34a', soft: '#bbf7d0', motif: 'target' as const };
  }
  if (c.includes('religion') || c.includes('stor') || c.includes('event')) {
    return { bg: 'from-violet-50 via-purple-50 to-amber-50', border: 'border-violet-200/80', accent: '#7c3aed', soft: '#ddd6fe', motif: 'spark' as const };
  }
  return { bg: 'from-amber-50 via-rose-50/40 to-sky-50', border: 'border-amber-200/80', accent: '#ea580c', soft: '#fed7aa', motif: 'spark' as const };
}

const PrepositionSvg: React.FC<{ visualKey: PrepVisualKey; accent: string; soft: string; prepLabel: string }> = ({
  visualKey,
  accent,
  soft,
  prepLabel,
}) => {
  return (
    <svg viewBox="0 0 180 68" className="h-full w-full" aria-hidden="true">
      <defs>
        <marker id={`arr-${visualKey}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 0 1 L 8 5 L 0 9 z" fill={accent} />
        </marker>
      </defs>

      {(visualKey === 'in' || visualKey === 'into') && (
        <>
          <rect x="64" y="16" width="54" height="38" rx="8" fill="#ffffff" stroke={accent} strokeWidth="2.5" strokeDasharray={visualKey === 'into' ? '5 3' : undefined} />
          <circle cx="91" cy="35" r="10" fill={accent} />
          {visualKey === 'into' && (
            <path d="M 18 35 Q 40 20 68 35" fill="none" stroke={accent} strokeWidth="2.8" markerEnd={`url(#arr-${visualKey})`} />
          )}
          {visualKey === 'in' && (
            <circle cx="91" cy="35" r="17" fill="none" stroke={soft} strokeWidth="3" />
          )}
        </>
      )}

      {(visualKey === 'from' || visualKey === 'out') && (
        <>
          <rect x="24" y="18" width="46" height="34" rx="7" fill={soft} stroke={accent} strokeWidth="2.2" />
          <path d="M 74 35 L 138 35" fill="none" stroke={accent} strokeWidth="3" markerEnd={`url(#arr-${visualKey})`} />
          <circle cx="148" cy="35" r="10" fill={accent} />
        </>
      )}

      {(visualKey === 'to' || visualKey === 'for') && (
        <>
          <circle cx="30" cy="35" r="8" fill={soft} stroke={accent} strokeWidth="2" />
          <path d="M 42 35 L 122 35" fill="none" stroke={accent} strokeWidth="3" markerEnd={`url(#arr-${visualKey})`} />
          <circle cx="142" cy="35" r="14" fill="#fff" stroke={accent} strokeWidth="2.5" />
          <circle cx="142" cy="35" r="7" fill={accent} />
        </>
      )}

      {(visualKey === 'on' || visualKey === 'over') && (
        <>
          <rect x="44" y="39" width="92" height="16" rx="5" fill={soft} stroke={accent} strokeWidth="2" />
          {visualKey === 'on' ? (
            <circle cx="90" cy="27" r="11" fill={accent} />
          ) : (
            <>
              <path d="M 32 34 Q 90 -2 146 31" fill="none" stroke={accent} strokeWidth="2.8" strokeDasharray="5 3" markerEnd={`url(#arr-${visualKey})`} />
              <circle cx="90" cy="14" r="7" fill={accent} />
            </>
          )}
        </>
      )}

      {visualKey === 'under' && (
        <>
          <rect x="40" y="16" width="100" height="15" rx="5" fill={soft} stroke={accent} strokeWidth="2" />
          <circle cx="90" cy="46" r="10" fill={accent} />
          <path d="M 60 46 L 76 46 M 104 46 L 120 46" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        </>
      )}

      {(visualKey === 'with' || visualKey === 'by') && (
        <>
          <circle cx="62" cy="35" r="12" fill={soft} stroke={accent} strokeWidth="2.2" />
          <circle cx="118" cy="35" r="12" fill={accent} />
          {visualKey === 'with' ? (
            <path d="M 74 35 L 106 35" stroke={accent} strokeWidth="4" strokeLinecap="round" />
          ) : (
            <path d="M 78 35 L 102 35" stroke={accent} strokeWidth="2" strokeDasharray="4 4" />
          )}
        </>
      )}

      {visualKey === 'at' && (
        <>
          <circle cx="90" cy="34" r="21" fill={soft} opacity="0.7" />
          <circle cx="90" cy="34" r="13" fill="#fff" stroke={accent} strokeWidth="2.5" />
          <circle cx="90" cy="34" r="6" fill={accent} />
        </>
      )}

      {visualKey === 'against' && (
        <>
          <rect x="116" y="12" width="14" height="44" rx="4" fill={soft} stroke={accent} strokeWidth="2.2" />
          <circle cx="72" cy="34" r="11" fill={accent} />
          <path d="M 85 34 L 111 34" stroke={accent} strokeWidth="3" markerEnd={`url(#arr-${visualKey})`} />
        </>
      )}

      {(visualKey === 'between' || visualKey === 'through') && (
        <>
          <rect x="40" y="15" width="22" height="38" rx="6" fill={soft} stroke={accent} strokeWidth="2" />
          <rect x="118" y="15" width="22" height="38" rx="6" fill={soft} stroke={accent} strokeWidth="2" />
          {visualKey === 'between' ? (
            <circle cx="90" cy="34" r="11" fill={accent} />
          ) : (
            <path d="M 24 34 L 154 34" stroke={accent} strokeWidth="3" strokeDasharray="5 3" markerEnd={`url(#arr-${visualKey})`} />
          )}
        </>
      )}

      {(visualKey === 'about' || visualKey === 'after' || visualKey === 'of' || visualKey === 'default') && (
        <>
          <circle cx="74" cy="34" r="14" fill={soft} stroke={accent} strokeWidth="2.2" />
          <circle cx="110" cy="34" r="10" fill={accent} />
          <path d="M 52 18 Q 90 2 128 18" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="4 3" markerEnd={`url(#arr-${visualKey})`} />
        </>
      )}

      <rect x="6" y="48" width={Math.min(72, Math.max(30, prepLabel.length * 7 + 16))} height="15" rx="7.5" fill={accent} />
      <text x="14" y="59" fontSize="9" fontWeight="700" fill="#ffffff" fontFamily="system-ui, sans-serif">
        {prepLabel.slice(0, 10)}
      </text>
    </svg>
  );
};

export const VisualCardArtwork: React.FC<VisualCardArtworkProps> = ({
  card,
  isIdiom,
  compact = false,
}) => {
  if (isIdiom) {
    const theme = getIdiomTheme(card.category);
    return (
      <div
        className={`relative flex items-center justify-between gap-3 overflow-hidden rounded-xl border bg-gradient-to-r px-3.5 ${
          compact ? 'py-2' : 'py-3'
        } ${theme.bg} ${theme.border}`}
      >
        {/* Subtle decorative background motif */}
        <svg
          viewBox="0 0 180 60"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
          preserveAspectRatio="xMaxYMid slice"
          aria-hidden="true"
        >
          {theme.motif === 'waves' && (
            <path d="M0 44 Q25 30 50 44 T100 44 T150 44 T200 44 V60 H0 Z" fill={theme.soft} />
          )}
          {theme.motif === 'clouds' && (
            <>
              <circle cx="135" cy="18" r="14" fill="#fff" />
              <circle cx="152" cy="20" r="18" fill="#fff" />
              <circle cx="168" cy="24" r="12" fill="#fff" />
            </>
          )}
          {theme.motif === 'coins' && (
            <>
              <circle cx="145" cy="22" r="14" fill={theme.soft} />
              <circle cx="162" cy="36" r="10" fill={theme.soft} />
            </>
          )}
          {theme.motif === 'target' && (
            <>
              <circle cx="152" cy="30" r="22" fill="none" stroke={theme.soft} strokeWidth="5" />
              <circle cx="152" cy="30" r="11" fill={theme.soft} />
            </>
          )}
          {theme.motif === 'spark' && (
            <>
              <circle cx="150" cy="16" r="16" fill={theme.soft} />
              <circle cx="126" cy="46" r="8" fill={theme.soft} />
            </>
          )}
        </svg>

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/90 text-2xl shadow-2xs ring-1 ring-slate-200/70">
            <span role="img" aria-label={card.term}>
              {card.visualSceneIcon || '💡'}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: theme.accent }}>
              {card.category || 'Idiom Scene'}
            </p>
            <p className="truncate text-xs font-medium text-slate-700">
              {card.memoryPicture}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const prepKey = detectPrepKey(card.prepositionHighlight);
  const pal = getPrepositionPalette(prepKey);
  const firstPrep = (card.prepositionHighlight ?? 'link').split(/[,/|]/)[0].trim();

  return (
    <div
      className={`relative flex items-center justify-between gap-2 overflow-hidden rounded-xl border bg-gradient-to-r px-3 ${
        compact ? 'h-16' : 'h-20'
      } ${pal.bg} ${pal.border}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/90 text-xl shadow-2xs ring-1 ring-slate-200/70">
          <span role="img" aria-label={card.term}>
            {card.visualSceneIcon || '🧭'}
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: pal.accent }}>
            {pal.label}
          </p>
          <p className="truncate text-xs font-semibold text-slate-700">
            {card.term}
          </p>
        </div>
      </div>

      <div className="h-full w-32 shrink-0 py-1">
        <PrepositionSvg
          visualKey={prepKey}
          accent={pal.accent}
          soft={pal.soft}
          prepLabel={firstPrep}
        />
      </div>
    </div>
  );
};
