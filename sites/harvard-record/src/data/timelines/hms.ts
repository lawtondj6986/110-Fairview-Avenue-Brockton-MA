import type { TimelineEvent } from '../timelines.ts';

/** Harvard Medical School and the Personal Genome Project. */
export const hms: TimelineEvent[] = [
  {
    date: '2005 to 2007', iso: '2005',
    title: 'A donation to the Church laboratory',
    body: 'STAT reported that Epstein made a donation to Professor George Church’s laboratory from 2005 to 2007. A correction on the article says it was unrestricted funding. STAT gives no amount. A footnote of Harvard’s 2020 report says: “Epstein had previously provided gifts totaling $686,000 to support Professor Church’s work.” The report does not date those gifts or say how many there were, and STAT’s dates and the report’s figure may not describe exactly the same gifts.',
    kind: 'funding', state: 'activity',
    cites: [{ id: 'stat-2019-church' }, { id: 'harvard-2020-report', loc: 'p. 13, footnote 8' }],
  },
  {
    date: '2006 (date of the related email)', iso: '2006',
    title: 'A budget line for the Personal Genome Project',
    body: 'Second-hand, as relayed by the Crimson from Bloomberg News’s account of emails from Epstein’s inbox: a few weeks before his 2006 indictment Epstein wrote of plans to fund the Personal Genome Project, and an itemised budget found in his email “showed plans to spend $1 million on the project”. The Crimson did not review the emails. A plan is not a gift, and no source read reports that the sum was paid. The sources read do not say that Professor Church knew of the budget. The Crimson wrote on 30 September 2025 that he did not respond to its requests for comment for that article.',
    kind: 'record', state: 'intent',
    cites: [{ id: 'crimson-2025-bloomberg-emails' }],
  },
  {
    date: '2010 to 2015', iso: '2010',
    title: '$2 million from introduced donors',
    body: 'Harvard’s 2020 report found that between 2010 and 2015 donors whom Epstein had introduced provided $2 million to support Professor Church’s work. It says the donors denied that Epstein directed their donations to Harvard, and that its review did not reveal anything to establish that the money came from Epstein. The report does not give the date of the gift; it quotes a Medical School development email of 17 December 2014 about “this gift”, and the Boston Globe places the gift in 2014.',
    kind: 'funding', state: 'verified',
    cites: [{ id: 'harvard-2020-report', loc: 'pp. 3, 15' }, { id: 'bacow-2020' }, { id: 'globe-2026-spotlight' }],
  },
  {
    date: 'July 2012', iso: '2012-07',
    title: 'A $75 million donor rating',
    body: 'The Crimson and Pablo Torre Finds Out reported, from Harvard’s internal development database, that Harvard Medical School generated a $75 million “active” donor rating for Epstein, placing his giving capacity between $50 million and $99.9 million. The article says the records do not explain why the rating was generated and do not show that Harvard accepted any new gift from Epstein after President Faust, in 2008, barred officials from soliciting money from him. A Harvard spokesperson declined to comment on the records and gave a statement about the scope of the 2020 report.',
    kind: 'record', state: 'activity',
    cites: [{ id: 'crimson-2026-hms-rating' }],
  },
  {
    date: 'Summer 2013', iso: '2013-06',
    title: 'A dispute over a sample',
    body: 'STAT reported that in the summer of 2013 the Personal Genome Project’s director of research learned that another member of the team was pushing to prioritise sequencing one sample, found that it was Epstein’s, and “immediately packed their belongings and headed for the exit, setting off a crisis in Church’s lab”; STAT wrote that interviews with lab members and emails it obtained “show that internal pushback succeeded in stopping any special treatment.” STAT wrote on 4 March 2026 that some of the documents in the Justice Department release “revealed” that, as part of the study, “cell lines containing Epstein’s DNA had been created in 2013”. The first article was read in the Boston Globe’s excerpt and in the part STAT shows without a subscription, the second in the part STAT shows without a subscription; the rest of each was not read. In the Boston Globe’s excerpt of the first, STAT reports that Professor Church verified the details and said he had not personally pushed for special treatment.',
    kind: 'access', state: 'activity', rows: ['G-01', 'G-02'],
    cites: [{ id: 'stat-2026-tissue' }, { id: 'stat-2026-mystery' }, { id: 'globe-2026-church-tissue' }],
  },
  {
    date: 'February 2014', iso: '2014-02',
    title: 'A funding proposal from a physician',
    body: 'CNN reported that a physician who was then a senior doctor at Massachusetts General Hospital sent Epstein a proposal asking him to fund a private project to sequence his patients’ genomes. The physician told CNN that early discussions about Epstein funding research “never materialized”. CNN states that he “is not accused of any wrongdoing”.',
    kind: 'record', state: 'intent',
    cites: [{ id: 'cnn-2026-thakuria' }],
  },
  {
    date: 'June 2014', iso: '2014-06',
    title: 'The invoice and a $2,000 cheque',
    body: 'CNN reported that the physician sent an invoice with an initial $2,000: $1,000 to sequence the exome and $1,000 to sequence fibroblasts. Epstein’s staff sent a $2,000 cheque the same day, and the physician confirmed a cheque for that amount. CNN reported that the full breadth of the projects on the invoice would have cost $193,400, and did not find a record of payment beyond the $2,000. The physician told CNN he regrets not having known more about Epstein’s background and crimes.',
    kind: 'record', state: 'activity',
    cites: [{ id: 'cnn-2026-thakuria' }],
  },
  {
    date: 'July 2014', iso: '2014-07',
    title: 'An investment company is named',
    body: 'CNN reported, from released emails and public records, that Epstein and Professor Church exchanged emails about an investment company, for which Epstein picked the name “Georgarage” from three Church suggested and which his lawyer registered in Delaware. CNN found no evidence in the released files that Epstein ultimately invested in any of the three companies discussed. Professor Church did not reply to CNN’s requests for comment. CNN states that he has not been accused of any wrongdoing in relation to Epstein’s crimes.',
    kind: 'record', state: 'activity',
    cites: [{ id: 'cnn-2026-donations' }],
  },
  {
    date: 'August 2019', iso: '2019-08-05',
    title: 'Church apologises',
    body: 'Professor Church told STAT: “I certainly apologize for my poor awareness and judgment.” He said he had met and spoken with Epstein after the 2008 conviction, including six phone calls and meetings in 2014.',
    kind: 'response',
    cites: [{ id: 'stat-2019-church' }],
  },
  {
    date: 'February 2026', iso: '2026-02-24',
    title: 'Church responds on the 2013 dispute',
    body: 'STAT reported on 24 February 2026, in an excerpt published by the Boston Globe, that Professor Church verified the details of the 2013 incident and “clarified that he had not personally pushed for Epstein to receive any special treatment within his study”. He said he had been made aware of Epstein’s crimes at the time of the 2008 conviction and had been influenced by colleagues who downplayed their severity. Of the staff who objected in 2013 he said: “in retrospect they were right.” The rest of the article could not be read.',
    kind: 'response',
    cites: [{ id: 'globe-2026-church-tissue' }],
  },
  {
    date: 'February to May 2026', iso: '2026-02-06',
    title: 'Document release and new reporting',
    body: 'CNN, STAT, the Boston Globe and the Crimson reported on documents in the Justice Department release and on Harvard’s development database. A Harvard spokesperson confirmed that its review would cover professors shown in the files to have corresponded with Epstein. The sources read report no finding by Harvard about Professor Church or the physician arising from these documents.',
    kind: 'record',
    cites: [{ id: 'cnn-2026-thakuria' }, { id: 'cnn-2026-donations' }, { id: 'stat-2026-tissue' }, { id: 'globe-2026-spotlight' }, { id: 'crimson-2026-probe' }, { id: 'crimson-2026-hms-rating' }],
  },
];
