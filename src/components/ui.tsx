import { useEffect, useRef, useState, type ReactNode } from 'react'
import { create } from 'zustand'

const TAG_TEXT: Record<string, string> = {
  Sample: 'Sample',
  Proposed: 'Proposed',
  Sourced: 'Sourced listing',
  'Live listing': 'Sourced listing',
  Fictional: 'Fictional profile',
  Simulated: 'Simulated',
}

export function Tag({ kind, children }: { kind: string; children?: ReactNode }) {
  return <span className={`tag tag-${kind.toLowerCase().replace(/\s+/g, '-')}`}>{children ?? TAG_TEXT[kind] ?? kind}</span>
}

/* ---------- toasts ---------- */
type Toast = { id: number; text: string; tone: 'ok' | 'info' | 'error' }
const useToasts = create<{ list: Toast[]; push: (t: Omit<Toast, 'id'>) => void; drop: (id: number) => void }>((set) => ({
  list: [],
  push: (t) => {
    const id = Date.now() + Math.random()
    set((s) => ({ list: [...s.list, { ...t, id }] }))
    setTimeout(() => set((s) => ({ list: s.list.filter((x) => x.id !== id) })), 4200)
  },
  drop: (id) => set((s) => ({ list: s.list.filter((x) => x.id !== id) })),
}))
export const toast = (text: string, tone: Toast['tone'] = 'ok') => useToasts.getState().push({ text, tone })

export function Toasts() {
  const list = useToasts((s) => s.list)
  return (
    <div className="toasts" role="status" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className={`toast toast-${t.tone}`}>{t.text}</div>
      ))}
    </div>
  )
}

/* ---------- confirm dialog ---------- */
export function ConfirmButton({
  label,
  title,
  body,
  confirmLabel,
  onConfirm,
  className = 'btn ghost',
}: {
  label: string
  title: string
  body: ReactNode
  confirmLabel: string
  onConfirm: () => void
  className?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button type="button" className={className} onClick={() => ref.current?.showModal()}>
        {label}
      </button>
      <dialog ref={ref} className="dialog" aria-labelledby={`dlg-${label}`}>
        <h2 id={`dlg-${label}`}>{title}</h2>
        <div className="dialog-body">{body}</div>
        <div className="row">
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              onConfirm()
              ref.current?.close()
            }}
          >
            {confirmLabel}
          </button>
          <button type="button" className="btn ghost" onClick={() => ref.current?.close()} autoFocus>
            Cancel
          </button>
        </div>
      </dialog>
    </>
  )
}

/* ---------- field with inline validation ---------- */
export function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string
  label: string
  error?: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      {children}
      {error && (
        <p className="field-error" id={`${id}-err`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

export function useDocumentTitle(t: string) {
  useEffect(() => {
    document.title = t ? `${t} | LEAD Connect` : 'LEAD Connect'
  }, [t])
}

export function CopyButton({ text, label = 'Copy text' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className="btn ghost small"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setDone(true)
          setTimeout(() => setDone(false), 1800)
        } catch {
          toast('Copy is blocked in this browser. Select the text instead.', 'error')
        }
      }}
    >
      {done ? 'Copied' : label}
    </button>
  )
}
