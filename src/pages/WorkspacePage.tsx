import { useEffect, useRef, useState } from 'react'
import { CATS, ROLE_SHORT, ROLES, WIDGET_MAP, WIDGETS } from '../mocks/catalog'
import { isLockedWidget, visibleWidgets } from '../permissions/rbac'
import { useApp } from '../store/AppContext'
import { WidgetBody } from '../components/widgets/WidgetBody'

export function WorkspacePage() {
  const app = useApp()
  const scrollRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const [libOpen, setLibOpen] = useState(false)
  const [libCat, setLibCat] = useState('all')
  const [libQ, setLibQ] = useState('')
  const vis = visibleWidgets(app.role)

  useEffect(() => {
    const fit = () => {
      const sc = scrollRef.current
      const grid = gridRef.current
      if (!sc || !grid) return
      const cs = getComputedStyle(sc)
      const padT = parseFloat(cs.paddingTop) || 0
      const padB = parseFloat(cs.paddingBottom) || 0
      const avail = sc.clientHeight - padT - padB
      const gap = parseFloat(getComputedStyle(grid).rowGap) || 24
      const raw = (avail - 4 * gap) / 5
      const rowH = Math.round(Math.min(220, Math.max(112, raw)) * 100) / 100
      const k = Math.min(1.2, Math.max(0.96, 1 + (rowH - 124) / 124 * 0.26))
      document.documentElement.style.setProperty('--desk-row-h', `${rowH}px`)
      document.documentElement.style.setProperty('--desk-k', k.toFixed(3))
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [app.layout, app.editing, app.role])

  const libList = vis.filter((w) => (libCat === 'all' || w.cat === libCat) && (!libQ || w.name.includes(libQ) || w.desc.includes(libQ)))

  return (
    <>
      {app.editing && (
        <div className="glass edit-bar" style={{ display: 'flex' }}>
          <div className="row"><span className="pulse-dot" /><b>书桌编辑中</b><span className="xs muted">拖拽重排 · 切换档位 · 必留卡片不可删除</span></div>
          <div className="row">
            <span className="xs muted">当前 {app.layout.length} 卡 · 可用 {vis.length}/24</span>
            <button className="btn btn-primary btn-sm" onClick={() => setLibOpen(true)}>+ 添加组件</button>
            <button className="btn btn-subtle btn-sm" onClick={app.resetLayout}>↺ 恢复默认 4×5 书桌</button>
            <button className="btn btn-subtle btn-sm" onClick={() => app.setEditing(false)}>✓ 完成编辑</button>
          </div>
        </div>
      )}
      <div ref={scrollRef} className="desk-scroll">
        <div ref={gridRef} className="desk-grid">
          {app.layout.map((item) => {
            const w = WIDGET_MAP[item.id]
            if (!w) return null
            const locked = isLockedWidget(app.role, w.id)
            return (
              <section
                key={item.id}
                className={`widget sz-${item.size}`}
                draggable={app.editing}
                onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  const from = e.dataTransfer.getData('text/plain')
                  if (from) app.moveWidget(from, item.id)
                }}
              >
                {app.editing && !locked && <button className="w-ctl w-remove" onClick={() => app.removeWidget(item.id)}>×</button>}
                {app.editing && locked && <span className="w-ctl w-lock">🔒<span className="tip">当前角色必留模块，支持移动与调整尺寸，不可删除</span></span>}
                {app.editing && (
                  <span className="w-ctl w-size">
                    {w.sizes.map((sz) => (
                      <button key={sz} className={item.size === sz ? 'on' : ''} onClick={() => app.resizeWidget(item.id, sz)}>{sz}</button>
                    ))}
                  </span>
                )}
                <div className="card glass">
                  <WidgetBody id={item.id} size={item.size} />
                </div>
              </section>
            )
          })}
        </div>
      </div>

      {libOpen && (
        <div className="drawer-mask nodim open">
          <div className="drawer-panel" id="lib-panel">
            <div className="between"><b>自定义小组件库</b><button className="btn btn-subtle btn-sm" onClick={() => setLibOpen(false)}>关闭</button></div>
            <input className="lib-search" value={libQ} onChange={(e) => setLibQ(e.target.value)} placeholder="搜索组件名称或说明" />
            <div className="lib-tabs">
              <button className={`lib-tab ${libCat === 'all' ? 'on' : ''}`} onClick={() => setLibCat('all')}>全部</button>
              {Object.entries(CATS).map(([k, v]) => (
                <button key={k} className={`lib-tab ${libCat === k ? 'on' : ''}`} onClick={() => setLibCat(k)}>{v}</button>
              ))}
            </div>
            <div className="lib-foot-note">当前角色：<b>{ROLE_SHORT[app.role]} · {ROLES[app.role].name}</b> ｜ 可见 <b className="accent-c">{vis.length}</b> / 24
              <br />必留卡片：{WIDGETS.filter((w) => isLockedWidget(app.role, w.id)).map((w) => w.name).join('、') || '无'}
            </div>
            <div className="scroll-y" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {libList.map((w) => {
                const added = app.layout.some((x) => x.id === w.id)
                return (
                  <div key={w.id} className={`lib-item ${added ? 'added' : ''}`}>
                    <div className="mini"><div className="mh">{w.icon} {w.name}</div><div className="mb"><i className="ln" /><i className="ln" /><i className="ln" /></div></div>
                    <div>
                      <div className="between"><b>{w.name}</b><span className="sz-tag">{w.def}</span></div>
                      <div className="xs muted">{w.desc}</div>
                      <div className="row" style={{ marginTop: 8 }}>
                        {added ? <span className="badge badge-muted">已添加</span> : <button className="btn btn-primary btn-sm" onClick={() => app.addWidget(w.id)}>添加</button>}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
