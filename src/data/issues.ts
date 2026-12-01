import type { Interest, Issue, IssueItem, LeadEvent, Opportunity } from './types'
import { EVENTS, OPPORTUNITIES, RENEE_EVENT_ID } from './listings'
import { RENEE_ID } from './people'

export const TODAY = '2026-12-01'

export function eventToItem(e: LeadEvent): IssueItem {
  return {
    key: `ev:${e.id}`,
    kind: 'event',
    title: e.title,
    org: e.host,
    url: e.registration.kind === 'external' ? e.registration.url : `/events/${e.id}`,
    internal: e.registration.kind === 'internal',
    label: e.label,
    eventId: e.id,
    date: e.date,
    time: `${e.start}–${e.end}`,
    tz: e.tz,
    format: e.format,
    interests: e.interests,
    hostPersonId: e.id === RENEE_EVENT_ID ? RENEE_ID : undefined,
  }
}

export function oppToItem(o: Opportunity): IssueItem {
  return {
    key: `op:${o.id}`,
    kind: 'opportunity',
    title: o.title,
    org: o.org,
    url: o.url,
    internal: !!o.internal,
    label: o.label,
    deadline: o.deadline,
    whoFor: o.deadlineNote ? `${o.whoFor}` : o.whoFor,
    interests: o.interests,
  }
}

const ev = (id: string) => eventToItem(EVENTS.find((e) => e.id === id)!)
const op = (id: string) => oppToItem(OPPORTUNITIES.find((o) => o.id === id)!)

/** The complete issue members see on first visit. */
export const CURRENT_ISSUE: Issue = {
  id: '2026-12-01',
  number: 7,
  start: '2026-12-01',
  end: '2026-12-21',
  origin: 'seed',
  sentAt: '2026-12-01T14:00:00Z',
  storyPersonId: RENEE_ID,
  note: 'Winter meetup RSVPs close Dec 16. Peer mentor interest for summer 2027 is open now.',
  events: [{ ...ev(RENEE_EVENT_ID), featured: true }, ev('mock-interview-night'), ev('giving-circles-101'), ev('nonprofit-finance-breakfast'), ev('portfolio-review'), ev('across-cohorts-winter')],
  opportunities: [op('health-data-fellowship'), op('marketing-internship'), op('junior-board'), op('peer-mentors-2027'), op('small-business-fellowship')],
}

// Events sort by date in the issue too, but the featured career conversation leads.
const past = (id: string, n: number, start: string, end: string, evs: IssueItem[], ops: IssueItem[]): Issue => ({
  id,
  number: n,
  start,
  end,
  origin: 'seed',
  sentAt: `${start}T14:00:00Z`,
  events: evs,
  opportunities: ops,
})

const pastEvent = (key: string, title: string, org: string, date: string, time: string, tz: string, format: string, interests: Interest[]): IssueItem => ({
  key, kind: 'event', title, org, url: '', internal: true, label: 'Sample', date, time, tz, format, interests,
})
const pastOpp = (key: string, title: string, org: string, deadline: string | null, whoFor: string, interests: Interest[]): IssueItem => ({
  key, kind: 'opportunity', title, org, url: 'https://example.org/archive', internal: false, label: 'Sample', deadline, whoFor, interests,
})

export const PAST_ISSUES: Issue[] = [
  past('2026-11-10', 6, '2026-11-10', '2026-11-30',
    [pastEvent('p6a', 'Fall alumni mixer', 'LEAD Connect', '2026-11-13', '6:00–8:00 PM', 'CT', 'In person', ['community']),
     pastEvent('p6b', 'Résumé clinic for business roles', 'Lena Brooks', '2026-11-18', '5:30–6:30 PM', 'CT', 'Virtual', ['business'])],
    [pastOpp('p6c', 'Spring analytics internship', 'Northside Analytics', '2026-11-28', 'Students with spreadsheet or SQL experience.', ['data']),
     pastOpp('p6d', 'Volunteer: holiday coat drive', 'Westside Neighbors Pantry', null, 'Anyone in Chicago with a free Saturday.', ['community'])]),
  past('2026-10-20', 5, '2026-10-20', '2026-11-09',
    [pastEvent('p5a', 'Intro to SQL study group', 'Daniel Okafor', '2026-10-22', '6:00–7:00 PM', 'ET', 'Virtual', ['data']),
     pastEvent('p5b', 'Neighborhood volunteer fair', 'Bridgeway Community Fund', '2026-11-01', '10:00 AM–1:00 PM', 'CT', 'In person', ['community'])],
    [pastOpp('p5c', 'Communications fellowship', 'Lakefront Nonprofit Alliance', '2026-11-05', 'Recent grads interested in nonprofit storytelling.', ['storytelling'])]),
  past('2026-09-29', 4, '2026-09-29', '2026-10-19',
    [pastEvent('p4a', 'First-job money basics', 'Marcus Bell', '2026-10-02', '7:00–8:00 PM', 'CT', 'Virtual', ['business'])],
    [pastOpp('p4b', 'Health equity research assistant', 'Riverbend Community Health', '2026-10-15', 'Students with an interest in public health research.', ['health', 'data'])]),
]

export const NEXT_ISSUE_START = '2026-12-22'
export const NEXT_ISSUE_END = '2027-01-11'

/** Tailor an issue for an interest edition. General items stay; matching items move up and get a marker. */
export function applyEdition(issue: Issue, edition: Interest | 'general'): Issue {
  if (edition === 'general') return { ...issue, edition }
  const rank = (i: IssueItem) => (i.interests.includes(edition) ? 0 : 1)
  const sortStable = (arr: IssueItem[]) => arr.map((x, idx) => ({ x, idx })).sort((a, b) => rank(a.x) - rank(b.x) || a.idx - b.idx).map((y) => y.x)
  return { ...issue, edition, events: sortStable(issue.events), opportunities: sortStable(issue.opportunities) }
}
