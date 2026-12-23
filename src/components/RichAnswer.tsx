import React from 'react';
import { BookOpenCheck, Lightbulb, Sparkles } from 'lucide-react';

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
          className="rounded-md bg-slate-900/5 border border-slate-200 px-1.5 py-0.5 font-mono text-[12px] font-medium text-teal-900"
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

    // Fenced code or ASCII diagram block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <div
          key={key++}
          className="overflow-hidden rounded-xl border border-slate-800 bg-[#0F172A] shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/80 px-3.5 py-1.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-400/80" />
              <span className="h-2 w-2 rounded-full bg-amber-400/80" />
              <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
            </div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {lang && lang !== 'text' ? lang : 'Diagram / Pseudocode'}
            </span>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-xs text-sky-100 leading-relaxed whitespace-pre">
            {codeLines.join('\n')}
          </pre>
        </div>
      );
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

    // Standalone inline-code line group (e.g., pseudocode lines wrapped in backticks)
    if (trimmed.startsWith('`') && trimmed.endsWith('`') && trimmed.indexOf('`', 1) === trimmed.length - 1) {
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
      blocks.push(
        <div
          key={key++}
          className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0F172A] px-4 py-3 font-mono text-xs text-sky-100 leading-relaxed"
        >
          {codeLines.join('\n')}
        </div>
      );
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
  // Detect two-layer DSA structure: "### Simple Intuition..." + "### Exam-Ready Answer"
  const intuitionMatch = content.match(
    /###\s+Simple Intuition[^\n]*\n([\s\S]*?)(?=###\s+Exam-Ready Answer|$)/i
  );
  const examMatch = content.match(/###\s+Exam-Ready Answer[^\n]*\n([\s\S]*)$/i);

  if (intuitionMatch || examMatch) {
    return (
      <div className="space-y-4">
        {intuitionMatch && intuitionMatch[1].trim() && (
          <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/80 via-sky-50/40 to-white p-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-2xs">
                <Lightbulb className="h-3.5 w-3.5" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                Simple Intuition — Understand First
              </span>
            </div>
            <div className="space-y-3">{renderBlocks(intuitionMatch[1].trim())}</div>
          </div>
        )}

        {examMatch && examMatch[1].trim() && (
          <div className="rounded-2xl border border-teal-200/80 border-l-4 border-l-teal-600 bg-gradient-to-br from-teal-50/40 via-white to-white p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-teal-700 text-white shadow-2xs">
                  <BookOpenCheck className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-900">
                  Exam-Ready Answer — Write This
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-100/80 px-2.5 py-0.5 text-[10px] font-semibold text-teal-800">
                <Sparkles className="h-3 w-3" />
                High-Scoring Structure
              </span>
            </div>
            <div className="space-y-3">{renderBlocks(examMatch[1].trim())}</div>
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
