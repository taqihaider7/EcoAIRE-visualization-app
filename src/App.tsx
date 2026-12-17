import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, BookOpen, Compass, GitFork, Network, Table2 } from 'lucide-react';
import { EvidenceCharts } from './components/EvidenceCharts';
import { HiKnowledgeExplorer } from './components/HiKnowledgeExplorer';
import { HoceMatrix } from './components/HoceMatrix';
import { MeaningMeasurementExplorer } from './components/MeaningMeasurementExplorer';
import { MethodologyView } from './components/MethodologyView';
import { Overview } from './components/Overview';
import { SourceDrawer } from './components/SourceDrawer';
import { SourceContext } from './components/sourceContext';
import { buildHash, type Tab } from './lib/router';
import { useHashRoute } from './lib/useHashRoute';
import type { StudyId } from './types/schema';

const TABS: { id: Tab; label: string; icon: typeof Compass }[] = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'matrix', label: 'H–O–C–E', icon: Table2 },
  { id: 'meaning', label: 'Measurement vs. Meaning', icon: GitFork },
  { id: 'evidence', label: 'Evidence', icon: BarChart3 },
  { id: 'hik', label: 'Hi Knowledge', icon: Network },
  { id: 'methodology', label: 'Sources', icon: BookOpen },
];

export function App() {
  const { route, navigate } = useHashRoute();
  const [lastStudy, setLastStudy] = useState<StudyId>('leprieur2008');
  const [visited, setVisited] = useState<Set<Tab>>(() => new Set<Tab>([route.tab]));
  const mainRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const prevTab = useRef<Tab>(route.tab);

  useEffect(() => {
    if (route.study) setLastStudy(route.study);
  }, [route.study]);

  useEffect(() => {
    setVisited((prev) => (prev.has(route.tab) ? prev : new Set(prev).add(route.tab)));
  }, [route.tab]);

  // Published header height so sticky sub-bars never slide under the wrapped mobile header.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const apply = () => {
      document.documentElement.style.setProperty('--header-h', `${Math.ceil(el.getBoundingClientRect().height)}px`);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // On tab change: scroll to top (honouring reduced motion) and move focus to the main landmark.
  useEffect(() => {
    if (prevTab.current === route.tab) return;
    prevTab.current = route.tab;
    const reduce =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    mainRef.current?.focus({ preventScroll: true });
  }, [route.tab]);

  const evidenceStudy = route.study ?? lastStudy;

  const go = useCallback(
    (next: Tab, study?: StudyId) => {
      navigate({ tab: next, ...(next === 'evidence' && study ? { study } : {}) });
    },
    [navigate],
  );

  const openSource = useCallback(
    (id: string) => {
      navigate({ ...route, source: id });
    },
    [navigate, route],
  );

  const sourceContextValue = useMemo(() => ({ openSource }), [openSource]);

  return (
    <SourceContext.Provider value={sourceContextValue}>
      <button
        type="button"
        onClick={() => mainRef.current?.focus()}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-river-700 focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </button>

      <div id="app-shell" className="flex min-h-screen flex-col bg-canvas text-ink">
        <header ref={headerRef} className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-4 py-2.5 sm:px-6">
            <a href={buildHash({ tab: 'overview' })} className="flex items-center gap-2.5 text-left">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-river-700 text-white shadow-sm" aria-hidden>
                <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none">
                  <circle cx="14" cy="14" r="10.5" stroke="currentColor" strokeWidth="1.8" opacity="0.85" />
                  <path d="M5.5 15.5c2.5-2.4 5-2.4 8.5 0s6 2.4 8.5 0" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
                  <path d="M8 19.5c2-1.6 4-1.6 6 0s4 1.6 6 0" stroke="#aed4da" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </span>
              <div>
                <p className="font-serif text-lg font-bold leading-none tracking-tight text-river-900">LimnoLens</p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-600">Freshwater Biotic Resistance · BR</p>
              </div>
            </a>

            <nav
              aria-label="Primary sections"
              className="no-scrollbar -mx-1 flex w-full items-center gap-1 overflow-x-auto px-1 lg:mx-0 lg:w-auto lg:overflow-visible lg:px-0"
            >
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = route.tab === t.id;
                const href = buildHash({
                  tab: t.id,
                  ...(t.id === 'evidence' ? { study: evidenceStudy } : {}),
                });
                return (
                  <a
                    key={t.id}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-[13px] ${
                      active ? 'bg-river-700 text-white shadow-sm' : 'text-slate-600 hover:bg-river-50 hover:text-river-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    <span>{t.label}</span>
                  </a>
                );
              })}
            </nav>
          </div>
        </header>

        <main
          id="main-content"
          ref={mainRef}
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 outline-none sm:px-6"
        >
          {visited.has('overview') && (
            <div hidden={route.tab !== 'overview'}>
              <Overview go={go} />
            </div>
          )}
          {visited.has('matrix') && (
            <div hidden={route.tab !== 'matrix'}>
              <HoceMatrix />
            </div>
          )}
          {visited.has('meaning') && (
            <div hidden={route.tab !== 'meaning'}>
              <MeaningMeasurementExplorer />
            </div>
          )}
          {visited.has('evidence') && (
            <div hidden={route.tab !== 'evidence'}>
              <EvidenceCharts
                study={evidenceStudy}
                onStudyChange={(s) => navigate({ tab: 'evidence', study: s }, { replace: true })}
              />
            </div>
          )}
          {visited.has('hik') && (
            <div hidden={route.tab !== 'hik'}>
              <HiKnowledgeExplorer />
            </div>
          )}
          {visited.has('methodology') && (
            <div hidden={route.tab !== 'methodology'}>
              <MethodologyView />
            </div>
          )}
        </main>

        <footer className="mt-10 border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3.5 text-xs text-slate-500 sm:px-6">
            <p>
              <strong className="font-semibold text-river-900">LimnoLens</strong> · EcoAIRE (TIB) Ref. 44/2026
            </p>
            <p>
              Hi Knowledge · Biotic Resistance (BR) ·{' '}
              <a href={buildHash({ tab: 'methodology' })} className="font-medium text-river-700 hover:underline">
                Methodology &amp; exports
              </a>
            </p>
          </div>
        </footer>
      </div>

      <SourceDrawer
        id={route.source ?? null}
        onSelect={(id) => navigate({ ...route, source: id }, { replace: true })}
        onClose={() => navigate({ ...route, source: undefined }, { replace: true })}
      />
    </SourceContext.Provider>
  );
}

export default App;
