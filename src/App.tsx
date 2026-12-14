import { useState } from 'react';
import { BarChart3, BookOpen, Compass, GitFork, Network, Table2 } from 'lucide-react';
import { EvidenceCharts } from './components/EvidenceCharts';
import { HiKnowledgeExplorer } from './components/HiKnowledgeExplorer';
import { HoceMatrix } from './components/HoceMatrix';
import { MeaningMeasurementExplorer } from './components/MeaningMeasurementExplorer';
import { MethodologyView } from './components/MethodologyView';
import { Overview } from './components/Overview';
import { SourceDrawer } from './components/SourceDrawer';
import { SourceContext } from './components/sourceContext';
import type { StudyId } from './types/schema';

type Tab = 'overview' | 'matrix' | 'meaning' | 'evidence' | 'hik' | 'methodology';

const TABS: { id: Tab; label: string; icon: typeof Compass }[] = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'matrix', label: 'H–O–C–E', icon: Table2 },
  { id: 'meaning', label: 'Measurement vs. Meaning', icon: GitFork },
  { id: 'evidence', label: 'Evidence', icon: BarChart3 },
  { id: 'hik', label: 'Hi Knowledge', icon: Network },
  { id: 'methodology', label: 'Sources', icon: BookOpen },
];

export function App() {
  const [tab, setTab] = useState<Tab>('overview');
  const [focusStudy, setFocusStudy] = useState<StudyId | undefined>(undefined);
  const [sourceId, setSourceId] = useState<string | null>(null);

  const go = (next: string, study?: StudyId) => {
    if (study) setFocusStudy(study);
    setTab(next as Tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <SourceContext.Provider value={{ openSource: setSourceId }}>
      <div className="flex min-h-screen flex-col bg-canvas text-ink">
        <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <button type="button" onClick={() => go('overview')} className="flex items-center gap-2.5 text-left cursor-pointer">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-river-700 text-white shadow-sm" aria-hidden>
                <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none">
                  <circle cx="14" cy="14" r="10.5" stroke="currentColor" strokeWidth="1.8" opacity="0.85" />
                  <path d="M5.5 15.5c2.5-2.4 5-2.4 8.5 0s6 2.4 8.5 0" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
                  <path d="M8 19.5c2-1.6 4-1.6 6 0s4 1.6 6 0" stroke="#aed4da" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </span>
              <div>
                <p className="font-serif text-lg font-bold leading-none tracking-tight text-river-900">LimnoLens</p>
                <p className="mt-0.5 text-[11px] font-medium text-slate-500">Freshwater Biotic Resistance · BR</p>
              </div>
            </button>

            <nav aria-label="Primary sections" className="flex flex-wrap items-center gap-1 lg:flex-nowrap">
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => go(t.id)}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-[13px] cursor-pointer ${
                      active ? 'bg-river-700 text-white shadow-sm' : 'text-slate-600 hover:bg-river-50 hover:text-river-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6">
          {tab === 'overview' && <Overview go={go} />}
          {tab === 'matrix' && <HoceMatrix />}
          {tab === 'meaning' && <MeaningMeasurementExplorer />}
          {tab === 'evidence' && <EvidenceCharts initialStudy={focusStudy} />}
          {tab === 'hik' && <HiKnowledgeExplorer />}
          {tab === 'methodology' && <MethodologyView />}
        </main>

        <footer className="mt-10 border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3.5 text-xs text-slate-500 sm:px-6">
            <p>
              <strong className="font-semibold text-river-900">LimnoLens</strong> · EcoAIRE (TIB) Ref. 44/2026
            </p>
            <p>Hi Knowledge Biotic Resistance (Rows #95, #71, #144)</p>
          </div>
        </footer>

        <SourceDrawer id={sourceId} onSelect={setSourceId} onClose={() => setSourceId(null)} />
      </div>
    </SourceContext.Provider>
  );
}

export default App;
