import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  Calculator,
  Check,
  Copy,
  Lightbulb,
  Sparkles,
} from 'lucide-react';

function renderInline(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push(
        <strong
          key={key++}
          className="font-semibold text-slate-950 decoration-teal-400/50 underline-offset-2"
        >
          {renderInline(raw.slice(2, -2))}
        </strong>
      );
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push(
        <code
          key={key++}
          className="rounded-md bg-slate-900/6 border border-slate-200 px-1.5 py-0.5 font-mono text-[12px] font-medium text-teal-900"
        >
          {raw.slice(1, -1)}
        </code>
      );
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push(
        <em key={key++} className="italic text-slate-600">
          {raw.slice(1, -1)}
        </em>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

function isTableSeparator(line: string): boolean {
  const t = line.trim();
  return t.startsWith('|') && /^\|[\s:|-]+\|?$/.test(t);
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

const CodeBlockCard: React.FC<{ lang: string; code: string }> = ({ lang, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0F172A] shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-3.5 py-1.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {lang && lang !== 'text' ? lang : 'Diagram / Pseudocode'}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[10px] font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs text-sky-100 leading-relaxed whitespace-pre">
        {code}
      </pre>
    </div>
  );
};

const FlowDiagramCard: React.FC<{ raw: string }> = ({ raw }) => {
  const rows = raw
    .split('\n')
    .map((r) => r.trim())
    .filter(Boolean)
    .flatMap((line) => line.split(/\s*\|\s*/).map((seg) => seg.trim()))
    .filter(Boolean);

  return (
    <div className="rounded-xl border border-indigo-200/80 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-4 shadow-sm space-y-2.5">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
        <Sparkles className="h-3 w-3 text-teal-300" />
        Visual Pipeline / Flow
      </div>
      <div className="space-y-2.5">
        {rows.map((row, rIdx) => {
          const steps = row
            .split(/\s*(?:->|→|⇒)\s*/)
            .map((s) => s.trim())
            .filter(Boolean);
          return (
            <div key={rIdx} className="flex flex-wrap items-center gap-2">
              {steps.map((step, sIdx) => (
                <React.Fragment key={sIdx}>
                  <div className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 backdrop-blur-xs px-3 py-2 text-xs font-medium text-white shadow-2xs">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-teal-400/25 font-mono text-[10px] font-bold text-teal-200 border border-teal-300/30">
                      {sIdx + 1}
                    </span>
                    <span className="leading-snug">{step}</span>
                  </div>
                  {sIdx < steps.length - 1 && (
                    <ArrowRight className="h-4 w-4 shrink-0 text-teal-300/90" />
                  )}
                </React.Fragment>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};

function renderBlocks(content: string): React.ReactNode[] {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Horizontal rule divider
    if (/^-{3,}$/.test(trimmed)) {
      blocks.push(<hr key={key++} className="border-slate-200/80 my-2" />);
      i++;
      continue;
    }

    // Callout blockquotes: > [!TRAP], > [!FORMULA], > [!TIP], or plain >
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      const first = quoteLines[0] ?? '';
      let kind: 'trap' | 'formula' | 'tip' = 'tip';
      let bodyLines = quoteLines;
      if (/^\[!TRAP\]/i.test(first)) {
        kind = 'trap';
        const rest = first.replace(/^\[!TRAP\]\s*/i, '').trim();
        bodyLines = rest ? [rest, ...quoteLines.slice(1)] : quoteLines.slice(1);
      } else if (/^\[!FORMULA\]/i.test(first)) {
        kind = 'formula';
        const rest = first.replace(/^\[!FORMULA\]\s*/i, '').trim();
        bodyLines = rest ? [rest, ...quoteLines.slice(1)] : quoteLines.slice(1);
      } else if (/^\[!TIP\]/i.test(first)) {
        kind = 'tip';
        const rest = first.replace(/^\[!TIP\]\s*/i, '').trim();
        bodyLines = rest ? [rest, ...quoteLines.slice(1)] : quoteLines.slice(1);
      }

      const styles = {
        trap: {
          wrap: 'border-rose-200/90 bg-gradient-to-r from-rose-50 via-amber-50/50 to-white text-rose-950',
          iconWrap: 'bg-rose-600 text-white',
          label: 'Exam Trap Alert',
          labelCls: 'text-rose-800',
          Icon: AlertTriangle,
        },
        formula: {
          wrap: 'border-violet-200/90 bg-gradient-to-r from-violet-50 via-indigo-50/40 to-white text-violet-950',
          iconWrap: 'bg-violet-600 text-white',
          label: 'Key Formula & Shortcut',
          labelCls: 'text-violet-800',
          Icon: Calculator,
        },
        tip: {
          wrap: 'border-emerald-200/90 bg-gradient-to-r from-emerald-50 via-teal-50/40 to-white text-emerald-950',
          iconWrap: 'bg-emerald-600 text-white',
          label: 'Pro Tip / Examiner Insight',
          labelCls: 'text-emerald-800',
          Icon: Sparkles,
        },
      }[kind];

      const Icon = styles.Icon;
      blocks.push(
        <div
          key={key++}
          className={`rounded-xl border px-4 py-3.5 shadow-2xs space-y-1.5 ${styles.wrap}`}
        >
          <div className="flex items-center gap-2">
            <span className={`inline-flex h-5 w-5 items-center justify-center rounded-md ${styles.iconWrap}`}>
              <Icon className="h-3 w-3" />
            </span>
            <span className={`text-[11px] font-bold uppercase tracking-wider ${styles.labelCls}`}>
              {styles.label}
            </span>
          </div>
          <div className="space-y-1 pl-7 text-[13.5px] leading-relaxed">
            {bodyLines
              .map((bl) => bl.replace(/^[-*]\s+/, '').trim())
              .filter(Boolean)
              .map((bl, bi) => (
                <p key={bi}>{renderInline(bl)}</p>
              ))}
          </div>
        </div>
      );
      continue;
    }

    // Fenced flow / code / ASCII diagram block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      const joined = codeLines.join('\n');
      if (lang.toLowerCase() === 'flow') {
        blocks.push(<FlowDiagramCard key={key++} raw={joined} />);
      } else {
        blocks.push(<CodeBlockCard key={key++} lang={lang} code={joined} />);
      }
      continue;
    }

    // Markdown table
    if (
      trimmed.startsWith('|') &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = splitTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push(
        <div
          key={key++}
          className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs"
        >
          <table className="w-full border-collapse text-left text-xs sm:text-[13px]">
            <thead>
              <tr className="bg-gradient-to-r from-teal-700 to-teal-800 text-white">
                {headers.map((h, hIdx) => (
                  <th
                    key={hIdx}
                    className="px-3.5 py-2.5 font-semibold whitespace-nowrap"
                  >
                    {h.replace(/\*\*/g, '')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className={`transition hover:bg-teal-50/40 ${
                    rIdx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'
                  }`}
                >
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-3.5 py-2.5 align-top leading-relaxed ${
                        cIdx === 0 ? 'font-medium text-slate-900' : 'text-slate-700'
                      }`}
                    >
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Sub-headings (### or ##)
    if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
      const text = trimmed.replace(/^#{2,3}\s+/, '');
      blocks.push(
        <div key={key++} className="pt-2 flex items-center gap-2">
          <span className="h-4 w-1 rounded-full bg-teal-600" />
          <h4 className="text-[13px] font-bold uppercase tracking-wide text-teal-950">
            {renderInline(text)}
          </h4>
        </div>
      );
      i++;
      continue;
    }

    // Numbered list (styled as clean step cards)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: { num: string; text: string; subBullets: string[] }[] = [];
      while (i < lines.length) {
        const cur = lines[i];
        const curTrim = cur.trim();
        const numMatch = curTrim.match(/^(\d+)\.\s+(.*)$/);
        if (numMatch) {
          items.push({ num: numMatch[1], text: numMatch[2], subBullets: [] });
          i++;
        } else if (/^\s+[-*]\s+/.test(cur) && items.length > 0) {
          items[items.length - 1].subBullets.push(curTrim.replace(/^[-*]\s+/, ''));
          i++;
        } else {
          break;
        }
      }
      blocks.push(
        <ol key={key++} className="space-y-2">
          {items.map((it, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 rounded-xl border border-slate-200/75 bg-white/90 px-3.5 py-2.5 text-sm text-slate-800 leading-relaxed shadow-2xs"
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-teal-700 font-mono text-[11px] font-bold text-white shadow-2xs">
                {it.num}
              </span>
              <div className="flex-1 space-y-1">
                <div>{renderInline(it.text)}</div>
                {it.subBullets.length > 0 && (
                  <ul className="mt-1.5 space-y-1 pl-3 border-l-2 border-teal-200">
                    {it.subBullets.map((sb, sIdx) => (
                      <li key={sIdx} className="text-[13px] text-slate-700 leading-relaxed">
                        {renderInline(sb)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Bullet list
    if (/^[-*]\s+/.test(trimmed)) {
      const bullets: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        bullets.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={key++} className="space-y-1.5 pl-1">
          {bullets.map((b, bIdx) => (
            <li
              key={bIdx}
              className="flex items-start gap-2.5 text-sm text-slate-800 leading-relaxed"
            >
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
              <span className="flex-1">{renderInline(b)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Standalone inline-code line group
    if (
      trimmed.startsWith('`') &&
      trimmed.endsWith('`') &&
      trimmed.indexOf('`', 1) === trimmed.length - 1
    ) {
      const codeLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim().startsWith('`') &&
        lines[i].trim().endsWith('`') &&
        lines[i].trim().indexOf('`', 1) === lines[i].trim().length - 1
      ) {
        codeLines.push(lines[i].trim().slice(1, -1));
        i++;
      }
      blocks.push(<CodeBlockCard key={key++} lang="code" code={codeLines.join('\n')} />);
      continue;
    }

    // Regular paragraph
    const paraLines: string[] = [trimmed];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('|') &&
      !lines[i].trim().startsWith('>') &&
      !/^-{3,}$/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p key={key++} className="text-[14.5px] text-slate-800 leading-7">
        {renderInline(paraLines.join(' '))}
      </p>
    );
  }

  return blocks;
}

export const RichAnswer: React.FC<{ content: string }> = ({ content }) => {
  // Detect two-layer structure: "### Simple Intuition..." + "### Exam-Ready Answer"
  const intuitionMatch = content.match(
    /###\s+Simple Intuition[^\n]*\n([\s\S]*?)(?=###\s+Exam-Ready Answer|$)/i
  );
  const examMatch = content.match(/###\s+Exam-Ready Answer[^\n]*\n([\s\S]*)$/i);

  if (intuitionMatch || examMatch) {
    return (
      <div className="space-y-4">
        {intuitionMatch && intuitionMatch[1].trim() && (
          <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/90 via-sky-50/50 to-white p-5 space-y-3 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-600 text-white shadow-sm">
                  <Lightbulb className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-950">
                  Simple Intuition — Understand First
                </span>
              </div>
              <span className="rounded-full bg-indigo-100/90 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-800">
                Beginner-Friendly Analogy
              </span>
            </div>
            <div className="space-y-3">{renderBlocks(intuitionMatch[1].trim())}</div>
          </div>
        )}

        {examMatch && examMatch[1].trim() && (
          <div className="rounded-2xl border border-teal-200/80 border-l-4 border-l-teal-600 bg-gradient-to-br from-teal-50/45 via-white to-white p-5 space-y-3.5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-teal-700 to-emerald-600 text-white shadow-sm">
                  <BookOpenCheck className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-950">
                  Exam-Ready Answer — Write This
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-100/90 border border-teal-200 px-2.5 py-0.5 text-[10px] font-semibold text-teal-800">
                <Sparkles className="h-3 w-3" />
                Full-Marks Blueprint
              </span>
            </div>
            <div className="space-y-3.5">{renderBlocks(examMatch[1].trim())}</div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-teal-200/70 border-l-4 border-l-teal-600 bg-gradient-to-br from-slate-50/70 via-white to-white p-5 space-y-3.5">
      {renderBlocks(content)}
    </div>
  );
};
