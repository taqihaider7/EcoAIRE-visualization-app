import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Quote, X } from 'lucide-react';
import { getSource } from '../data/studies';
import { StudyDot, VerdictPill } from './ui';

/** Build a Text Fragment link (#:~:text=start,end) so supporting browsers highlight the passage. */
export function textFragmentUrl(url: string, quote: string): string {
  const segment = quote.split('…')[0].replace(/[“”‘’"]/g, '').trim();
  const words = segment.split(/\s+/).filter(Boolean);
  if (words.length < 4) return url;
  const enc = (s: string) => encodeURIComponent(s).replace(/-/g, '%2D');
  const start = words.slice(0, 5).join(' ');
  const end = words.length > 10 ? words.slice(-4).join(' ').replace(/[.,;:]$/, '') : '';
  return `${url}#:~:text=${enc(start)}${end ? ',' + enc(end) : ''}`;
}

export function SourceDrawer({
  id,
  onSelect,
  onClose,
}: {
  id: string | null;
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const entry = id ? getSource(id) : undefined;

  useEffect(() => {
    if (!id) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [id, onClose]);

  if (!entry) return null;
  const { source, study } = entry;
  const idx = study.sources.findIndex((s) => s.id === source.id);
  const prev = idx > 0 ? study.sources[idx - 1] : null;
  const next = idx < study.sources.length - 1 ? study.sources[idx + 1] : null;

  const isPmc = source.url.includes('pmc.ncbi.nlm.nih.gov');
  const href = isPmc && source.kind !== 'data' ? textFragmentUrl(source.url, source.quote) : source.url;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="source-title">
      <div className="animate-fade-in absolute inset-0 bg-river-900/35 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <aside className="animate-slide-in relative flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-river-500">
              Source trace · {idx + 1} of {study.sources.length} in study
            </p>
            <h3 id="source-title" className="mt-1 font-serif text-xl font-semibold text-river-900">
              {source.label}
            </h3>
            <p className="text-sm text-slate-500">{source.section}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
            aria-label="Close source panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          <div className="flex flex-wrap items-center gap-2">
            <StudyDot color={study.color} />
            <span className="text-sm font-semibold text-slate-800">{study.shortName}</span>
            <span className="rounded bg-river-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-river-700">
              Hi-K Row #{study.hiKnowledge.excelRow}
            </span>
            <VerdictPill verdict={study.verdict} />
          </div>

          <blockquote className="relative rounded-xl border-l-4 bg-river-50/70 px-5 py-4" style={{ borderColor: study.color }}>
            <Quote className="absolute -top-2 left-3 h-4 w-4 text-river-200" aria-hidden />
            <p className="quote-mark text-[15.5px] leading-relaxed text-slate-800">“{source.quote}”</p>
          </blockquote>
          <p className="text-xs leading-relaxed text-slate-500">
            Verbatim excerpt from the published paper; “…” marks omitted words. Bracketed citations are the authors’ own references.
          </p>

          <dl className="grid grid-cols-[108px_1fr] gap-x-3 gap-y-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm">
            <dt className="text-slate-500">Publication</dt>
            <dd className="text-slate-800">
              {study.authors} ({study.year}). <em>{study.title}</em>. {study.journal}.
            </dd>
            <dt className="text-slate-500">Location</dt>
            <dd className="font-mono text-[12.5px] text-slate-800">
              {source.section} · {source.label}
            </dd>
            <dt className="text-slate-500">Hi-K Workbook</dt>
            <dd className="text-slate-700">
              Row #{study.hiKnowledge.excelRow} ({study.hiKnowledge.workbookVerdict})
            </dd>
            <dt className="text-slate-500">Access</dt>
            <dd className="text-slate-700">{study.access}</dd>
          </dl>

          <div className="flex flex-col gap-2">
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-river-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-river-900"
            >
              {isPmc ? 'Open & highlight passage in full text' : 'Open publication / DOI'} <ExternalLink className="h-4 w-4" />
            </a>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={study.doiUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-river-700 transition hover:bg-river-50"
              >
                DOI <ExternalLink className="h-3.5 w-3.5" />
              </a>
              {study.fullTextUrl && (
                <a
                  href={study.fullTextUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-river-700 transition hover:bg-river-50"
                >
                  {study.fullTextLabel ?? 'Full text'} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button
            type="button"
            disabled={!prev}
            onClick={() => prev && onSelect(prev.id)}
            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-river-700 transition hover:bg-white disabled:opacity-35 cursor-pointer disabled:cursor-default"
          >
            <ChevronLeft className="h-4 w-4" /> {prev ? prev.label : 'Start'}
          </button>
          <span className="font-mono text-[11px] text-slate-400">Esc to close</span>
          <button
            type="button"
            disabled={!next}
            onClick={() => next && onSelect(next.id)}
            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-river-700 transition hover:bg-white disabled:opacity-35 cursor-pointer disabled:cursor-default"
          >
            {next ? next.label : 'End'} <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </aside>
    </div>
  );
}
