import { getSource } from '../data/studies';
import type { StudyId } from '../types/schema';

export type Tab = 'overview' | 'matrix' | 'meaning' | 'evidence' | 'hik' | 'methodology';

export const TAB_IDS: Tab[] = ['overview', 'matrix', 'meaning', 'evidence', 'hik', 'methodology'];

const STUDY_IDS: StudyId[] = ['leprieur2008', 'gu2014', 'sperfeld2010'];

export interface RouteState {
  tab: Tab;
  /** Selected study for the Evidence tab (only meaningful when tab === 'evidence'). */
  study?: StudyId;
  /** Source passage currently open in the traceability drawer. */
  source?: string;
}

export const DEFAULT_ROUTE: RouteState = { tab: 'overview' };

/**
 * Parse the URL hash into a validated route state.
 * Unknown tabs fall back to Overview; unknown studies / source IDs are dropped.
 */
export function parseHash(hash: string): RouteState {
  const raw = hash.replace(/^#\/?/, '');
  if (!raw) return DEFAULT_ROUTE;

  const [pathPart, queryPart = ''] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean).map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });

  const tabSeg = segments[0];
  const tab = TAB_IDS.includes(tabSeg as Tab) ? (tabSeg as Tab) : 'overview';

  let study: StudyId | undefined;
  if (tab === 'evidence' && STUDY_IDS.includes(segments[1] as StudyId)) {
    study = segments[1] as StudyId;
  }

  const params = new URLSearchParams(queryPart);
  const sourceParam = params.get('source');
  const source = sourceParam && getSource(sourceParam) ? sourceParam : undefined;

  return {
    tab,
    ...(study ? { study } : {}),
    ...(source ? { source } : {}),
  };
}

/** Build a canonical hash for a route state (always starts with "#/"). */
export function buildHash(state: RouteState): string {
  const tab = TAB_IDS.includes(state.tab) ? state.tab : 'overview';
  const segments: string[] = [tab];
  if (tab === 'evidence' && state.study && STUDY_IDS.includes(state.study)) {
    segments.push(state.study);
  }
  let hash = `#/${segments.join('/')}`;
  if (state.source && getSource(state.source)) {
    hash += `?source=${encodeURIComponent(state.source)}`;
  }
  return hash;
}
