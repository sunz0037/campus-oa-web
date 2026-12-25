import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { AiContextInput, AiScene } from '../ai/campusAi'

export interface AiLaunch {
  scene?: AiScene
  prompt?: string
  context?: AiContextInput
  contextLabel?: string
}

interface AiContextValue {
  open: boolean
  launch: AiLaunch | null
  online: boolean
  sentNotices: string[]
  openAi: (launch?: AiLaunch) => void
  closeAi: () => void
  setOnline: (online: boolean) => void
  markSent: (noticeId: string) => void
}

const AiContext = createContext<AiContextValue | null>(null)

export function AiProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [launch, setLaunch] = useState<AiLaunch | null>(null)
  const [online, setOnline] = useState(true)
  const [sentNotices, setSentNotices] = useState<string[]>([])

  const openAi = useCallback((next?: AiLaunch) => {
    setLaunch(next ?? null)
    setOpen(true)
  }, [])

  const value = useMemo<AiContextValue>(() => ({
    open,
    launch,
    online,
    sentNotices,
    openAi,
    closeAi: () => setOpen(false),
    setOnline,
    markSent: (noticeId) => setSentNotices((prev) => (prev.includes(noticeId) ? prev : [...prev, noticeId])),
  }), [open, launch, online, sentNotices, openAi])

  return <AiContext.Provider value={value}>{children}</AiContext.Provider>
}

export function useAi() {
  const ctx = useContext(AiContext)
  if (!ctx) throw new Error('useAi 必须在 AiProvider 内使用')
  return ctx
}
