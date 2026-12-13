import type { ReactNode } from 'react';
import { BarChart3, FileText, Database, Table2 } from 'lucide-react';
import { getSource, VERDICT_STYLE } from '../data/studies';
import { useSource } from './sourceContext';

const KIND_ICON = { text: FileText, table: Table2, figure: BarChart3, data: Database } as const;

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
      title={`${entry.study.shortName} · ${entry.source.section} — click to read the passage`}
      className="inline-flex items-center gap-1 rounded-md border border-river-200 bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-river-700 transition hover:border-river-500 hover:bg-river-50 cursor-pointer"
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
  const s = VERDICT_STYLE[verdict] ?? VERDICT_STYLE.Undecided;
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
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-river-500">{eyebrow}</p>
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
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-50 p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition cursor-pointer ${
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
