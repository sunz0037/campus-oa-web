import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { KpiRow, ModeBadge, PageTabs, Panel } from '../components/ui/BizChrome'
import { CLASSES } from '../mocks/school'
import { canManageDorm, canViewStudent, canViewStudentContacts, homeroomClassIds, studentsVisibleTo, teachingClassNames } from '../permissions/rbac'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import type { Classroom, Dorm, StaffMember, Student } from '../types'
import { ENROLL_STATUS_LABEL, roleLabel } from '../utils/labels'

function classSort(a: string, b: string) {
  const gradeOrder = (name: string) => ['高一', '高二', '高三'].indexOf(name.slice(0, 2))
  const num = (name: string) => Number(name.match(/\((\d+)\)/)?.[1] ?? 0)
  return gradeOrder(a) - gradeOrder(b) || num(a) - num(b) || a.localeCompare(b, 'zh')
}

function ClassPie({ slices }: { slices: { label: string; value: number; color: string }[] }) {
  const total = slices.reduce((sum, item) => sum + item.value, 0)
  let cursor = 0
  const stops = total === 0
    ? 'var(--subtle) 0 100%'
    : slices.map((item) => {
      const start = cursor
      cursor += (item.value / total) * 100
      return `${item.color} ${start}% ${cursor}%`
    }).join(', ')
  return (
    <div className="class-pie" style={{ background: `conic-gradient(${stops})` }}>
      <div className="class-pie-hole">
        <b>{total}</b>
        <span>本班人数</span>
      </div>
    </div>
  )
}

