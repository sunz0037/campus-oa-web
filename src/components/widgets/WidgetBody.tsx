import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { QUICK_ENTRIES, WIDGET_MAP } from '../../mocks/catalog'
import { ATTENDANCE_TODAY } from '../../mocks/attendanceMonth'
import { PERIODS } from '../../mocks/ops'
import { DEMO_TODAY } from '../../mocks/timetable'
import { localApi } from '../../services/localApi'
import { useApp } from '../../store/AppContext'
import type { DocItem, NoticeItem, StickyNote, Student, TodoItem, WidgetSize } from '../../types'

function Head({ icon, title, right }: { icon: string; title: string; right?: ReactNode }) {
  return (
    <div className="card-head">
      <span className="card-title"><span>{icon}</span><span className="ellipsis">{title}</span></span>
      <span className="head-actions row" style={{ gap: 6 }}>{right}</span>
    </div>
  )
}

export function WidgetBody({ id, size }: { id: string; size: WidgetSize }) {
  const nav = useNavigate()
  const app = useApp()
  const w = WIDGET_MAP[id]
  const go = (path?: string) => { if (path) nav(path) }

  if (id === 'docs') return <DocsWidget size={size} />
  if (id === 'calendar') return <CalendarWidget size={size} />
  if (id === 'countdown') return <CountdownWidget size={size} />
  if (id === 'timetable') return <TimetableWidget size={size} />
  if (id === 'attendance') return <AttendanceWidget size={size} />
  if (id === 'leave') return <LeaveWidget size={size} />
  if (id === 'notices') return <NoticesWidget size={size} />
  if (id === 'notes') return <NotesWidget />
  if (id === 'checklist') return <ChecklistWidget />
  if (id === 'pomodoro') return <PomoWidget size={size} />
  if (id === 'shortcuts') return <ShortcutsWidget size={size} />
  if (id === 'links') return <LinksWidget size={size} />
  if (id === 'focus') return <FocusWidget />
  if (id === 'contacts') return <ContactsWidget />
  if (id === 'birthday') return <BirthdayWidget size={size} />
  if (id === 'progress') return <ProgressWidget />
  if (id === 'exams') return <ExamsWidget />
  if (id === 'swap') return <SwapWidget />
  if (id === 'compare') return <CompareWidget />
  if (id === 'radar') return <RadarWidget />
  if (id === 'pulse') return <PulseWidget />
  if (id === 'conflict') return <ConflictWidget />
  if (id === 'transfer') return <TransferWidget size={size} />
  if (id === 'audit') return <AuditWidget />

  return (
    <>
      <Head icon={w?.icon ?? '•'} title={w?.name ?? id} right={<button className="xs accent-c b" onClick={() => go(w?.route)}>进入 ›</button>} />
      <div className="card-body"><div className="muted">{w?.desc}</div></div>
      <span hidden>{app.role}</span>
    </>
  )
}

