const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const parts = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return { y, m, d, dow: new Date(Date.UTC(y, m - 1, d)).getUTCDay() }
}

export const monthShort = (iso: string) => MONTHS[parts(iso).m - 1]
export const dayNum = (iso: string) => String(parts(iso).d)
export const fmtDate = (iso: string) => {
  const p = parts(iso)
  return `${DAYS[p.dow]}, ${MONTHS[p.m - 1]} ${p.d}`
}
export const fmtDateYear = (iso: string) => {
  const p = parts(iso)
  return `${MONTHS[p.m - 1]} ${p.d}, ${p.y}`
}
export const fmtRange = (a: string, b: string) => {
  const p = parts(a)
  const q = parts(b)
  if (p.y === q.y && p.m === q.m) return `${MONTHS[p.m - 1]} ${p.d}–${q.d}, ${q.y}`
  if (p.y === q.y) return `${MONTHS[p.m - 1]} ${p.d} – ${MONTHS[q.m - 1]} ${q.d}, ${q.y}`
  return `${MONTHS[p.m - 1]} ${p.d}, ${p.y} – ${MONTHS[q.m - 1]} ${q.d}, ${q.y}`
}
export const fmtStamp = (iso: string | null | undefined) => {
  if (!iso) return 'unknown time'
  const d = new Date(iso)
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })
}
export const isExternal = (url: string) => /^https?:\/\//.test(url)
export const hostOf = (url: string) => {
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return url
  }
}
