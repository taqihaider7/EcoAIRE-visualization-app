import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { BarChart3, Check, Copy, FileText, Database, Table2 } from 'lucide-react';
import { getSource, VERDICT_STYLE } from '../data/studies';
import { useSource } from './sourceContext';

const KIND_ICON = { text: FileText, table: Table2, figure: BarChart3, data: Database } as const;

const UNKNOWN_VERDICT_STYLE = {
  text: 'text-slate-700',
  bg: 'bg-slate-50',
  border: 'border-slate-200',
  dot: 'bg-slate-400',
};

/** Clickable badge that opens the verbatim source passage in the drawer. */
export function SourceBadge({ id, compact = false }: { id: string; compact?: boolean }) {
  const { openSource } = useSource();
  const entry = getSource(id);
  if (!entry) return null;
  const Icon = KIND_ICON[entry.source.kind];
  return (
    <button
      type="button"
      onClick={() => openSource(id)}
      aria-haspopup="dialog"
      title={`${entry.study.shortName} · ${entry.source.section} — click to read the passage`}
      className="inline-flex min-h-6 items-center gap-1 rounded-md border border-river-200 bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-river-700 transition hover:border-river-500 hover:bg-river-50 cursor-pointer"
    >
      <Icon className="h-3 w-3" aria-hidden />
      {compact ? entry.source.label : `${entry.study.shortName.split(' ')[0]} · ${entry.source.label}`}
    </button>
  );
}

export function SourceList({ ids, compact = true }: { ids: string[]; compact?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {ids.map((id) => (
        <SourceBadge key={id} id={id} compact={compact} />
      ))}
    </div>
  );
}

export function VerdictPill({ verdict, label }: { verdict: string; label?: string }) {
  const s = VERDICT_STYLE[verdict] ?? UNKNOWN_VERDICT_STYLE;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${s.bg} ${s.text} ${s.border}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden />
      {label ?? verdict}
    </span>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,76,92,0.04)] ${className}`}>{children}</div>;
}

export function SectionHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-river-700">{eyebrow}</p>
      <h2 className="mt-1 font-serif text-2xl font-semibold text-river-900 sm:text-3xl">{title}</h2>
      {children && <div className="mt-2 text-[15px] leading-relaxed text-slate-600">{children}</div>}
    </div>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let target = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') target = (idx + 1) % options.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') target = (idx - 1 + options.length) % options.length;
    else if (e.key === 'Home') target = 0;
    else if (e.key === 'End') target = options.length - 1;
    if (target >= 0) {
      e.preventDefault();
      onChange(options[target].value);
      refs.current[target]?.focus();
    }
  };

  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-50 p-0.5">
      {options.map((o, i) => (
        <button
          key={o.value}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          tabIndex={value === o.value ? 0 : -1}
          onClick={() => onChange(o.value)}
          onKeyDown={(e) => onKeyDown(e, i)}
          className={`min-h-8 rounded-md px-3 py-1.5 text-sm font-medium transition cursor-pointer ${
            value === o.value ? 'bg-white text-river-700 shadow-sm ring-1 ring-slate-200' : 'text-slate-600 hover:text-river-700'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function StudyDot({ color, size = 10 }: { color: string; size?: number }) {
  return <span className="inline-block shrink-0 rounded-full" style={{ width: size, height: size, background: color }} aria-hidden />;
}

/** Accessible data table used as the tabular alternative to SVG charts. */
export function DataTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: (string | number)[][];
}) {
  return (
    <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full min-w-[420px] text-left text-xs">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
            {columns.map((c) => (
              <th key={c} scope="col" className="px-3 py-2 font-semibold">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-slate-100 last:border-0">
              {row.map((cell, j) => (
                <td key={j} className="px-3 py-1.5 text-slate-700">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Copy-to-clipboard button with live feedback (falls back to execCommand on older browsers). */
export function CopyButton({ text, label, className = '' }: { text: string; label: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-river-700 transition hover:bg-river-50 cursor-pointer ${className}`}
    >
      {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      <span aria-live="polite">{copied ? 'Copied' : label}</span>
    </button>
  );
}
