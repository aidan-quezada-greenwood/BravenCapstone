import { useMemo } from 'react'
import { PEOPLE } from '../../data/people'
import type { Person, PortraitSpec } from '../../data/types'
import { useStore, type VolunteerApp } from '../../store'

const SKINS = ['#A8694A', '#6B4430', '#D9A57E', '#8A5A3E', '#E3B48F', '#5A3A28']
const HAIRS: PortraitSpec['hair'][] = ['short', 'bob', 'curly', 'bun', 'wavy', 'long']
const TOPS = ['#22406E', '#5E7F6E', '#B5502D', '#14284A']
const BGS = ['#EDC3AE', '#C9D6CF', '#DCCFE8', '#F1DDBF']

const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

export function volunteerToPerson(v: VolunteerApp): Person {
  const h = hash(v.id)
  return {
    id: v.id,
    name: v.name,
    role: 'Approved volunteer',
    title: v.title,
    org: v.org,
    location: 'Not shared',
    intro: v.offer,
    interests: v.interests,
    experience: [],
    offers: [v.offer],
    seeks: [],
    askMeAbout: v.offer,
    starters: ['Could we set up a short conversation?', 'What would you suggest I prepare?'],
    supportTypes: ['Career conversations'],
    portrait: { skin: SKINS[h % SKINS.length], hair: HAIRS[h % HAIRS.length], hairColor: '#1E1512', top: TOPS[h % TOPS.length], bg: BGS[h % BGS.length] },
    fictional: true,
  }
}

export function useDirectory(): Person[] {
  const apps = useStore((s) => s.volunteerApps)
  return useMemo(() => [...PEOPLE, ...apps.filter((a) => a.status === 'approved').map(volunteerToPerson)], [apps])
}
