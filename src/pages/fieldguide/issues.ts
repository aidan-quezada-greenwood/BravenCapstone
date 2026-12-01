import { useMemo } from 'react'
import { CURRENT_ISSUE, PAST_ISSUES } from '../../data/issues'
import type { Issue } from '../../data/types'
import { useStore } from '../../store'

export function useAllIssues(): Issue[] {
  const sent = useStore((s) => s.sent)
  return useMemo(() => [...sent, CURRENT_ISSUE, ...PAST_ISSUES].sort((a, b) => b.start.localeCompare(a.start)), [sent])
}
