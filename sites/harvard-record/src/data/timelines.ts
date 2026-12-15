import type { EvidenceState } from './grades';

export interface TimelineEvent {
  date: string;          // display
  iso: string;           // machine-readable
  title: string;
  body: string;          // plain text or simple inline HTML
  kind: 'funding' | 'access' | 'response' | 'record';
  state?: EvidenceState;
  cites: { id: string; loc?: string }[];
}

export { ped } from './timelines/ped.ts';
export { hms } from './timelines/hms.ts';
export { reviews } from './timelines/reviews.ts';
export { before2008 } from './timelines/before2008.ts';