export function DirectoryPage() {
  const app = useApp()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'students'
  const [students, setStudents] = useState<Student[]>([])
  const [dorms, setDorms] = useState<Dorm[]>([])
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [rooms, setRooms] = useState<Classroom[]>([])
  const [grade, setGrade] = useState('全部')
  const [cls, setCls] = useState('全部')
  const [mode, setMode] = useState('全部')
  const [q, setQ] = useState('')
  const [dormId, setDormId] = useState('D305')
  const [chartClass, setChartClass] = useState('')

  useEffect(() => {
    void Promise.all([localApi.listStudents(), localApi.listDorms(), localApi.listStaff(), localApi.listRooms()]).then(([s, d, t, r]) => {
      setStudents(s); setDorms(d); setStaff(t); setRooms(r)
    })
  }, [])

  const visibleStudents = useMemo(() => studentsVisibleTo(app.role, students), [app.role, students])
  const gradeOptions = useMemo(() => [...new Set(visibleStudents.map((s) => s.grade))], [visibleStudents])
  const classOptions = useMemo(() => {
    const pool = grade === '全部' ? visibleStudents : visibleStudents.filter((s) => s.grade === grade)
    return [...new Set(pool.map((s) => s.className))]
  }, [visibleStudents, grade])

  useEffect(() => {
    if (grade !== '全部' && !gradeOptions.includes(grade)) setGrade('全部')
  }, [grade, gradeOptions])

  useEffect(() => {
    if (cls !== '全部' && !classOptions.includes(cls)) setCls('全部')
  }, [cls, classOptions])

  const boarding = app.settings.boardingEnabled
  const tabs: [string, string][] = [['students', '学生与联系人']]
  if (boarding) tabs.push(['dorms', '宿舍管理'])
  tabs.push(['staff', '教职工名录'], ['rooms', '教室资源'])
  const activeTab = !boarding && tab === 'dorms' ? 'students' : tab

  const visibleClassNames = useMemo(() => [...new Set(visibleStudents.map((s) => s.className))].sort(classSort), [visibleStudents])
  const defaultClassName = useMemo(() => {
    const homeroom = CLASSES.find((c) => homeroomClassIds(app.role).includes(c.id))?.name
    if (homeroom && visibleClassNames.includes(homeroom)) return homeroom
    const taught = teachingClassNames(app.role).find((name) => visibleClassNames.includes(name))
    if (taught) return taught
    const pool = grade === '全部' ? visibleClassNames : visibleClassNames.filter((name) => visibleStudents.some((s) => s.className === name && s.grade === grade))
    return pool[0] ?? ''
  }, [app.role, visibleClassNames, visibleStudents, grade])

  useEffect(() => {
    setChartClass('')
  }, [app.role])

  useEffect(() => {
    if (cls !== '全部') setChartClass(cls)
  }, [cls])

  useEffect(() => {
    const pool = grade === '全部' ? visibleClassNames : classOptions
    if (chartClass && !pool.includes(chartClass)) setChartClass(defaultClassName)
  }, [chartClass, classOptions, defaultClassName, grade, visibleClassNames])

  const activeClassName = cls !== '全部' ? cls : (chartClass || defaultClassName)
  const classStudents = useMemo(() => visibleStudents.filter((s) => s.className === activeClassName), [visibleStudents, activeClassName])
  const boardingSlices = [
    { label: '寄宿', value: classStudents.filter((s) => s.mode === '寄宿').length, color: 'var(--accent)' },
    { label: '走读', value: classStudents.filter((s) => s.mode === '走读').length, color: 'var(--warm)' },
  ]
  const genderSlices = [
    { label: '女生', value: classStudents.filter((s) => s.gender === '女').length, color: 'var(--accent)' },
    { label: '男生', value: classStudents.filter((s) => s.gender === '男').length, color: 'var(--warm)' },
  ]
  const chartSlices = boarding ? boardingSlices : genderSlices

  const filtered = useMemo(() => visibleStudents.filter((s) => {
    if (grade !== '全部' && s.grade !== grade) return false
    if (cls !== '全部' && s.className !== cls) return false
    if (boarding && mode !== '全部' && s.mode !== mode) return false
    if (q && !s.name.includes(q) && !s.studentNo.includes(q)) return false
    return true
  }), [visibleStudents, grade, cls, mode, q, boarding])

  const dormName = (id: string | null) => {
    const d = dorms.find((x) => x.id === id)
    return d ? `${d.building} ${d.room}` : '—'
  }
  const selected = dorms.find((d) => d.id === dormId) ?? dorms[0]
  const occupants = students.filter((s) => s.dormId === selected?.id)
  const visibleOccupants = occupants.filter((s) => canViewStudent(app.role, s))
  const occupiedCount = (id: string) => students.filter((s) => s.dormId === id).length

  return (
    <div className="page-body">
      <div className="glass biz-note">
        <div><span className="demo-flag">V4.5.2 寄宿 / 走读</span> <span style={{ marginLeft: 8 }}>同一学校可同时存在寄宿与走读学生；关闭寄宿后隐藏宿舍管理与宿舍字段。</span></div>
        <div className="row">
          <span className="xs muted">演示切换</span>
          <button className={`chip-btn ${boarding ? 'active' : ''}`} onClick={() => void app.setBoarding(true)}>学校涉及寄宿</button>
          <button className={`chip-btn ${!boarding ? 'active' : ''}`} onClick={() => void app.setBoarding(false)}>学校不涉及寄宿</button>
        </div>
      </div>
      <PageTabs tabs={tabs} value={activeTab} onChange={(id) => setParams({ tab: id })} />

      {activeTab === 'students' && (
        <>
          <section className="glass class-situation">
            <div className="between wrap-gap">
              <div>
                <div className="xs muted">本班情况</div>
                <div className="b class-situation-name">{activeClassName || '暂无班级'}</div>
                <div className="xs muted">{boarding ? '寄宿与走读构成' : '本班性别构成 · 学校不涉及寄宿'}</div>
              </div>
              {(grade === '全部' ? visibleClassNames : classOptions).length > 1 && (
                <select className="field" value={activeClassName} onChange={(e) => { setChartClass(e.target.value); if (cls !== '全部') setCls(e.target.value) }}>
                  {(grade === '全部' ? visibleClassNames : classOptions).map((name) => <option key={name}>{name}</option>)}
                </select>
              )}
            </div>
            <div className="class-situation-body">
              <ClassPie slices={chartSlices} />
              <div className="class-legend">
                {chartSlices.map((item) => (
                  <div key={item.label} className="class-legend-row">
                    <i style={{ background: item.color }} />
                    <span>{item.label}</span>
                    <b>{item.value} 人</b>
                    <span className="xs muted">{classStudents.length ? Math.round(item.value / classStudents.length * 100) : 0}%</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
          <Panel title="学生名录" extra={
            <div className="biz-filters">
              <select className="field" value={grade} onChange={(e) => { setGrade(e.target.value); setCls('全部') }}>
                <option>全部</option>
                {gradeOptions.map((g) => <option key={g}>{g}</option>)}
              </select>
              <select className="field" value={cls} onChange={(e) => setCls(e.target.value)}>
                <option>全部</option>
                {classOptions.map((c) => <option key={c}>{c}</option>)}
              </select>
              {boarding && <select className="field" value={mode} onChange={(e) => setMode(e.target.value)}><option>全部</option><option>寄宿</option><option>走读</option></select>}
              <input className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="姓名 / 学号" />
            </div>
          }>
            <div className="biz-scroll">
              <table className="biz-table">
                <thead><tr><th>学号</th><th>姓名</th><th>班级</th><th>性别</th>{boarding && <><th>就读方式</th><th>对应宿舍</th></>}<th>学籍状态</th><th>监护人</th><th>联系电话</th><th>操作</th></tr></thead>
                <tbody>
                  {filtered.map((s) => (
                    <tr key={s.id}>
                      <td className="mono">{s.studentNo}</td>
                      <td><button className="link-stu" onClick={() => nav(`/students/${s.id}`)}>{s.name}</button></td>
                      <td>{s.className}</td>
                      <td>{s.gender}</td>
                      {boarding && <td><ModeBadge mode={s.mode} /></td>}
                      {boarding && <td>{s.dormId ? <button className="link-stu accent-c" onClick={() => { setDormId(s.dormId!); setParams({ tab: 'dorms' }) }}>{dormName(s.dormId)}</button> : <span className="muted">—</span>}</td>}
                      <td><span className="badge badge-accent">{ENROLL_STATUS_LABEL[s.status] ?? s.status}</span></td>
                      <td>{canViewStudentContacts(app.role, s) ? `${s.guardianName}（${s.guardianRelation}）` : <span className="muted">无联系人权限</span>}</td>
                      <td className="mono">{canViewStudentContacts(app.role, s) ? s.guardianPhoneMasked : '—'}</td>
                      <td><button className="btn btn-subtle btn-sm" onClick={() => nav(`/students/${s.id}`)}>查看档案</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="page-foot"><span>共 {filtered.length} 名学生</span><span>点击姓名打开 360° 档案</span></div>
          </Panel>
        </>
      )}

      {activeTab === 'dorms' && selected && (
        <>
          <KpiRow items={[
            { label: '宿舍数', value: dorms.length },
            { label: '可容纳学生合计', value: `${dorms.reduce((a, d) => a + d.cap, 0)} 人` },
            { label: '已入住学生', value: `${students.filter((s) => s.dormId).length} 人` },
            { label: '空余床位', value: dorms.reduce((a, d) => a + d.cap, 0) - students.filter((s) => s.dormId).length },
          ]} />
          <div className="dorm-layout">
            <Panel title="宿舍信息" extra={canManageDorm(app.role) ? <button className="btn btn-subtle btn-sm" onClick={() => app.toast('本地演示：新增宿舍仅保存在内存，不请求后台')}>+ 新增宿舍</button> : <span className="xs muted">当前角色仅可查看</span>}>
              <div className="biz-scroll">
                <table className="biz-table">
                  <thead><tr><th>楼栋</th><th>宿舍号</th><th>类型</th><th>可容纳</th><th>已入住</th><th>空余</th><th>入住情况</th></tr></thead>
                  <tbody>
                    {dorms.map((d) => {
                      const n = occupiedCount(d.id)
                      return (
                        <tr key={d.id} className={d.id === selected.id ? 'sel' : ''} style={{ cursor: 'pointer' }} onClick={() => setDormId(d.id)}>
                          <td className="b">{d.building}</td>
                          <td className="mono b">{d.room}</td>
                          <td>{d.type}</td>
                          <td className="mono">{d.cap} 人</td>
                          <td className="mono">{n} 人</td>
                          <td className="mono">{d.cap - n}</td>
                          <td><div className="row"><div className="bar" style={{ width: 70 }}><i style={{ width: `${Math.round(n / d.cap * 100)}%` }} /></div><span className="xs muted mono">{Math.round(n / d.cap * 100)}%</span></div></td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </Panel>
            <Panel title={`${selected.building} ${selected.room} · 宿舍详情`} extra={<span className="badge badge-accent">已入住 {occupants.length} / 可容纳 {selected.cap}</span>}>
              <div className="xs muted">{selected.floor} · {selected.type}</div>
              <div className="grid3">
                <div className="stat"><span className="v">{selected.cap}</span><span className="k">可容纳学生</span></div>
                <div className="stat"><span className="v accent-c">{occupants.length}</span><span className="k">已入住学生</span></div>
                <div className="stat"><span className="v">{selected.cap - occupants.length}</span><span className="k">空余床位</span></div>
              </div>
              <div className="lbl">床位示意</div>
              <div className="bed">
                {occupants.map((s) => canViewStudent(app.role, s) ? (
                  <div key={s.id} className="bed-slot"><span className="xs muted">已入住</span><button className="link-stu" onClick={() => nav(`/students/${s.id}`)}>{s.name}</button><span className="xs muted">{s.className}</span></div>
                ) : (
                  <div key={s.id} className="bed-slot"><span className="xs muted">已入住</span><span className="xs muted">范围外学生</span></div>
                ))}
                {Array.from({ length: Math.max(0, selected.cap - occupants.length) }).map((_, i) => <div key={`empty-${i}`} className="bed-slot empty"><span className="xs">空余</span></div>)}
              </div>
              <div className="lbl">已入住学生信息</div>
              <div className="zebra-list">
              {visibleOccupants.map((s) => (
                <div key={s.id} className="occ-card">
                  <span className="avatar-s">{s.name[0]}</span>
                  <div style={{ flex: 1 }}><button className="link-stu" onClick={() => nav(`/students/${s.id}`)}>{s.name}</button><div className="xs muted">{s.className} · {s.gender}</div></div>
                  <ModeBadge mode={s.mode} />
                  <button className="btn btn-subtle btn-sm" onClick={() => nav(`/students/${s.id}`)}>学生档案</button>
                </div>
              ))}
              </div>
              {visibleOccupants.length === 0 && <div className="xs muted">当前权限范围内没有可展示的入住学生</div>}
            </Panel>
          </div>
        </>
      )}

      {activeTab === 'staff' && (
        <Panel title="教职工名录">
          <div className="biz-scroll">
            <table className="biz-table">
              <thead><tr><th>姓名</th><th>职务</th><th>部门</th><th>手机</th><th>角色</th></tr></thead>
              <tbody>{staff.map((t) => <tr key={t.id}><td className="b">{t.name}</td><td>{t.title}</td><td>{t.dept}</td><td className="mono">{t.phoneMasked}</td><td>{t.roles.map((r) => roleLabel(r)).join(' / ')}</td></tr>)}</tbody>
            </table>
          </div>
        </Panel>
      )}

      {activeTab === 'rooms' && (
        <Panel title="教室场地">
          <div className="biz-scroll">
            <table className="biz-table">
              <thead><tr><th>教室</th><th>楼栋</th><th>日常容量</th><th>考场容量</th><th>状态</th><th>说明</th></tr></thead>
              <tbody>{rooms.map((r) => <tr key={r.id}><td className="b">{r.name}</td><td>{r.building}</td><td>{r.dailyCapacity}</td><td>{r.examCapacity}</td><td><span className={`badge ${r.status === 'MAINTENANCE' ? 'badge-danger' : 'badge-accent'}`}>{r.status === 'MAINTENANCE' ? '维修停用' : '可用'}</span></td><td>{r.note}</td></tr>)}</tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  )
}
