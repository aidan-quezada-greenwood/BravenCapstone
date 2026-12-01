import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Interest, Issue, IssueItem, Person } from './data/types'
import type { SearchResult, StudioItem } from './data/studio'
import { normalizeUrl, domainOf } from './data/studio'
import { NEXT_ISSUE_END, NEXT_ISSUE_START } from './data/issues'

export type Message = { id: string; from: 'me' | 'them'; text: string; at: string; simulated?: boolean }
export type Rsvp = { name: string; email: string; attendance?: string; at: string }
export type VolunteerApp = {
  id: string
  name: string
  email: string
  title: string
  org: string
  offer: string
  interests: Interest[]
  status: 'pending' | 'approved' | 'declined'
  submittedAt: string
}
export type Collection = { id: string; name: string; itemIds: string[] }
export type WatchedOrg = {
  id: string
  name: string
  domain: string
  seenUrls: string[]
  lastChecked: string | null
  lastResults: (SearchResult & { isNew: boolean })[]
  lastError?: string
}
export type Draft = { start: string; end: string; eventIds: string[]; opportunityIds: string[]; note: string }

type State = {
  // member
  connections: Record<string, string>
  threads: Record<string, Message[]>
  rsvps: Record<string, Rsvp>
  prefs: { interests: Interest[]; subscribed: boolean; directoryVisible: boolean; email: string }
  feedback: { issueId: string; useful: string; comment: string; at: string }[]
  internInterest: { name: string; email: string; role: string; at: string } | null
  subscribedEmail: string | null
  volunteerApps: VolunteerApp[]
  // studio
  items: Record<string, StudioItem>
  collections: Collection[]
  watchlist: WatchedOrg[]
  lastLive: { query: string; results: SearchResult[]; retrievedAt: string } | null
  liveVerifiedAt: string | null
  draft: Draft
  sent: Issue[]
  simulateOutage: boolean
}

type Actions = {
  connect: (personId: string) => void
  sendMessage: (personId: string, text: string) => void
  addReply: (personId: string, text: string) => void
  rsvp: (eventId: string, r: Omit<Rsvp, 'at'>) => void
  cancelRsvp: (eventId: string) => void
  setPrefs: (p: Partial<State['prefs']>) => void
  addFeedback: (f: Omit<State['feedback'][number], 'at'>) => void
  setInternInterest: (v: State['internInterest']) => void
  subscribe: (email: string) => void
  applyVolunteer: (a: Omit<VolunteerApp, 'id' | 'status' | 'submittedAt'>) => void
  reviewVolunteer: (id: string, status: 'approved' | 'declined') => void
  recordLive: (query: string, results: SearchResult[]) => void
  saveToCollection: (
    collectionId: string,
    r: { title: string; url: string; snippet: string; deadline: string | null; retrievedAt: string | null; origin: StudioItem['origin']; kind?: StudioItem['kind']; org?: string },
  ) => { ok: true; itemId: string } | { ok: false; reason: string }
  createCollection: (name: string) => { ok: true; id: string } | { ok: false; reason: string }
  removeFromCollection: (collectionId: string, itemId: string) => void
  deleteCollection: (collectionId: string) => void
  updateItem: (id: string, patch: Partial<StudioItem>) => { reReview: boolean }
  setStatus: (id: string, status: StudioItem['status'], note?: string) => void
  watch: (name: string, domain: string) => { ok: true; id: string } | { ok: false; reason: string }
  unwatch: (id: string) => void
  recordCheck: (id: string, results: SearchResult[] | null, error?: string) => void
  addToDraft: (itemId: string) => { ok: boolean; reason?: string }
  removeFromDraft: (itemId: string) => void
  moveInDraft: (itemId: string, dir: -1 | 1) => void
  setDraftNote: (note: string) => void
  markSent: (issue: Issue) => void
  setSimulateOutage: (v: boolean) => void
  reset: () => void
}

