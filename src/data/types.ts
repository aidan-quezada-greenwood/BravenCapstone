export type Interest = 'business' | 'data' | 'community' | 'storytelling' | 'health'

export const INTERESTS: { id: Interest; label: string }[] = [
  { id: 'business', label: 'Business & entrepreneurship' },
  { id: 'data', label: 'Data & technology' },
  { id: 'community', label: 'Community & philanthropy' },
  { id: 'health', label: 'Health' },
  { id: 'storytelling', label: 'Marketing & storytelling' },
]

export const interestLabel = (i: Interest) => INTERESTS.find((x) => x.id === i)?.label ?? i

export type PortraitSpec = {
  skin: string
  hair: 'curly' | 'bob' | 'short' | 'bun' | 'long' | 'locs' | 'buzz' | 'wavy' | 'hijab'
  hairColor: string
  top: string
  bg: string
  glasses?: boolean
  earrings?: boolean
}

export type PersonRole = 'Alum' | 'Current participant' | 'Approved volunteer'

export type Person = {
  id: string
  name: string
  pronouns?: string
  role: PersonRole
  cohort?: string
  title: string
  org: string
  location: string
  intro: string
  interests: Interest[]
  experience: string[]
  offers: string[]
  seeks: string[]
  askMeAbout: string
  starters: string[]
  supportTypes: SupportType[]
  portrait: PortraitSpec
  featured?: boolean
  fictional: true
}

export type SupportType = 'Career conversations' | 'Mock interviews' | 'Résumé review' | 'Mentoring' | 'Introductions' | 'Looking for advice'

export type EventFormat = 'Virtual' | 'In person' | 'Hybrid'

export type LeadEvent = {
  id: string
  title: string
  host: string
  hostPersonId?: string
  audience: string
  purpose: string
  date: string // ISO date yyyy-mm-dd
  start: string // "6:00 PM"
  end: string
  tz: string // "CT"
  format: EventFormat
  location: string
  cost: string
  registration: { kind: 'internal'; note: string } | { kind: 'external'; url: string; note: string }
  interests: Interest[]
  label: 'Sample' | 'Live listing'
}

export type Opportunity = {
  id: string
  title: string
  org: string
  deadline: string | null // ISO or null when unknown
  deadlineNote?: string
  whoFor: string
  url: string
  sourceLabel: string
  interests: Interest[]
  label: 'Sample' | 'Proposed' | 'Sourced'
  internal?: boolean
}

/** A snapshot of a listing as it appears in an issue. Frozen when an issue is sent. */
export type IssueItem = {
  key: string
  kind: 'event' | 'opportunity'
  title: string
  org: string
  url: string
  internal: boolean
  label: 'Sample' | 'Proposed' | 'Sourced' | 'Live listing'
  // event
  eventId?: string
  date?: string
  time?: string
  tz?: string
  format?: string
  // opportunity
  deadline?: string | null
  whoFor?: string
  interests: Interest[]
  hostPersonId?: string
  featured?: boolean
}

export type Issue = {
  id: string
  number: number
  start: string
  end: string
  edition?: Interest | 'general'
  events: IssueItem[]
  opportunities: IssueItem[]
  storyPersonId?: string
  note?: string
  sentAt?: string
  origin: 'seed' | 'studio'
}
