import type { ReactNode } from 'react'

export function PageTabs({ tabs, value, onChange }: { tabs: [string, string][]; value: string; onChange: (id: string) => void }) {
  return (
    <div className="biz-tabs">
      {tabs.map(([id, label]) => (
        <button key={id} className={`biz-tab ${value === id ? 'active' : ''}`} onClick={() => onChange(id)}>{label}</button>
      ))}
    </div>
  )
}

export function KpiRow({ items }: { items: { label: string; value: string | number; tone?: string }[] }) {
  return (
    <div className="biz-kpis">
      {items.map((k) => (
        <div key={k.label} className="glass biz-kpi">
          <span className={`v ${k.tone ?? ''}`} style={String(k.value).length > 4 ? { fontSize: 18 } : undefined}>{k.value}</span>
          <span className="k">{k.label}</span>
        </div>
      ))}
    </div>
  )
}

export function Panel({ title, extra, children, fill = true }: { title?: string; extra?: ReactNode; children: ReactNode; fill?: boolean }) {
  return (
    <div className="glass biz-panel" style={{ flex: fill ? 1 : '0 0 auto' }}>
      {(title || extra) && (
        <div className="between">
          {title ? <div className="b" style={{ fontSize: 15 }}>{title}</div> : <span />}
          {extra}
        </div>
      )}
      {children}
    </div>
  )
}

export function ModeBadge({ mode }: { mode: '寄宿' | '走读' }) {
  return <span className={`badge ${mode === '寄宿' ? 'mode-board' : 'mode-day'}`}>{mode === '寄宿' ? '🏠 寄宿' : '🚶 走读'}</span>
}