function DocsWidget({ size }: { size: WidgetSize }) {
  const app = useApp()
  const nav = useNavigate()
  const [docs, setDocs] = useState<DocItem[]>([])
  const reload = () => { void localApi.listDocs(app.role).then((list) => setDocs(list.filter((d) => d.tab === 'PENDING'))) }
  useEffect(() => { reload() }, [app.role])
  const vis = docs.slice(0, 3)
  const act = async (id: string, action: 'APPROVE' | 'REJECT') => {
    if (app.archived) { app.toast('历史归档学期仅支持只读查阅'); return }
    await localApi.actDoc(id, action, app.role)
    app.toast(action === 'APPROVE' ? '已盖章同意并写入已办' : '已退回')
    reload()
  }
  if (!vis.length) {
    return <><Head icon="📑" title="中央公文堆" /><div className="card-body" style={{ alignItems: 'center', justifyContent: 'center' }}><div className="b">全部处理完毕</div></div></>
  }
  if (size === '2x2') {
    return (
      <>
        <Head icon="📑" title="中央公文堆" right={<button className="xs accent-c b" onClick={() => nav('/documents')}>已办台账 ›</button>} />
        <div className="card-body">
          {vis.map((d) => (
            <div key={d.id} className="li">
              <div className="li-main"><span className="badge badge-warm">{d.tag}</span><span className="ellipsis">{d.title}</span></div>
              <div className="row">
                <button className="btn btn-subtle btn-sm" onClick={() => void act(d.id, 'REJECT')}>退回</button>
                <button className="btn btn-primary btn-sm" onClick={() => void act(d.id, 'APPROVE')}>同意</button>
              </div>
            </div>
          ))}
        </div>
      </>
    )
  }
  return (
    <>
      <Head icon="📑" title="中央公文堆" right={<><span className="badge badge-warm mono">待办 {docs.length}</span><button className="xs accent-c b" onClick={() => nav('/documents')}>已办台账 ›</button></>} />
      <div className="card-body">
        <div className="doc-stack-stage">
          <div className="doc-stack">
            {[...vis].reverse().map((d, idx) => {
              const i = vis.length - 1 - idx
              return (
                <article key={d.id} className={`doc-sheet doc-layer-${i}`}>
                  <div>
                    <div className="between" style={{ marginBottom: 5 }}>
                      <div className="row"><span className="badge badge-warm">{d.tag}</span><span className="mono xs muted">{d.code}</span></div>
                      <span className="mono xs muted">{d.time}</span>
                    </div>
                    <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 15, fontWeight: 700 }}>{d.title}</span>
                      {d.studentId && <button className="badge badge-accent" onClick={() => nav(`/students/${d.studentId}`)}>查阅 {d.studentName} 360°档案</button>}
                    </div>
                    <div className="xs muted">申请人：{d.who}</div>
                    <p style={{ fontSize: 12, lineHeight: 1.45, opacity: 0.88 }}>{d.desc}</p>
                    <div className="facts" style={{ marginTop: 8 }}>
                      <div className="fact"><span className="k">请假时段</span><span className="v">{d.title.includes('2 天') ? '12/21–12/22 全天' : '12/22 全天'}</span></div>
                      <div className="fact"><span className="k">返校时间</span><span className="v">12/22 早读</span></div>
                      <div className="fact"><span className="k">本学期累计</span><span className="v">事假 1 次 / 病假 1 次</span></div>
                      <div className="fact"><span className="k">考务冲突</span><span className="v">无考试冲突 ✓</span></div>
                    </div>
                    <div className="flow-chain" style={{ marginTop: 8 }}>
                      <span className="st done">家长 H5 发起 ✓</span><span className="arr">→</span><span className="st cur">教师同权审批 ●</span><span className="arr">→</span><span className="st">晨检自动联动</span>
                    </div>
                  </div>
                  {i === 0 && (
                    <div className="between" style={{ paddingTop: 7, borderTop: '1px solid var(--divider)' }}>
                      <span className="xs muted">下方还有 {Math.max(0, docs.length - 1)} 份待处理</span>
                      <div className="row">
                        <button className="btn btn-subtle btn-sm" onClick={() => void act(d.id, 'REJECT')}>× 退回</button>
                        <button className="btn btn-primary btn-sm" onClick={() => void act(d.id, 'APPROVE')}>✓ 盖章同意</button>
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}

function monthCells(year: number, month: number) {
  const first = new Date(year, month - 1, 1)
  const lead = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, month, 0).getDate()
  const prevDays = new Date(year, month - 1, 0).getDate()
  const cells: { key: string; day: number; other: boolean; today: boolean }[] = []
  for (let i = lead - 1; i >= 0; i--) cells.push({ key: `p${prevDays - i}`, day: prevDays - i, other: true, today: false })
  for (let d = 1; d <= daysInMonth; d++) {
    const stamp = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    cells.push({ key: stamp, day: d, other: false, today: stamp === DEMO_TODAY })
  }
  let next = 1
  while (cells.length % 7 !== 0) cells.push({ key: `n${next}`, day: next++, other: true, today: false })
  return cells
}

function CalendarWidget({ size }: { size: WidgetSize }) {
  const [year, month, day] = DEMO_TODAY.split('-').map(Number)
  const cells = monthCells(year, month)
  if (size === '1x1') {
    return <><Head icon="🌤️" title="校历与天气" right={<span className="badge badge-accent mono">第17周</span>} /><div className="card-body" style={{ justifyContent: 'center' }}><div className="row between"><div><div className="mono b" style={{ fontSize: 24 }}>{month}/{day}</div><div className="xs muted">星期五 · 冬令作息</div></div><div style={{ textAlign: 'right' }}><div>⛅</div><div className="xs b mono">6°C 多云</div></div></div></div></>
  }
  return (
    <>
      <Head icon="🌤️" title="校历与天气" right={<span className="badge badge-accent">第 17 周</span>} />
      <div className="card-body cal-card">
        <div className="cal-meta">
          <span className="xs b">{year} 年 {month} 月</span>
          <span className="xs muted">⛅ 多云 6°C · 上海</span>
        </div>
        <div className="cal-weekdays"><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span></div>
        <div className="cal-days cal-month">
          {cells.map((cell) => (
            <span key={cell.key} className={`cal-day ${cell.today ? 'today' : ''} ${cell.other ? 'other' : ''}`}>{cell.day}</span>
          ))}
        </div>
        <div className="cal-foot">
          <span className="xs muted">西北风 2 级</span>
          <span className="xs accent-c b">距期末考 27 天</span>
        </div>
      </div>
    </>
  )
}

function CountdownWidget({ size }: { size: WidgetSize }) {
  if (size === '1x1') {
    return <><Head icon="⏳" title="节点倒计时" right={<span className="badge badge-warm">期末考</span>} /><div className="card-body" style={{ justifyContent: 'center' }}><div className="row between"><div><div className="sm b">期末统一考试</div><div className="xs muted mono">2027-01-14</div></div><div className="mono b" style={{ fontSize: 28, color: 'var(--warm)' }}>27<span className="xs muted">天</span></div></div></div></>
  }
  const items = [['期末考试', 27, '01-14'], ['成绩录入截止', 36, '01-23'], ['寒假开始', 43, '01-30']]
  return <><Head icon="⏳" title="重大节点倒计时" /><div className="card-body"><div className="grid3 fill">{items.map((c) => <div key={String(c[0])} className="stat"><span className="v">{c[1]}<span className="xs muted"> 天</span></span><span className="k">{c[0]}</span><span className="k mono">{c[2]}</span></div>)}</div></div></>
}

function TimetableWidget({ size }: { size: WidgetSize }) {
  const nav = useNavigate()
  if (size === '1x2') {
    return <><Head icon="🗓️" title="下节课" right={<span className="badge badge-accent">第 5 节</span>} /><div className="card-body"><div className="big">班会</div><div className="sm">高二(3)班 · 博学楼 302</div><div className="xs muted">当前第 4 节 语文 · 代陈老师</div></div></>
  }
  return (
    <>
      <Head icon="🗓️" title="今日课表 · 周五" right={<button className="xs accent-c b" onClick={() => nav('/timetable')}>本周课表 ›</button>} />
      <div className="card-body">
        {size === '2x2' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, minmax(0,1fr))', gap: 6, flex: 1 }}>
            {PERIODS.map((p) => (
              <div key={p.period} className={`period ${p.period === 4 ? 'now' : p.swap ? 'swap' : ''}`}>
                <span className="t mono">{p.period} · {p.time}</span>
                <span className="b ellipsis">{p.subject}</span>
                <span className="t ellipsis">{p.className}</span>
                <span className="t ellipsis">{p.room}</span>
              </div>
            ))}
          </div>
        ) : PERIODS.map((p) => (
          <div key={p.period} className="li" style={p.period === 4 ? { background: 'var(--accent-soft)', borderRadius: 8 } : undefined}>
            <div className="li-main"><span className="mono xs muted">{p.period} · {p.time}</span><span className="b">{p.subject}</span>{p.swap && <span className="badge badge-warm">{p.swap}</span>}</div>
            <span className="xs muted">{p.className} · {p.room}</span>
          </div>
        ))}
      </div>
    </>
  )
}

function AttendanceWidget(_props: { size: WidgetSize }) {
  const nav = useNavigate()
  const app = useApp()
  const submit = async () => {
    if (app.archived) { app.toast('历史归档学期仅支持只读查阅'); return }
    try {
      await localApi.submitAttendance(app.role, 44, [
        { studentId: 'S02', studentName: '李想', reasonType: 'SICK', note: '病假' },
        { studentId: 'S01', studentName: '王梓涵', reasonType: 'LATE', note: '迟到不扣实到' },
      ])
      app.toast('晨检已上报：应到 45 / 实到 44，迟到不扣实到')
    } catch (e) {
      app.toast(e instanceof Error ? e.message : '提交失败')
    }
  }
  const sick = ATTENDANCE_TODAY.absences.filter((a) => a.reasonType === 'SICK').length
  const personal = ATTENDANCE_TODAY.absences.filter((a) => a.reasonType === 'PERSONAL').length
  const late = ATTENDANCE_TODAY.absences.filter((a) => a.reasonType === 'LATE' || a.reasonType === 'MID_LEAVE').length
  return (
    <>
      <Head icon="✅" title="今日晨检 · 高二(3)班" right={<span className="xs muted mono">12-18</span>} />
      <div className="card-body">
        <div className="att-hero">
          <div className="ring" style={{ ['--p' as string]: 97.8 }}><div><span className="b">{ATTENDANCE_TODAY.actual}/{ATTENDANCE_TODAY.expected}</span><span className="xs muted">实到</span></div></div>
          <div className="att-side">
            <div className="stat"><span className="v warm-c">{sick}</span><span className="k">病假</span></div>
            <div className="stat"><span className="v">{personal}</span><span className="k">事假</span></div>
            <div className="att-late"><span>迟到(不扣)</span><b>{late}</b></div>
          </div>
        </div>
        <div style={{ width: '100%' }}>
          {ATTENDANCE_TODAY.absences.map((item) => (
            <div key={item.studentId} className="mini-row">
              <button className="link-stu" onClick={() => nav(`/students/${item.studentId}`)}>{item.studentName}</button>
              <span className={`badge ${item.reasonType === 'SICK' ? 'badge-warm' : 'badge-muted'}`}>{item.reasonType === 'SICK' ? '病假' : item.reasonType === 'PERSONAL' ? '事假' : '迟到(不扣)'}</span>
            </div>
          ))}
        </div>
        <div className="lbl">本周出勤率</div>
        <div className="spark" style={{ width: '100%' }}>{[98, 96, 100, 98, 97.8].map((h, i) => <i key={h + i} className={i === 4 ? 'hi' : ''} style={{ height: `${h}%` }} />)}</div>
        {(app.role === 'TEACHER' || app.role === 'SYS_ADMIN') && <button className="btn btn-primary btn-sm" onClick={() => void submit()}>确认并上报晨检</button>}
        <button className="xs accent-c b" onClick={() => nav('/attendance')}>打开晨检页 ›</button>
      </div>
    </>
  )
}

function LeaveWidget({ size }: { size: WidgetSize }) {
  const nav = useNavigate()
  return (
    <>
      <Head icon="🚪" title="在途请假与返校板" right={<button className="xs accent-c b" onClick={() => nav('/attendance?tab=leave')}>请假台账 ›</button>} />
      <div className="card-body">
        <div className={size === '1x2' ? 'col' : 'grid3 fill'}>
          <div className="tile col"><div className="between"><span className="xs b">今日请假中</span><span className="badge badge-warm">2</span></div><button className="link-stu" onClick={() => nav('/students/S02')}>李想 · 病假</button><div className="xs muted">至 12-22</div><button className="link-stu" onClick={() => nav('/students/S01')}>王梓涵 · 事假</button></div>
          <div className="tile col"><div className="between"><span className="xs b">明日将请假</span><span className="badge badge-muted">1</span></div><button className="link-stu" onClick={() => nav('/students/S03')}>陈一诺 · 事假</button><div className="xs muted">12-19 上午</div></div>
          {size !== '1x2' && <div className="tile col"><div className="between"><span className="xs b">明日待返校销假</span><span className="badge badge-accent">2</span></div><span>李想 · 病假 · 12-22 返校</span><span>周雨桐 · 事假 · 12-20 返校</span></div>}
        </div>
      </div>
    </>
  )
}

function NoticesWidget({ size }: { size: WidgetSize }) {
  const nav = useNavigate()
  const [list, setList] = useState<NoticeItem[]>([])
  useEffect(() => { void localApi.listNotices().then(setList) }, [])
  return (
    <>
      <Head icon="🔔" title="校务通知速览" right={<button className="xs accent-c b" onClick={() => nav('/notices')}>全部 ›</button>} />
      <div className="card-body">
        {size !== '1x2' && <div className="grid3"><div className="stat"><span className="v danger-c">{list.filter((n) => n.unread).length}</span><span className="k">未读</span></div><div className="stat"><span className="v">1</span><span className="k">置顶</span></div><div className="stat"><span className="v accent-c">12</span><span className="k">本月累计</span></div></div>}
        <div className="zebra-list">{list.slice(0, 4).map((n) => <div key={n.id} className="li"><div className="li-main"><span className={`badge ${n.tag === '置顶' ? 'badge-warm' : 'badge-muted'}`}>{n.tag}</span><span className="ellipsis">{n.title}</span></div><span className="xs muted">{n.time}</span></div>)}</div>
      </div>
    </>
  )
}

function NotesWidget() {
  const app = useApp()
  const [notes, setNotes] = useState<StickyNote[]>([])
  const [text, setText] = useState('')
  useEffect(() => { void localApi.getNotes().then(setNotes) }, [])
  const save = (next: StickyNote[]) => { setNotes(next); void localApi.saveNotes(next) }
  return (
    <>
      <Head icon="🗒️" title="物理便签墙" right={<span className="badge badge-muted mono">{notes.filter((n) => !n.done).length}</span>} />
      <div className="card-body">
        <div className="col fill" style={{ overflow: 'auto' }}>
          {notes.map((n) => (
            <div key={n.id} className={`note-item note-${n.tone}`}>
              <input type="checkbox" checked={n.done} onChange={() => save(notes.map((x) => x.id === n.id ? { ...x, done: !x.done } : x))} />
              <span style={{ flex: 1, textDecoration: n.done ? 'line-through' : undefined }}>{n.text}</span>
            </div>
          ))}
        </div>
        <div className="row">
          <input className="mini-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="+ 贴一张新便签..." />
          <button className="btn btn-primary btn-sm" onClick={() => { if (!text.trim()) return; save([{ id: String(Date.now()), text: text.trim(), done: false, tone: 'amber' }, ...notes]); setText(''); app.toast('便签已保存（归档学期白名单）') }}>+</button>
        </div>
      </div>
    </>
  )
}

function ChecklistWidget() {
  const [todos, setTodos] = useState<TodoItem[]>([])
  const [text, setText] = useState('')
  useEffect(() => { void localApi.getTodos().then(setTodos) }, [])
  const save = (next: TodoItem[]) => { setTodos(next); void localApi.saveTodos(next) }
  return (
    <>
      <Head icon="☑️" title="个人待办清单" right={<span className="badge badge-muted mono">{todos.filter((t) => !t.done).length}</span>} />
      <div className="card-body">
        {todos.map((t) => (
          <div key={t.id} className="row sm">
            <button className={`chk ${t.done ? 'on' : ''}`} onClick={() => save(todos.map((x) => x.id === t.id ? { ...x, done: !x.done } : x))}>{t.done ? '✓' : ''}</button>
            <span className={t.done ? 'done-txt' : ''}>{t.text}</span>
          </div>
        ))}
        <div className="row" style={{ marginTop: 'auto' }}>
          <input className="mini-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="+ 新增待办" />
          <button className="btn btn-primary btn-sm" onClick={() => { if (!text.trim()) return; save([...todos, { id: String(Date.now()), text: text.trim(), done: false }]); setText('') }}>+</button>
        </div>
      </div>
    </>
  )
}

function PomoWidget({ size }: { size: WidgetSize }) {
  const [left, setLeft] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  useEffect(() => {
    if (!running) return
    const t = window.setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000)
    return () => window.clearInterval(t)
  }, [running])
  const mm = String(Math.floor(left / 60)).padStart(2, '0')
  const ss = String(left % 60).padStart(2, '0')
  return (
    <>
      <Head icon="🍅" title="专注番茄钟" right={<button className="btn btn-primary btn-sm" onClick={() => setRunning((v) => !v)}>{running ? '暂停' : '开始'}</button>} />
      <div className="card-body" style={{ justifyContent: 'center' }}>
        <div className="pomo-time mono" style={{ fontSize: size === '1x1' ? 26 : 34 }}>{mm}:{ss}</div>
        <div className="xs muted">25 分钟备课专注</div>
      </div>
    </>
  )
}

function ShortcutsWidget({ size }: { size: WidgetSize }) {
  const app = useApp()
  const nav = useNavigate()
  const items = QUICK_ENTRIES[app.role]
  return (
    <>
      <Head icon="⚡" title="快捷入口" />
      <div className="card-body"><div className={size === '2x2' ? 'grid4 fill' : 'grid2 fill'}>
        {items.map((x) => <button key={x[1]} className="tile" style={{ textAlign: 'left' }} onClick={() => nav(x[3])}><span>{x[0]}</span> <span className="xs b">{x[1]}</span></button>)}
      </div></div>
    </>
  )
}

function LinksWidget({ size }: { size: WidgetSize }) {
  const app = useApp()
  const links = [['🏫', '智慧教育平台'], ['📘', '学科网'], ['🖊️', '网上阅卷'], ['☁️', '校内网盘']]
  return (
    <>
      <Head icon="🔗" title="常用外链" />
      <div className="card-body"><div className={size === '1x1' ? 'grid2 fill' : 'grid2 fill'}>
        {links.map((l) => <button key={l[1]} className="tile" onClick={() => app.toast(`本地演示：${l[1]} 不发起外部请求`)}>{l[0]} {l[1]}</button>)}
      </div></div>
    </>
  )
}

function FocusWidget() {
  const nav = useNavigate()
  const [list, setList] = useState<Student[]>([])
  useEffect(() => { void localApi.listStudents().then((s) => setList(s.filter((x) => x.leaveCount30d >= 1 || x.attendanceRate < 95))) }, [])
  return (
    <>
      <Head icon="🎯" title="重点关注学生" right={<span className="badge badge-warm mono">{list.length}</span>} />
      <div className="card-body">
        <div className="zebra-list">
        {list.slice(0, 5).map((s) => (
          <div key={s.id} className="mini-row">
            <div className="li-main"><span className="avatar-s">{s.name[0]}</span><div><button className="link-stu" onClick={() => nav(`/students/${s.id}`)}>{s.name}</button><div className="xs muted">{s.className} · 出勤 {s.attendanceRate}%</div></div></div>
            <span className="badge badge-warm">请假 {s.leaveCount30d}</span>
          </div>
        ))}
        </div>
      </div>
    </>
  )
}

function ContactsWidget() {
  const app = useApp()
  const [plain, setPlain] = useState<Record<string, string>>({})
  const rows = [['李想妈妈', 'S02'], ['王梓涵父亲', 'S01'], ['年级主任 周建国', '']] as const
  const reveal = async (id: string) => {
    if (!id) { app.toast('教工通讯录请到校园名录查看'); return }
    try {
      const res = await localApi.decryptField(id, 'phone', app.role)
      setPlain((p) => ({ ...p, [id]: res.plain }))
      window.setTimeout(() => setPlain((p) => { const n = { ...p }; delete n[id]; return n }), 10000)
    } catch (e) {
      app.toast(e instanceof Error ? e.message : '无权解密')
    }
  }
  return (
    <>
      <Head icon="📞" title="高频联系人速查" right={<span className="badge badge-muted">解密留痕</span>} />
      <div className="card-body">
        {rows.map(([name, id]) => (
          <div key={name} className="mini-row"><span>{name}</span><button className={`phone-btn ${plain[id] ? 'revealed' : ''}`} onClick={() => void reveal(id)}>{plain[id] ?? '脱敏 👁'}</button></div>
        ))}
      </div>
    </>
  )
}

function BirthdayWidget({ size }: { size: WidgetSize }) {
  if (size === '1x1') return <><Head icon="🎂" title="生日提醒" /><div className="card-body" style={{ justifyContent: 'center' }}><div className="row between"><div><div className="sm b">李想 · 赵子墨</div><div className="xs muted">今天生日</div></div><div className="mono b" style={{ fontSize: 26, color: 'var(--accent)' }}>2</div></div></div></>
  return <><Head icon="🎂" title="学生生日提醒" /><div className="card-body"><div className="bday-hero"><span>🎂</span><div><div className="b">李想 · 今天生日</div><div className="xs muted">高二(3)班 · 仅显示月/日</div></div></div><div className="mini-row"><span>苏晴</span><span className="mono">12-20</span></div></div></>
}

function ProgressWidget() {
  const nav = useNavigate()
  return <><Head icon="📚" title="授课进度与课时" right={<button className="xs accent-c b" onClick={() => nav('/timetable?tab=hours')}>课时账本 ›</button>} /><div className="card-body"><div className="split fill" style={{ gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)' }}><div className="pane"><div className="lbl">班级授课进度</div><div className="between xs"><span className="b">高二(3)班 语文</span><span>第 5 单元 · 72%</span></div><div className="bar" style={{ height: 9 }}><i style={{ width: '72%' }} /></div><div className="between xs"><span className="b">高二(5)班 语文</span><span>第 5 单元 · 66%</span></div><div className="bar" style={{ height: 9 }}><i style={{ width: '66%' }} /></div></div><div className="pane pane-r"><div className="grid2"><div className="stat"><span className="v">42</span><span className="k">正课</span></div><div className="stat"><span className="v warm-c">4</span><span className="k">代课</span></div><div className="stat"><span className="v">3</span><span className="k">监考</span></div><div className="stat"><span className="v accent-c">49</span><span className="k">合计</span></div></div></div></div></div></>
}

function ExamsWidget() {
  const nav = useNavigate()
  return <><Head icon="📝" title="考务与成绩概览" right={<button className="xs accent-c b" onClick={() => nav('/exams')}>成绩分析 ›</button>} /><div className="card-body"><div className="grid3"><div className="stat"><span className="v">27</span><span className="k">距期末考</span></div><div className="stat"><span className="v">86%</span><span className="k">录入进度</span></div><div className="stat"><span className="v warm-c">3</span><span className="k">退步预警</span></div></div><button className="link-stu" onClick={() => nav('/students/S02')}>李想 · 数学缺考不计 0 分</button></div></>
}

function SwapWidget() {
  const nav = useNavigate()
  return <><Head icon="🔁" title="调代课动态" right={<button className="xs accent-c b" onClick={() => nav('/timetable?tab=swap')}>台账 ›</button>} /><div className="card-body zebra-list"><div className="mini-row"><span>周三第 4 节 · 代课</span><span className="badge badge-warm">待审批</span></div><div className="mini-row"><span>周三第 2 节调出</span><span className="badge badge-accent">已生效</span></div></div></>
}

function CompareWidget() {
  const rows = [['高二(1)班', 112.4], ['高二(3)班', 109.8], ['高二(5)班', 104.2], ['年级平均', 106.3]] as const
  return <><Head icon="📊" title="班际成绩横向对比 · 语文期中" /><div className="card-body"><div className="col fill" style={{ justifyContent: 'space-evenly' }}>{rows.map((r) => <div key={r[0]} className="row xs"><span style={{ width: 70 }} className="b">{r[0]}</span><div className="bar" style={{ height: 8 }}><i className={r[0] === '年级平均' ? 'warm' : ''} style={{ width: `${((r[1] - 80) / 40) * 100}%` }} /></div><span className="mono">{r[1]}</span></div>)}</div><div className="grid3"><div className="stat"><span className="v">112.4</span><span className="k">最高班均分</span></div><div className="stat"><span className="v warm-c">10.9</span><span className="k">班际最大分差</span></div><div className="stat"><span className="v accent-c">+3.5</span><span className="k">高二(3)班高于年级</span></div></div></div></>
}

function RadarWidget() {
  const rooms = [['A101', 0], ['A102', 1], ['B203', 2], ['C302', 0], ['报告厅', 0], ['305', 1]] as const
  return <><Head icon="📡" title="空闲教室实时雷达" /><div className="card-body"><div className="grid3">{rooms.map((r) => <div key={r[0]} className={`room ${r[1] === 1 ? 'busy' : r[1] === 2 ? 'fix' : ''}`}>{r[0]}</div>)}</div></div></>
}

function PulseWidget() {
  return <><Head icon="🌈" title="全校今日运行晴雨表" right={<span className="badge badge-accent">平稳</span>} /><div className="card-body"><div className="grid2"><div className="stat"><span className="v">97.8%</span><span className="k">全校出勤率</span></div><div className="stat"><span className="v warm-c">6</span><span className="k">当日调课</span></div><div className="stat"><span className="v accent-c">3</span><span className="k">待审用印</span></div><div className="stat"><span className="v danger-c">1</span><span className="k">维修教室</span></div></div></div></>
}

function ConflictWidget() {
  return <><Head icon="🚧" title="教室维修与冲突预警" /><div className="card-body"><div className="mini-row"><span>B203 实验室 · 维修至 12-22</span><span className="badge badge-danger">冲突</span></div><div className="mini-row"><span>报告厅 · 彩排重叠</span><span className="badge badge-warm">待处理</span></div></div></>
}

function TransferWidget({ size }: { size: WidgetSize }) {
  const nav = useNavigate()
  if (size === '1x1') return <><Head icon="🔀" title="学籍异动" right={<span className="badge badge-warm">待终审</span>} /><div className="card-body" style={{ justifyContent: 'center' }}><div className="row between"><div><div className="sm b">休学待校领导终审</div><div className="xs muted">本月累计 6 笔</div></div><div className="mono b" style={{ fontSize: 28, color: 'var(--warm)' }}>2</div></div></div></>
  return <><Head icon="🔀" title="学籍异动概览" right={<button className="xs accent-c b" onClick={() => nav('/lifecycle?tab=enroll')}>办理 ›</button>} /><div className="card-body"><div className="grid4"><div className="stat"><span className="v">+1</span><span className="k">转入</span></div><div className="stat"><span className="v">-1</span><span className="k">转出</span></div><div className="stat"><span className="v warm-c">-1</span><span className="k">休学</span></div><div className="stat"><span className="v">+1</span><span className="k">复学</span></div></div></div></>
}

function AuditWidget() {
  const nav = useNavigate()
  return <><Head icon="🛡️" title="审计与 30 分钟快照" right={<button className="xs accent-c b" onClick={() => nav('/system?tab=audit')}>控制台 ›</button>} /><div className="card-body zebra-list"><div className="mini-row"><span className="badge badge-danger">管理员协助</span><span>赵启明协助排查假条路由</span></div><div className="mini-row"><span className="badge badge-warm">代办</span><span>陈志远代批李想请假</span></div><div className="mini-row"><span>林清欢解密李想家长手机号</span><span className="xs muted">08:42</span></div></div></>
}
