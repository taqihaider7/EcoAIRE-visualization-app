import { useEffect, useRef } from 'react';
import { ExternalLink, Quote, X } from 'lucide-react';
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

export function SourceDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const entry = id ? getSource(id) : undefined;

  useEffect(() => {
    if (!id) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [id, onClose]);

  if (!entry) return null;
  const { source, study } = entry;
  const isPmc = source.url.includes('pmc.ncbi.nlm.nih.gov');
  const href = isPmc && source.kind !== 'data' ? textFragmentUrl(source.url, source.quote) : source.url;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="source-title">
      <div className="animate-fade-in absolute inset-0 bg-river-900/30 backdrop-blur-[1px]" onClick={onClose} aria-hidden />
      <aside className="animate-slide-in relative flex h-full w-full max-w-lg flex-col overflow-y-auto bg-white shadow-2xl">
        <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-river-500">Source trace</p>
            <h3 id="source-title" className="mt-1 font-serif text-xl font-semibold text-river-900">
              {source.label}
            </h3>
            <p className="text-sm text-slate-500">{source.section}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
            aria-label="Close source panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 px-6 py-6">
          <div className="flex items-center gap-2">
            <StudyDot color={study.color} />
            <span className="text-sm font-semibold text-slate-800">{study.shortName}</span>
            <VerdictPill verdict={study.verdict} />
          </div>

          <blockquote className="relative rounded-lg border-l-4 bg-river-50/60 px-5 py-4" style={{ borderColor: study.color }}>
            <Quote className="absolute -top-2 left-3 h-4 w-4 text-river-200" aria-hidden />
            <p className="quote-mark text-[16px] leading-relaxed text-slate-800">“{source.quote}”</p>
          </blockquote>
          <p className="text-xs text-slate-500">
            Verbatim from the open-access full text; “…” marks omitted words. Bracketed numbers are the paper's own citations.
          </p>

          <dl className="grid grid-cols-[110px_1fr] gap-x-3 gap-y-2 text-sm">
            <dt className="text-slate-500">Publication</dt>
            <dd className="text-slate-800">
              {study.authors} ({study.year}). <em>{study.title}</em>. {study.journal}.
            </dd>
            <dt className="text-slate-500">Location</dt>
            <dd className="font-mono text-[13px] text-slate-800">
              {source.section} · {source.label}
            </dd>
            <dt className="text-slate-500">Licence</dt>
            <dd className="text-slate-800">{study.license}</dd>
          </dl>

          <div className="flex flex-col gap-2">
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-river-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-river-900"
            >
              {isPmc ? 'Open & highlight passage in full text' : 'Open figure / table page'} <ExternalLink className="h-4 w-4" />
            </a>
            <div className="grid grid-cols-2 gap-2">
              <a href={study.doiUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-river-700 hover:bg-river-50">
                DOI <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a href={study.pmcUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-river-700 hover:bg-river-50">
                PMC full text <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <p className="text-xs text-slate-500">Highlighting uses browser Text Fragments (Chrome, Edge, Safari). Otherwise use find (Ctrl/⌘ + F) with a few words of the quote.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