const now = () => new Date().toISOString()
const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 9)}`

const initial = (): State => ({
  connections: {},
  threads: {},
  rsvps: {},
  prefs: { interests: [], subscribed: true, directoryVisible: true, email: '' },
  feedback: [],
  internInterest: null,
  subscribedEmail: null,
  volunteerApps: [],
  items: {},
  collections: [
    { id: 'col-winter', name: 'Winter fellowships', itemIds: [] },
    { id: 'col-events', name: 'Events to consider', itemIds: [] },
  ],
  watchlist: [],
  lastLive: null,
  liveVerifiedAt: null,
  draft: { start: NEXT_ISSUE_START, end: NEXT_ISSUE_END, eventIds: [], opportunityIds: [], note: '' },
  sent: [],
  simulateOutage: false,
})

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initial(),
      connect: (personId) => set((s) => ({ connections: { ...s.connections, [personId]: s.connections[personId] ?? now() } })),
      sendMessage: (personId, text) =>
        set((s) => ({
          connections: { ...s.connections, [personId]: s.connections[personId] ?? now() },
          threads: { ...s.threads, [personId]: [...(s.threads[personId] ?? []), { id: uid('m'), from: 'me', text, at: now() }] },
        })),
      addReply: (personId, text) =>
        set((s) => ({ threads: { ...s.threads, [personId]: [...(s.threads[personId] ?? []), { id: uid('m'), from: 'them', text, at: now(), simulated: true }] } })),
      rsvp: (eventId, r) => set((s) => ({ rsvps: { ...s.rsvps, [eventId]: { ...r, at: now() } } })),
      cancelRsvp: (eventId) =>
        set((s) => {
          const r = { ...s.rsvps }
          delete r[eventId]
          return { rsvps: r }
        }),
      setPrefs: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),
      addFeedback: (f) => set((s) => ({ feedback: [...s.feedback, { ...f, at: now() }] })),
      setInternInterest: (v) => set({ internInterest: v }),
      subscribe: (email) => set((s) => ({ subscribedEmail: email, prefs: { ...s.prefs, subscribed: true, email } })),
      applyVolunteer: (a) => set((s) => ({ volunteerApps: [...s.volunteerApps, { ...a, id: uid('vol'), status: 'pending', submittedAt: now() }] })),
      reviewVolunteer: (id, status) => set((s) => ({ volunteerApps: s.volunteerApps.map((v) => (v.id === id ? { ...v, status } : v)) })),

      recordLive: (query, results) => {
        const t = now()
        set({ lastLive: { query, results, retrievedAt: t }, liveVerifiedAt: get().liveVerifiedAt ?? t })
      },
      createCollection: (name) => {
        const n = name.trim()
        if (!n) return { ok: false, reason: 'Name the collection first.' }
        if (get().collections.some((c) => c.name.toLowerCase() === n.toLowerCase())) return { ok: false, reason: `A collection called “${n}” already exists.` }
        const id = uid('col')
        set((s) => ({ collections: [...s.collections, { id, name: n, itemIds: [] }] }))
        return { ok: true, id }
      },
      saveToCollection: (collectionId, r) => {
        const s = get()
        const col = s.collections.find((c) => c.id === collectionId)
        if (!col) return { ok: false, reason: 'Choose a collection.' }
        const key = normalizeUrl(r.url)
        let existing = Object.values(s.items).find((i) => normalizeUrl(i.url) === key)
        if (existing && col.itemIds.includes(existing.id)) return { ok: false, reason: `Already saved in “${col.name}”.` }
        if (!existing) {
          existing = {
            id: uid('item'),
            kind: r.kind ?? 'opportunity',
            title: r.title,
            org: r.org ?? domainOf(r.url),
            url: r.url,
            domain: domainOf(r.url),
            description: r.snippet,
            whoFor: '',
            deadline: r.deadline,
            retrievedAt: r.retrievedAt,
            origin: r.origin,
            status: 'saved',
          }
        }
        const item = existing
        set((st) => ({
          items: { ...st.items, [item.id]: item },
          collections: st.collections.map((c) => (c.id === collectionId ? { ...c, itemIds: [...c.itemIds, item.id] } : c)),
        }))
        return { ok: true, itemId: item.id }
      },
      removeFromCollection: (collectionId, itemId) =>
        set((s) => ({ collections: s.collections.map((c) => (c.id === collectionId ? { ...c, itemIds: c.itemIds.filter((x) => x !== itemId) } : c)) })),
      deleteCollection: (collectionId) => set((s) => ({ collections: s.collections.filter((c) => c.id !== collectionId) })),
      updateItem: (id, patch) => {
        const it = get().items[id]
        if (!it) return { reReview: false }
        const material: (keyof StudioItem)[] = ['title', 'url', 'description', 'deadline', 'whoFor', 'org', 'date', 'time', 'tz', 'format', 'kind']
        const changed = material.some((k) => k in patch && patch[k] !== it[k])
        const reReview = it.status === 'approved' && changed
        const next: StudioItem = { ...it, ...patch, domain: patch.url ? domainOf(patch.url) : it.domain }
        if (reReview) {
          next.status = 'needs-review'
          next.reviewNote = 'Edited after approval. Review again before it can go in an issue.'
        }
        set((s) => {
          const d = s.draft
          return {
            items: { ...s.items, [id]: next },
            draft: reReview ? { ...d, eventIds: d.eventIds.filter((x) => x !== id), opportunityIds: d.opportunityIds.filter((x) => x !== id) } : d,
          }
        })
        return { reReview }
      },
      setStatus: (id, status, note) =>
        set((s) => {
          const it = s.items[id]
          if (!it) return {}
          const next: StudioItem = { ...it, status, reviewNote: note }
          if (status === 'approved') next.approved = { title: it.title, url: it.url, at: now() }
          const d = s.draft
          const draft = status === 'approved' ? d : { ...d, eventIds: d.eventIds.filter((x) => x !== id), opportunityIds: d.opportunityIds.filter((x) => x !== id) }
          return { items: { ...s.items, [id]: next }, draft }
        }),
      watch: (name, domain) => {
        const d = domain.trim().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '').toLowerCase()
        if (!name.trim() || !d || !d.includes('.')) return { ok: false, reason: 'Add the organization’s name and official domain, like riverbendhealth.org.' }
        if (get().watchlist.some((w) => w.domain === d)) return { ok: false, reason: `${d} is already on the watchlist.` }
        const id = uid('org')
        set((s) => ({ watchlist: [...s.watchlist, { id, name: name.trim(), domain: d, seenUrls: [], lastChecked: null, lastResults: [] }] }))
        return { ok: true, id }
      },
      unwatch: (id) => set((s) => ({ watchlist: s.watchlist.filter((w) => w.id !== id) })),
      recordCheck: (id, results, error) =>
        set((s) => ({
          watchlist: s.watchlist.map((w) => {
            if (w.id !== id) return w
            if (!results) return { ...w, lastError: error }
            const seen = new Set(w.seenUrls.map(normalizeUrl))
            const tagged = results.map((r) => ({ ...r, isNew: !seen.has(normalizeUrl(r.url)) }))
            return { ...w, lastError: undefined, lastChecked: now(), lastResults: tagged, seenUrls: [...w.seenUrls, ...tagged.filter((t) => t.isNew).map((t) => t.url)] }
          }),
        })),
      addToDraft: (itemId) => {
        const it = get().items[itemId]
        if (!it) return { ok: false, reason: 'Item not found.' }
        if (it.status !== 'approved') return { ok: false, reason: 'Approve this item before adding it to an issue.' }
        const d = get().draft
        const key = it.kind === 'event' ? 'eventIds' : 'opportunityIds'
        if (d[key].includes(itemId)) return { ok: false, reason: 'Already in this issue.' }
        set({ draft: { ...d, [key]: [...d[key], itemId] } })
        return { ok: true }
      },
      removeFromDraft: (itemId) => set((s) => ({ draft: { ...s.draft, eventIds: s.draft.eventIds.filter((x) => x !== itemId), opportunityIds: s.draft.opportunityIds.filter((x) => x !== itemId) } })),
      moveInDraft: (itemId, dir) =>
        set((s) => {
          const d = { ...s.draft }
          for (const key of ['eventIds', 'opportunityIds'] as const) {
            const arr = [...d[key]]
            const i = arr.indexOf(itemId)
            if (i >= 0) {
              const j = i + dir
              if (j < 0 || j >= arr.length) return {}
              ;[arr[i], arr[j]] = [arr[j], arr[i]]
              d[key] = arr
            }
          }
          return { draft: d }
        }),
      setDraftNote: (note) => set((s) => ({ draft: { ...s.draft, note } })),
      markSent: (issue) => set((s) => ({ sent: [...s.sent.filter((x) => x.id !== issue.id), issue] })),
      setSimulateOutage: (v) => set({ simulateOutage: v }),
      reset: () => set(initial()),
    }),
    { name: 'lead-connect-demo-v1', storage: createJSONStorage(() => localStorage), version: 1 },
  ),
)

/** Convert approved studio items into the snapshot shape the member Field Guide renders. */
export function studioItemToIssueItem(it: StudioItem): IssueItem {
  const approvedTitle = it.approved?.title ?? it.title
  const approvedUrl = it.approved?.url ?? it.url
  return {
    key: `st:${it.id}`,
    kind: it.kind,
    title: approvedTitle,
    org: it.org,
    url: approvedUrl,
    internal: false,
    label: it.origin === 'live' ? 'Sourced' : 'Sample',
    date: it.date,
    time: it.time,
    tz: it.tz,
    format: it.format,
    deadline: it.deadline,
    whoFor: it.whoFor || it.description,
    interests: [],
  }
}

export function buildDraftIssue(s: Pick<State, 'draft' | 'items' | 'sent'>, number: number): Issue {
  const pick = (ids: string[]) => ids.map((id) => s.items[id]).filter((x): x is StudioItem => !!x && x.status === 'approved').map(studioItemToIssueItem)
  return {
    id: s.draft.start,
    number,
    start: s.draft.start,
    end: s.draft.end,
    origin: 'studio',
    events: pick(s.draft.eventIds),
    opportunities: pick(s.draft.opportunityIds),
    note: s.draft.note || undefined,
  }
}

export type { Person }
