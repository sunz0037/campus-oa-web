import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ROLES, WIDGET_MAP } from '../mocks/catalog'
import { localApi } from '../services/localApi'
import type { LayoutItem, RoleCode, SchoolSettings, ThemeName, WidgetSize } from '../types'

interface ToastItem {
  id: number
  text: string
}

interface AppState {
  role: RoleCode
  theme: ThemeName
  archived: boolean
  editing: boolean
  layout: LayoutItem[]
  settings: SchoolSettings
  toasts: ToastItem[]
  ready: boolean
}

interface AppContextValue extends AppState {
  setRole: (role: RoleCode) => void
  setTheme: (theme: ThemeName) => void
  setArchived: (v: boolean) => void
  setEditing: (v: boolean) => void
  setLayout: (layout: LayoutItem[]) => void
  addWidget: (id: string) => void
  removeWidget: (id: string) => void
  resizeWidget: (id: string, size: WidgetSize) => void
  moveWidget: (fromId: string, toId: string) => void
  resetLayout: () => void
  refreshSettings: () => Promise<void>
  setBoarding: (enabled: boolean) => Promise<void>
  toast: (text: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<RoleCode>('TEACHER')
  const [theme, setThemeState] = useState<ThemeName>('morning')
  const [archived, setArchived] = useState(false)
  const [editing, setEditing] = useState(false)
  const [layout, setLayoutState] = useState<LayoutItem[]>([])
  const [settings, setSettings] = useState<SchoolSettings>({ schoolName: '示范附属中学', boardingEnabled: true, city: '上海' })
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [ready, setReady] = useState(false)

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, text }])
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2400)
  }, [])

  useEffect(() => {
    document.body.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    document.body.classList.toggle('editing', editing)
  }, [editing])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const session = await localApi.getSession()
      const theme0 = localApi.getTheme()
      const layoutRes = await localApi.getLayout(session.activeRole)
      const settings0 = await localApi.getSettings()
      if (cancelled) return
      setRoleState(session.activeRole)
      setThemeState(theme0)
      document.body.setAttribute('data-theme', theme0)
      setLayoutState(layoutRes.layout)
      setSettings(settings0)
      setReady(true)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const setRole = useCallback((next: RoleCode) => {
    if (!ROLES[next]) return
    setRoleState(next)
    void localApi.saveRole(next)
    void localApi.getLayout(next).then((res) => setLayoutState(res.layout))
    setEditing(false)
  }, [])

  const setTheme = useCallback((next: ThemeName) => {
    setThemeState(next)
    localApi.saveTheme(next)
    document.body.setAttribute('data-theme', next)
  }, [])

  const persist = useCallback((next: LayoutItem[]) => {
    setLayoutState(next)
    void localApi.saveLayout(role, next).then(setLayoutState)
  }, [role])

  const value = useMemo<AppContextValue>(() => ({
    role,
    theme,
    archived,
    editing,
    layout,
    settings,
    toasts,
    ready,
    setRole,
    setTheme,
    setArchived,
    setEditing,
    setLayout: persist,
    addWidget: (id) => {
      if (layout.some((x) => x.id === id)) return
      persist([...layout, { id, size: WIDGET_MAP[id]?.def ?? '1x2' }])
    },
    removeWidget: (id) => persist(layout.filter((x) => x.id !== id)),
    resizeWidget: (id, size) => persist(layout.map((x) => (x.id === id ? { ...x, size } : x))),
    moveWidget: (fromId, toId) => {
      const from = layout.findIndex((x) => x.id === fromId)
      const to = layout.findIndex((x) => x.id === toId)
      if (from < 0 || to < 0 || from === to) return
      const next = [...layout]
      const [item] = next.splice(from, 1)
      next.splice(to, 0, item)
      persist(next)
    },
    resetLayout: () => {
      void localApi.resetLayout(role).then(setLayoutState)
      toast('已恢复默认书桌布局')
    },
    refreshSettings: async () => setSettings(await localApi.getSettings()),
    setBoarding: async (enabled) => {
      setSettings(await localApi.setBoardingEnabled(enabled, role))
      toast(enabled ? '已开启寄宿管理演示' : '已关闭寄宿：宿舍页签与宿舍信息将隐藏')
    },
    toast,
  }), [role, theme, archived, editing, layout, settings, toasts, ready, setRole, setTheme, persist, toast])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp 必须在 AppProvider 内使用')
  return ctx
}
