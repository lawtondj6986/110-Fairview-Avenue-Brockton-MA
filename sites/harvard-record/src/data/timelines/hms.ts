import type { TimelineEvent } from '../timelines.ts';

/** Harvard Medical School, George Church and Joseph Thakuria. */
export const hms: TimelineEvent[] = [
  {
    date: '2005 to 2007', iso: '2005',
    title: 'Direct gifts to the Church laboratory',
    body: 'Before the 2008 conviction, Epstein’s foundation supported Professor George Church’s research. Harvard’s report is cited for a total of $686,000.',
    kind: 'funding', state: 'verified',
    cites: [{ id: 'harvard-2020-report' }, { id: 'stat-2019-church' }],
  },
  {
    date: 'July 2012', iso: '2012-07',
    title: 'A $75 million donor capacity rating',
    body: 'The Crimson reported that Harvard Medical School’s development records generated a $75 million “active” donor rating for Epstein. A capacity rating estimates what a person could give. It is not a pledge, a gift or a solicitation. Harvard declined to comment.',
    kind: 'record', state: 'activity',
    cites: [{ id: 'crimson-2026-hms-rating' }],
  },
  {
    date: '2013', iso: '2013',
    title: 'Tissue sample and a dispute in the lab',
    body: 'STAT reported that a push to move one person’s sample ahead of others waiting for sequencing caused an uproar in the Church lab when the person was identified as Epstein, and that internal objections stopped any special treatment. Cell lines were derived from the sample that year. Professor Church confirmed the episode and said he had not personally pushed for special treatment.',
    kind: 'access', state: 'activity',
    cites: [{ id: 'stat-2026-tissue' }, { id: 'stat-2026-mystery' }],
  },
  {
    date: '2010 to 2015', iso: '2014',
    title: '$2 million from introduced donors',
    body: 'Harvard’s report records $2 million for Professor Church’s work from donors Epstein had introduced. The donors denied that he directed the gifts.',
    kind: 'funding', state: 'verified',
    cites: [{ id: 'harvard-2020-report' }],
  },
  {
    date: 'June 2014', iso: '2014-06',
    title: 'The Thakuria invoice',
    body: 'Dr Joseph Thakuria, then a physician at Massachusetts General Hospital, sent an invoice with an initial $2,000: $1,000 to sequence the exome and $1,000 to sequence fibroblasts. The same document priced further work that the record does not show was done.',
    kind: 'record', state: 'activity',
    cites: [{ id: 'cnn-2026-thakuria' }],
  },
  {
    date: 'August 2019', iso: '2019-08-05',
    title: 'Church apologises for continued contact',
    body: 'Professor Church publicly apologised for his contacts with Epstein after the 2008 conviction.',
    kind: 'response',
    cites: [{ id: 'stat-2019-church' }],
  },
  {
    date: 'February to March 2026', iso: '2026-02-06',
    title: 'Document release and new reporting',
    body: 'CNN, STAT and the Boston Globe reported on emails in the Justice Department release. Harvard’s widened review covers faculty named in the documents. No disciplinary finding concerning Professor Church or Dr Thakuria was located.',
    kind: 'record',
    cites: [{ id: 'cnn-2026-thakuria' }, { id: 'stat-2026-tissue' }, { id: 'globe-2026-spotlight' }, { id: 'crimson-2026-probe' }],
  },
];
