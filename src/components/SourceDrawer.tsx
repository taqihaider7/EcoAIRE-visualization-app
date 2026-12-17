import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Quote, X } from 'lucide-react';
import { getSource } from '../data/studies';
import { textFragmentUrl } from '../lib/textFragment';
import { CopyButton, StudyDot, VerdictPill } from './ui';

export { textFragmentUrl };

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
  const panelRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const entry = id ? getSource(id) : undefined;
  const open = Boolean(entry);
  const sourceId = entry?.source.id;

  // Modal behaviour: move focus in, trap Tab, lock background scroll, mark app inert, restore focus on close.
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const shell = document.getElementById('app-shell');
    shell?.setAttribute('inert', '');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.getClientRects().length > 0);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (!panelRef.current.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      shell?.removeAttribute('inert');
      document.body.style.overflow = prevOverflow;
      if (previouslyFocused && document.contains(previouslyFocused)) previouslyFocused.focus();
    };
  }, [open]);

  // Reset the scrollable body whenever the displayed source changes (prev/next navigation).
  useEffect(() => {
    if (sourceId) bodyRef.current?.scrollTo({ top: 0 });
  }, [sourceId]);

  if (!entry) return null;
  const { source, study } = entry;
  const idx = study.sources.findIndex((s) => s.id === source.id);
  const prev = idx > 0 ? study.sources[idx - 1] : null;
  const next = idx < study.sources.length - 1 ? study.sources[idx + 1] : null;

  const isPmc = source.url.includes('pmc.ncbi.nlm.nih.gov');
  const highlightInFullText = isPmc && source.kind !== 'data';
  const href = highlightInFullText ? textFragmentUrl(source.url, source.quote) : source.url;

  const quoteText = `“${source.quote}” — ${study.authors} (${study.year}), ${study.journal}. ${source.section} (${source.label}). ${source.url}`;
  const citationText = `${study.authors} (${study.year}). ${study.title}. ${study.journal}. ${study.doiUrl}`;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="source-title">
      <div className="animate-fade-in absolute inset-0 bg-river-900/35 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <aside ref={panelRef} className="animate-slide-in relative flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-river-700">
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
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
            aria-label="Close source panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div ref={bodyRef} className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          <div className="flex flex-wrap items-center gap-2">
            <StudyDot color={study.color} />
            <span className="text-sm font-semibold text-slate-800">{study.shortName}</span>
            <VerdictPill verdict={study.verdict} />
          </div>

          <blockquote className="relative rounded-xl border-l-4 bg-river-50/70 px-5 py-4" style={{ borderColor: study.color }}>
            <Quote className="absolute -top-2 left-3 h-4 w-4 text-river-200" aria-hidden />
            <p className="quote-mark text-[15.5px] leading-relaxed text-slate-800">“{source.quote}”</p>
          </blockquote>
          <div className="flex flex-wrap items-center gap-2">
            <CopyButton text={quoteText} label="Copy quote" />
            <CopyButton text={citationText} label="Copy citation" />
          </div>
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
            <dt className="text-slate-500">Hi-K Verdict</dt>
            <dd className="text-slate-700">{study.hiKnowledge.workbookVerdict}</dd>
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
              {highlightInFullText ? 'Open & highlight passage in full text' : source.kind === 'data' ? 'Open dataset / source' : 'Open publication / DOI'}{' '}
              <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={study.doiUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-river-700 transition hover:bg-river-50"
              >
                DOI <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
              {study.fullTextUrl && (
                <a
                  href={study.fullTextUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-river-700 transition hover:bg-river-50"
                >
                  {study.fullTextLabel ?? 'Full text'} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 flex items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
          <button
            type="button"
            disabled={!prev}
            onClick={() => prev && onSelect(prev.id)}
            className="inline-flex min-h-8 min-w-0 items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-river-700 transition hover:bg-white disabled:opacity-35 cursor-pointer disabled:cursor-default"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden />
            <span className="max-w-[110px] truncate">{prev ? prev.label : 'Start'}</span>
          </button>
          <span className="shrink-0 font-mono text-[11px] text-slate-500">Esc to close</span>
          <button
            type="button"
            disabled={!next}
            onClick={() => next && onSelect(next.id)}
            className="inline-flex min-h-8 min-w-0 items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-river-700 transition hover:bg-white disabled:opacity-35 cursor-pointer disabled:cursor-default"
          >
            <span className="max-w-[110px] truncate">{next ? next.label : 'End'}</span>
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden />
          </button>
        </div>
      </aside>
    </div>
  );
}
