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
  { id: 'matrix', label: 'H–O–C–E Matrix', icon: Table2 },
  { id: 'meaning', label: 'Measurement vs. Meaning', icon: GitFork },
  { id: 'evidence', label: 'Evidence Explorer', icon: BarChart3 },
  { id: 'hik', label: 'Hi Knowledge Network', icon: Network },
  { id: 'methodology', label: 'Methodology & Sources', icon: BookOpen },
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
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <button type="button" onClick={() => go('overview')} className="flex items-center gap-2.5 text-left cursor-pointer">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-river-700 font-serif text-sm font-bold text-white shadow-sm">
                BR
              </span>
              <div>
                <p className="font-serif text-base font-semibold leading-tight text-river-900">Biotic Resistance in Freshwater</p>
                <p className="text-[11px] text-slate-500">EcoAIRE · Hi Knowledge Rows #95, #71 & #144</p>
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
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition sm:text-[13px] cursor-pointer ${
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

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
          {tab === 'overview' && <Overview go={go} />}
          {tab === 'matrix' && <HoceMatrix />}
          {tab === 'meaning' && <MeaningMeasurementExplorer />}
          {tab === 'evidence' && <EvidenceCharts initialStudy={focusStudy} />}
          {tab === 'hik' && <HiKnowledgeExplorer />}
          {tab === 'methodology' && <MethodologyView />}
        </main>

        <footer className="mt-12 border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:px-6">
            <p>EcoAIRE (TIB) Candidate Screening Task · Ref. 44/2026 · Biotic Resistance Hypothesis (Hi Knowledge ID: BR)</p>
            <p>All 3 focal studies are rows in Hi-K_Biotic_resistance.xlsx (#71, #95, #144); click any badge to inspect verbatim sources.</p>
          </div>
        </footer>

        <SourceDrawer id={sourceId} onSelect={setSourceId} onClose={() => setSourceId(null)} />
      </div>
    </SourceContext.Provider>
  );
}

export default App;
