import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ROLE_SHORT, ROLES } from '../../mocks/catalog'
import { INLINE_NAV, PRIMARY_NAV, canAccess, modulesFor, pathToModule, studentsVisibleTo } from '../../permissions/rbac'
import { localApi } from '../../services/localApi'
import { useApp } from '../../store/AppContext'
import type { Student } from '../../types'
import { AiDrawer } from '../ai/AiDrawer'
import { useAi } from '../../store/AiContext'
import { NavIcon } from './icons'

const TITLES: Record<string, string> = {
  '/workspace': '我的书桌',
  '/attendance': '每日晨检',
  '/timetable': '课表与教学',
  '/exams': '考务与成绩',
  '/subjects': '学科与教研',
  '/lifecycle': '学年与分班',
  '/directory': '校园名录',
  '/system': '系统与配置',
  '/documents': '公文流转',
  '/notices': '校务通知',
  '/share': '家校分享中心',
}

export function AppShell() {
  const app = useApp()
  const ai = useAi()
  const loc = useLocation()
  const nav = useNavigate()
  const [expanded, setExpanded] = useState(true)
  const [roleOpen, setRoleOpen] = useState(false)
  const [noticeOpen, setNoticeOpen] = useState(false)
  const [cmdk, setCmdk] = useState(false)
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<Student[]>([])
  const [unread, setUnread] = useState(3)
  const role = ROLES[app.role]
  const mods = modulesFor(app.role)

  useEffect(() => {
    if (!app.ready) return
    const mod = pathToModule(loc.pathname)
    if (mod && !canAccess(app.role, mod)) nav('/workspace', { replace: true })
  }, [app.ready, app.role, loc.pathname, nav])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdk(true)
      }
      if (e.key === 'Escape') {
        setCmdk(false)
        setRoleOpen(false)
        setNoticeOpen(false)
        ai.closeAi()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [ai])

  useEffect(() => {
    void localApi.searchStudents(q).then((list) => setHits(studentsVisibleTo(app.role, list)))
  }, [q, cmdk, app.role])

  useEffect(() => {
    void localApi.listNotices().then((list) => setUnread(list.filter((n) => n.unread).length))
  }, [loc.pathname])

  const title = useMemo(() => {
    if (loc.pathname.startsWith('/students/')) return '学生 360° 档案'
    if (loc.pathname.startsWith('/reports/')) return '学期成长报告'
    const hit = Object.keys(TITLES).find((p) => loc.pathname.startsWith(p))
    return hit ? TITLES[hit] : '数字教工书桌'
  }, [loc.pathname])

  if (!app.ready) return <div className="app-shell"><div className="glass biz-panel">正在载入本地模拟工作台…</div></div>

  return (
    <div className="app-shell">
      <aside className={`glass sidebar ${expanded ? 'expanded force-expand' : ''}`}>
        <div>
          <div className="brand-row">
            <div className="brand-logo serif">校</div>
            <div className="nav-text">
              <div style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.2 }}>数字教工书桌</div>
              <div className="mono" style={{ fontSize: 10, color: 'var(--muted)' }}>Spatial Bento V4.5.2</div>
            </div>
          </div>
          <nav className="nav-list" aria-label="主导航">
            {PRIMARY_NAV.filter((n) => mods.includes(n.id)).map((n) => (
              <NavLink key={n.id} to={n.path} className={({ isActive }) => `nav-btn ${isActive ? 'active' : ''}`}>
                <NavIcon id={n.id} />
                <span className="nav-text" style={{ fontSize: 12.5, fontWeight: 600 }}>{n.label}</span>
                <span className="nav-tip">{n.label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="inline-nav">
            {INLINE_NAV.filter((n) => mods.includes(n.id)).map((n) => (
              <NavLink key={n.id} to={n.path} className={({ isActive }) => `nav-btn ${isActive ? 'active' : ''}`}>
                <NavIcon id={n.id} />
                <span className="nav-text" style={{ fontSize: 12.5, fontWeight: 600 }}>{n.label}</span>
                <span className="nav-tip">{n.label}</span>
              </NavLink>
            ))}
          </div>
        </div>
        <div style={{ paddingTop: 10, borderTop: '1px solid var(--divider)' }}>
          <button className="nav-btn" onClick={() => setExpanded((v) => !v)} title="展开/收起导航栏">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="13 17 18 12 13 7" /><polyline points="6 17 11 12 6 7" /></svg>
            <span className="nav-text" style={{ fontSize: 12, fontWeight: 600 }}>{expanded ? '收起导航' : '展开导航'}</span>
          </button>
        </div>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <div className="topbar-left">
            <h1 className="topbar-title">{title}</h1>
            <span className="topbar-sub">{app.archived ? '2025-2026 第二学期 · 归档只读' : '2026-2027 第一学期 · 第 17 教学周'}</span>
          </div>
          <div className="topbar-right">
            <select className="term-pill" value={app.archived ? 'archived' : 'active'} onChange={(e) => app.setArchived(e.target.value === 'archived')}>
              <option value="active">当前学期 · 操作态</option>
              <option value="archived">历史学期 · 归档只读</option>
            </select>
            <button className="glass cmdk-trigger" onClick={() => setCmdk(true)}><span>🔍 搜学生档案</span><span className="kbd mono">⌘K</span></button>
            <button className="glass ai-entry" onClick={() => ai.openAi()}>校园 AI 助手</button>
            <div className="popover-wrap">
              <button className="glass bell-btn" onClick={() => { setNoticeOpen((v) => !v); setRoleOpen(false) }}><span>🔔 校务通知</span><span className="bell-count mono">{unread}</span></button>
              {noticeOpen && (
                <div className="popover-panel open">
                  <div className="between" style={{ marginBottom: 6 }}><b>校务通知</b><button className="xs accent-c b" onClick={() => { setNoticeOpen(false); nav('/notices') }}>全部 ›</button></div>
                  <NoticePeek />
                </div>
              )}
            </div>
            <div className="glass theme-switch">
              {(['morning', 'afternoon', 'night'] as const).map((t) => (
                <button key={t} className={`theme-btn ${app.theme === t ? 'active' : ''}`} onClick={() => app.setTheme(t)}>
                  {t === 'morning' ? '清晨' : t === 'afternoon' ? '午后' : '晚自习'}
                </button>
              ))}
            </div>
            <div className="popover-wrap">
              <button className="glass role-btn" onClick={() => { setRoleOpen((v) => !v); setNoticeOpen(false) }}>
                <span className="role-avatar">{role.avatar}</span>
                <span>{role.name}</span>
                <span className="badge badge-accent">{role.title}</span>
              </button>
              {roleOpen && (
                <div className="popover-panel open" style={{ width: 320, padding: 8 }}>
                  <div className="xs muted" style={{ padding: '4px 10px 6px' }}>切换角色 · 书桌布局与组件库按角色独立保存</div>
                  {(Object.keys(ROLES) as Array<keyof typeof ROLES>).map((k) => {
                    const x = ROLES[k]
                    return (
                      <button key={k} className={`role-opt ${k === app.role ? 'current' : ''}`} onClick={() => { app.setRole(k); setRoleOpen(false); nav('/workspace') }}>
                        <span className="role-avatar">{x.avatar}</span>
                        <span style={{ flex: 1 }}>
                          <span style={{ display: 'block', fontSize: 12.5, fontWeight: 600 }}>{x.name} <span className="badge badge-accent" style={{ marginLeft: 4 }}>{ROLE_SHORT[k]}</span></span>
                          <span className="xs muted">{x.desc}</span>
                        </span>
                        {k === app.role ? <span className="accent-c b">✓</span> : null}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
            {loc.pathname.startsWith('/workspace') && (
              <button className={`glass edit-btn ${app.editing ? 'on' : ''}`} onClick={() => app.setEditing(!app.editing)}>{app.editing ? '完成编辑' : '✎ 编辑书桌'}</button>
            )}
          </div>
        </header>

        <main className="stage">
          {app.role === 'SYS_ADMIN' && (
            <div className="glass v451-banner admin show">
              <div><strong>🛡️ 系统管理员全权限运维兜底 · 强审计模式</strong>：开放全部模块与 24/24 小组件；业务写操作与敏感查看强制打标 admin_assist=true。</div>
              <span className="v451-pill">admin_assist=true</span>
            </div>
          )}
          {app.archived && (
            <div className="glass v451-banner archive show">
              <div><strong>📦 当前处于历史归档学期（只读模式）</strong>：业务写操作已锁定；书桌布局与个人便签仍可保存。</div>
              <span className="badge badge-warm">已归档</span>
            </div>
          )}
          <Outlet />
        </main>
      </div>

      {cmdk && (
        <div className="modal-mask open" onClick={() => setCmdk(false)}>
          <div className="spotlight-box" onClick={(e) => e.stopPropagation()}>
            <div className="spotlight-input-wrap">
              <span>🔍</span>
              <input className="spotlight-input" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="输入学生姓名或班级（如：李想 / 高二(3)班）..." />
              <span className="kbd mono">ESC</span>
            </div>
            <div className="spotlight-list">
              {hits.map((s) => (
                <button key={s.id} className="spotlight-item" onClick={() => { setCmdk(false); nav(`/students/${s.id}`) }}>
                  <span><b>{s.name}</b> <span className="muted">{s.className}</span></span>
                  <span className="xs muted">{s.status === 'ENROLLED' ? '在读' : s.status === 'SUSPENDED' ? '休学' : '转出'}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <AiDrawer />

      <div className="toast-wrap">
        {app.toasts.map((t) => <div key={t.id} className="toast">{t.text}</div>)}
      </div>
    </div>
  )
}

function NoticePeek() {
  const [list, setList] = useState<{ id: string; tag: string; title: string; time: string; unread: boolean }[]>([])
  useEffect(() => { void localApi.listNotices().then(setList) }, [])
  return (
    <>
      <div className="zebra-list">
      {list.slice(0, 4).map((n) => (
        <div key={n.id} className="li">
          <div className="li-main"><span className={`badge ${n.tag === '置顶' ? 'badge-warm' : 'badge-muted'}`}>{n.tag}</span><span className={`ellipsis ${n.unread ? 'b' : ''}`}>{n.title}</span></div>
          <span className="xs muted mono">{n.time}</span>
        </div>
      ))}
      </div>
    </>
  )
}
