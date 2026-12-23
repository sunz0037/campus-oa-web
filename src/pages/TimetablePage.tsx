import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageTabs, Panel } from '../components/ui/BizChrome'
import { peerLessonGrade } from '../mocks/peerLessons'
import { DEMO_PERIOD, DEMO_TODAY, DEMO_WEEKDAY, PERIODS_META, SUBJECT_TONE, WEEKDAY_NAMES, findSlot } from '../mocks/timetable'
import { canObservePeerLessons, canSeeSchoolTimetable, peerObserverName, teachingClassNames, timetableCenterGradeScope } from '../permissions/rbac'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import type { PeerLesson, PeriodMeta, RelatedClass, SwapRecord, TimetableSlot } from '../types'
import { WEEKDAY_LABEL } from '../utils/labels'

type GridMode = 'mine' | 'class'

interface SwapDraft {
  type: 'SWAP' | 'SUBSTITUTE'
  weekday: number
  period: number
  className: string
  subject: string
  room: string
  targetWeekday: number
  targetPeriod: number
  substituteTeacher: string
  reason: string
}

function swapBadge(slot: TimetableSlot | undefined, swaps: SwapRecord[]): SwapRecord | undefined {
  if (!slot) return undefined
  return swaps.find((s) =>
    (s.weekday === slot.weekday && s.period === slot.period && (s.className === slot.className || s.subject === slot.subject))
    || (s.targetWeekday === slot.weekday && s.targetPeriod === slot.period),
  )
}

function badgeText(rec: SwapRecord): string {
  if (rec.status === '已生效') return rec.type === 'SWAP' ? '已调课' : '已代课'
  if (rec.status === '已退回') return '已退回'
  return '审批中'
}

export function TimetablePage() {
  const app = useApp()
  const [params, setParams] = useSearchParams()
  const requestedTab = params.get('tab') || 'week'
  const canSeeSchool = canSeeSchoolTimetable(app.role)
  const canObserve = canObservePeerLessons(app.role)
  const observerName = peerObserverName(app.role)
  const normalizedTab = requestedTab === 'peer' ? 'group' : requestedTab
  const tab = (normalizedTab === 'school' && !canSeeSchool) || ((normalizedTab === 'group' || normalizedTab === 'class') && !canObserve) ? 'week' : normalizedTab
  const [swaps, setSwaps] = useState<SwapRecord[]>([])
  const [mine, setMine] = useState<TimetableSlot[]>([])
  const [classes, setClasses] = useState<RelatedClass[]>([])
  const [classId, setClassId] = useState('C23')
  const [classSlots, setClassSlots] = useState<TimetableSlot[]>([])
  const [mode, setMode] = useState<GridMode>('mine')
  const [detail, setDetail] = useState<{ slot: TimetableSlot; swap?: SwapRecord } | null>(null)
  const [draft, setDraft] = useState<SwapDraft | null>(null)
  const [peerLessons, setPeerLessons] = useState<PeerLesson[]>([])
  const [busySlots, setBusySlots] = useState<TimetableSlot[]>([])
  const [peerSubject, setPeerSubject] = useState('')
  const [peerWeekday, setPeerWeekday] = useState(DEMO_WEEKDAY)
  const [peerGrade, setPeerGrade] = useState('')
  const [centerClasses, setCenterClasses] = useState<{ id: string; name: string; grade: string; homeroom: string; count: number }[]>([])
  const [centerClassId, setCenterClassId] = useState<string | null>(null)
  const [centerSlots, setCenterSlots] = useState<TimetableSlot[]>([])
  const [periods, setPeriods] = useState<PeriodMeta[]>(PERIODS_META)
  const [classQuery, setClassQuery] = useState('')
  const [queriedClassId, setQueriedClassId] = useState<string | null>(null)

  const reload = () => {
    void localApi.listSwaps().then(setSwaps)
    if (app.role === 'SUBJECT_LEAD') void localApi.listObserverBusySlots('沈明远').then(setMine)
    else void localApi.listTeacherWeek().then(setMine)
    void localApi.listRelatedClasses().then(setClasses)
    void localApi.getClassTimetable(classId).then(setClassSlots)
    void localApi.listPeerLessons().then(setPeerLessons)
    if (observerName) void localApi.listObserverBusySlots(observerName).then(setBusySlots)
    else setBusySlots([])
    void localApi.listCenterClasses().then(setCenterClasses)
    void localApi.getSchedule().then((res) => setPeriods(res.periods))
  }
  useEffect(() => { reload() }, [classId, observerName, app.role])
  useEffect(() => {
    if (!canObserve || queriedClassId) return
    const first = teachingClassNames(app.role)[0]
    const hit = centerClasses.find((c) => c.name === first)
    if (hit) setClassId(hit.id)
  }, [canObserve, app.role, centerClasses, queriedClassId])
  useEffect(() => {
    if (requestedTab === 'peer' && canObserve) setParams({ tab: 'group' }, { replace: true })
    else if ((normalizedTab === 'school' && !canSeeSchool) || ((normalizedTab === 'group' || normalizedTab === 'class') && !canObserve)) {
      setParams({ tab: 'week' }, { replace: true })
    }
  }, [requestedTab, normalizedTab, canSeeSchool, canObserve, setParams])

  const slots = mode === 'mine' ? mine : classSlots
  const selectedClass = classes.find((c) => c.id === classId)
  const taughtSubjects = [...new Set([
    ...busySlots.filter((s) => s.kind === 'teach' && s.swap !== '代课' && (!observerName || s.teacher === observerName)).map((s) => s.subject),
    ...peerLessons.filter((s) => s.teacher === observerName).map((s) => s.subject),
  ])]
  const activeSubject = taughtSubjects.includes(peerSubject) ? peerSubject : (taughtSubjects[0] ?? '')
  const peerDayLessons = peerLessons.filter((item) => item.subject === activeSubject && item.weekday === peerWeekday)
  const peerGrades = ['高一', '高二', '高三'].filter((grade) => peerLessons.some((item) => item.subject === activeSubject && peerLessonGrade(item.className) === grade))
  const observerGradeCounts = peerLessons
    .filter((item) => item.teacher === observerName)
    .reduce<Record<string, number>>((acc, item) => {
      const grade = peerLessonGrade(item.className)
      acc[grade] = (acc[grade] ?? 0) + 1
      return acc
    }, {})
  const mainObserverGrade = Object.entries(observerGradeCounts).sort((a, b) => b[1] - a[1])[0]?.[0]
  const fallbackGrade = peerGrades.includes('高二') ? '高二' : (peerGrades[0] ?? '')
  const activeGrade = peerGrades.includes(peerGrade) ? peerGrade : (mainObserverGrade && peerGrades.includes(mainObserverGrade) ? mainObserverGrade : fallbackGrade)
  const peerClasses = [...new Set(peerLessons.filter((item) => item.subject === activeSubject && peerLessonGrade(item.className) === activeGrade).map((item) => item.className))]
    .sort((a, b) => {
      const num = (name: string) => Number(name.match(/\((\d+)\)/)?.[1] ?? 0)
      return num(a) - num(b) || a.localeCompare(b, 'zh')
    })
  const peerDates = WEEKDAY_NAMES.map((name, index) => {
    const weekday = index + 1
    const date = new Date(`${DEMO_TODAY}T00:00:00`)
    date.setDate(date.getDate() - (DEMO_WEEKDAY - weekday))
    const stamp = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    return { weekday, label: `${name} ${stamp}`, isToday: weekday === DEMO_WEEKDAY }
  })
  const gradeScope = timetableCenterGradeScope(app.role)
  const visibleCenterClasses = centerClasses.filter((c) => !gradeScope || c.grade === gradeScope)
  const centerGrades = ['高一', '高二', '高三'].filter((grade) => visibleCenterClasses.some((c) => c.grade === grade))
  const selectedCenterClass = visibleCenterClasses.find((c) => c.id === centerClassId) ?? null

  useEffect(() => {
    if (!centerClassId) {
      setCenterSlots([])
      return
    }
    if (!visibleCenterClasses.some((c) => c.id === centerClassId)) {
      setCenterClassId(null)
      return
    }
    void localApi.getClassTimetable(centerClassId).then(setCenterSlots)
  }, [centerClassId, app.role, centerClasses])

  const openApply = (slot: TimetableSlot) => {
    setDraft({
      type: 'SWAP',
      weekday: slot.weekday,
      period: slot.period,
      className: slot.className,
      subject: slot.subject,
      room: slot.room,
      targetWeekday: slot.weekday === 5 ? 4 : slot.weekday + 1,
      targetPeriod: slot.period,
      substituteTeacher: '陈志远',
      reason: '',
    })
  }

  const submitDraft = () => {
    if (!draft) return
    const summary = draft.type === 'SWAP'
      ? `${WEEKDAY_LABEL[draft.weekday]}第 ${draft.period} 节${draft.subject} → ${WEEKDAY_LABEL[draft.targetWeekday]}第 ${draft.targetPeriod} 节`
      : `${WEEKDAY_LABEL[draft.weekday]}第 ${draft.period} 节 ${draft.className} ${draft.subject} · ${draft.substituteTeacher}代课`
    void localApi.createSwap({
      type: draft.type,
      summary,
      applicant: app.role === 'TEACHER' ? '林清欢' : '当前用户',
      weekday: draft.weekday,
      period: draft.period,
      className: draft.className,
      subject: draft.subject,
      room: draft.room,
      originalText: `${WEEKDAY_LABEL[draft.weekday]}第 ${draft.period} 节 · ${draft.subject} · ${draft.className} · ${draft.room}`,
      newText: draft.type === 'SWAP'
        ? `${WEEKDAY_LABEL[draft.targetWeekday]}第 ${draft.targetPeriod} 节 · ${draft.subject} · ${draft.className}`
        : `${WEEKDAY_LABEL[draft.weekday]}第 ${draft.period} 节 · ${draft.subject} · ${draft.substituteTeacher}代课`,
      substituteTeacher: draft.type === 'SUBSTITUTE' ? draft.substituteTeacher : undefined,
      targetWeekday: draft.type === 'SWAP' ? draft.targetWeekday : undefined,
      targetPeriod: draft.type === 'SWAP' ? draft.targetPeriod : undefined,
    }).then((list) => {
      setSwaps(list)
      setDraft(null)
      app.toast('调代课申请已提交，课表已标记审批中')
      setParams({ tab: 'swap' })
      void localApi.listTeacherWeek().then(setMine)
    })
  }

  return (
    <div className="page-body">
      <PageTabs
        tabs={[
          ['week', canObserve ? '教师课表' : '我的课表'],
          ...(canObserve ? [['class', '班级课表'] as [string, string], ['group', '课题组课表'] as [string, string]] : []),
          ['swap', '调代课申请记录'],
          ...(canSeeSchool ? [['school', '课表中心'] as [string, string]] : []),
          ['hours', '课时统计'],
        ]}
        value={tab}
        onChange={(id) => setParams({ tab: id })}
      />
      {tab === 'week' && (
        <>
          {!canObserve && (
          <div className="between wrap-gap">
            <div className="seg-switch">
              <button className={`chip-btn ${mode === 'mine' ? 'active' : ''}`} onClick={() => setMode('mine')}>我的授课课表</button>
              <button className={`chip-btn ${mode === 'class' ? 'active' : ''}`} onClick={() => setMode('class')}>关联班级课表</button>
            </div>
            {mode === 'class' && (
              <div className="row wrap-gap">
                {classes.map((c) => (
                  <button key={c.id} className={`chip-btn ${classId === c.id ? 'active' : ''}`} onClick={() => setClassId(c.id)}>
                    {c.name} · {c.relation === 'homeroom' ? '班主任管理班级' : '任课班级'}
                  </button>
                ))}
              </div>
            )}
          </div>
          )}
          <Panel
            title={!canObserve && mode === 'class' ? `${selectedClass?.name ?? ''} 完整周课表` : '教师课表 · 第 17 教学周'}
            extra={<span className="xs muted">{mode === 'mine' ? '仅展示本人实际授课与带班课时，已叠加调代课' : '含全学科课程与对应任课教师'}</span>}
          >
            <div className="tt-grid">
              <div className="tt-head">节次</div>
              {WEEKDAY_NAMES.map((name, i) => (
                <div key={name} className={`tt-head ${i + 1 === DEMO_WEEKDAY ? 'today' : ''}`}>{name}{i + 1 === DEMO_WEEKDAY ? ' · 今日' : ''}</div>
              ))}
              {periods.map((meta) => (
                <div key={meta.period} className="tt-row">
                  <div className={`tt-period ${meta.period === DEMO_PERIOD ? 'now' : ''}`}>
                    <b>{meta.name ?? `第 ${meta.period} 节`}</b>
                    <span className="xs muted">{meta.start}–{meta.end}</span>
                  </div>
                  {WEEKDAY_NAMES.map((_, i) => {
                    const weekday = i + 1
                    const slot = findSlot(slots, weekday, meta.period)
                    const rec = swapBadge(slot, swaps)
                    const isToday = weekday === DEMO_WEEKDAY
                    const isNow = isToday && meta.period === DEMO_PERIOD
                    if (!slot) {
                      return <div key={weekday} className={`tt-card empty ${isToday ? 'today' : ''}`}><span className="xs muted">{mode === 'mine' ? '无授课' : '空堂'}</span></div>
                    }
                    return (
                      <button
                        key={weekday}
                        className={`tt-card ${SUBJECT_TONE[slot.subject] ?? ''} ${isToday ? 'today' : ''} ${isNow ? 'now' : ''} ${rec ? 'swapped' : ''}`}
                        onClick={() => setDetail({ slot, swap: rec })}
                      >
                        <div className="tt-card-title">
                          <b>{slot.subject}</b>
                          {rec && <span className={`badge ${rec.status === '已生效' ? 'badge-accent' : 'badge-warm'}`}>{badgeText(rec)}</span>}
                        </div>
                        <span className="sm">{slot.className}</span>
                        <span className="xs muted">{slot.room}{mode === 'class' ? ` · ${slot.teacher}` : ''}</span>
                        {rec && <span className="xs tt-swap-hint ellipsis">{rec.newText}</span>}
                        {mode === 'mine' && slot.kind === 'teach' && (
                          <span className="xs accent-c" onClick={(e) => { e.stopPropagation(); openApply(slot) }}>申请调代课</span>
                        )}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          </Panel>
        </>
      )}
      {tab === 'class' && canObserve && (
        <Panel
          fill={false}
          title="班级课表"
          extra={<span className="xs muted">默认展示本人授课班级，其他班级需手工查询</span>}
        >
          <div className="row wrap-gap">
            {teachingClassNames(app.role).map((name) => {
              const hit = centerClasses.find((c) => c.name === name)
              return hit ? (
                <button key={hit.id} className={`chip-btn ${(!queriedClassId && classId === hit.id) || classId === hit.id ? 'active' : ''}`} onClick={() => { setQueriedClassId(null); setClassId(hit.id) }}>{hit.name}</button>
              ) : null
            })}
          </div>
          <div className="row wrap-gap">
            <select className="field" value={classQuery} onChange={(e) => setClassQuery(e.target.value)}>
              <option value="">手工查询其他班级</option>
              {centerClasses.filter((c) => !teachingClassNames(app.role).includes(c.name)).map((c) => <option key={c.id} value={c.id}>{c.grade} · {c.name}</option>)}
            </select>
            <button className="btn btn-subtle btn-sm" onClick={() => { if (classQuery) { setQueriedClassId(classQuery); setClassId(classQuery) } }}>查询</button>
          </div>
          {queriedClassId && <div className="xs muted">当前为手工查询结果：{centerClasses.find((c) => c.id === queriedClassId)?.name}</div>}
          <div className="tt-grid">
            <div className="tt-head">节次</div>
            {WEEKDAY_NAMES.map((name, i) => (
              <div key={name} className={`tt-head ${i + 1 === DEMO_WEEKDAY ? 'today' : ''}`}>{name}{i + 1 === DEMO_WEEKDAY ? ' · 今日' : ''}</div>
            ))}
            {periods.map((meta) => (
              <div key={meta.period} className="tt-row">
                <div className={`tt-period ${meta.period === DEMO_PERIOD ? 'now' : ''}`}>
                  <b>{meta.name ?? `第 ${meta.period} 节`}</b>
                  <span className="xs muted">{meta.start}–{meta.end}</span>
                </div>
                {WEEKDAY_NAMES.map((_, i) => {
                  const weekday = i + 1
                  const slot = findSlot(classSlots, weekday, meta.period)
                  if (!slot) return <div key={weekday} className="tt-card empty"><span className="xs muted">空堂</span></div>
                  return (
                    <div key={weekday} className={`tt-card ${SUBJECT_TONE[slot.subject] ?? ''}`}>
                      <b>{slot.subject}</b>
                      <span className="xs muted">{slot.teacher}</span>
                      <span className="xs muted">{slot.room}</span>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </Panel>
      )}
      {tab === 'group' && canObserve && (
        <Panel
          fill={false}
          title={`课题组课表 · ${activeSubject || ''}`}
          extra={<span className="xs muted">默认展示当天，纵向为授课节次，横向为班级</span>}
        >
          <div className="between wrap-gap">
            <div className="row wrap-gap">
              {taughtSubjects.map((subject) => (
                <button key={subject} className={`chip-btn ${activeSubject === subject ? 'active' : ''}`} onClick={() => { setPeerSubject(subject); setPeerGrade('') }}>{subject}</button>
              ))}
              {peerGrades.map((grade) => (
                <button key={grade} className={`chip-btn ${activeGrade === grade ? 'active' : ''}`} onClick={() => setPeerGrade(grade)}>{grade}</button>
              ))}
            </div>
            <div className="row wrap-gap">
              {peerDates.map((item) => (
                <button key={item.weekday} className={`chip-btn ${peerWeekday === item.weekday ? 'active' : ''}`} onClick={() => setPeerWeekday(item.weekday)}>
                  {item.label}{item.isToday ? ' · 当天' : ''}
                </button>
              ))}
            </div>
          </div>
          <div className="xs muted">格子中展示该学科成员教师与上课地点。仅当前学科，不含其他学科。班级列随所选年级变化。</div>
          <div className="peer-grid-wrap">
          <div className="peer-grid" style={{ gridTemplateColumns: `68px repeat(${Math.max(peerClasses.length, 1)}, 132px)` }}>
            <div className="tt-head peer-sticky">节次</div>
            {peerClasses.map((className) => <div key={className} className="tt-head">{className}</div>)}
            {periods.map((meta) => (
              <div key={meta.period} className="tt-row">
                <div className={`tt-period peer-sticky ${peerWeekday === DEMO_WEEKDAY && meta.period === DEMO_PERIOD ? 'now' : ''}`}>
                  <b>{meta.name ?? `第 ${meta.period} 节`}</b>
                  <span className="xs muted">{meta.start}–{meta.end}</span>
                </div>
                {peerClasses.map((className) => {
                  const lesson = peerDayLessons.find((item) => item.className === className && item.period === meta.period)
                  if (!lesson) {
                    return <div key={className} className="tt-card empty peer-cell"><span className="xs muted">无课</span></div>
                  }
                  return (
                    <div key={className} className={`tt-card peer-cell ${SUBJECT_TONE[lesson.subject] ?? ''}`}>
                      <b>{lesson.teacher}</b>
                      <span className="xs muted">{lesson.room}</span>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
          </div>
          <div className="page-foot"><span>当天可切换本周其他日期</span><span>当前学科：{activeSubject || '—'} · {activeGrade || '—'}</span></div>
        </Panel>
      )}
      {tab === 'school' && canSeeSchool && !selectedCenterClass && (
        <Panel
          fill={false}
          title="课表中心"
          extra={<span className="xs muted">{gradeScope ? `仅展示${gradeScope}各班级` : '按年级查看全校各班级课表'}</span>}
        >
          {centerGrades.map((grade) => (
            <div key={grade} className="grade-block">
              {!gradeScope && <div className="b">{grade}</div>}
              <div className="class-card-grid">
                {visibleCenterClasses.filter((c) => c.grade === grade).map((c) => (
                  <button key={c.id} className="class-card" onClick={() => setCenterClassId(c.id)}>
                    <b>{c.name}</b>
                    <span className="xs muted">{c.grade} · 班主任 {c.homeroom}</span>
                    <span className="xs muted">{c.count} 人 · 查看本班周课表</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </Panel>
      )}
      {tab === 'school' && canSeeSchool && selectedCenterClass && (
        <Panel
          fill={false}
          title={`${selectedCenterClass.name} 周课表`}
          extra={<button className="btn btn-subtle btn-sm" onClick={() => setCenterClassId(null)}>返回班级列表</button>}
        >
          <div className="xs muted">{selectedCenterClass.grade} · 班主任 {selectedCenterClass.homeroom} · 每格为本班该节次的科目、教师与地点</div>
          <div className="tt-grid">
            <div className="tt-head">节次</div>
            {WEEKDAY_NAMES.map((name, i) => (
              <div key={name} className={`tt-head ${i + 1 === DEMO_WEEKDAY ? 'today' : ''}`}>{name}{i + 1 === DEMO_WEEKDAY ? ' · 今日' : ''}</div>
            ))}
            {periods.map((meta) => (
              <div key={meta.period} className="tt-row">
                <div className={`tt-period ${meta.period === DEMO_PERIOD ? 'now' : ''}`}>
                  <b>{meta.name ?? `第 ${meta.period} 节`}</b>
                  <span className="xs muted">{meta.start}–{meta.end}</span>
                </div>
                {WEEKDAY_NAMES.map((_, i) => {
                  const weekday = i + 1
                  const slot = findSlot(centerSlots, weekday, meta.period)
                  const isToday = weekday === DEMO_WEEKDAY
                  const isNow = isToday && meta.period === DEMO_PERIOD
                  if (!slot) {
                    return <div key={weekday} className={`tt-card empty ${isToday ? 'today' : ''}`}><span className="xs muted">空堂</span></div>
                  }
                  return (
                    <div key={weekday} className={`tt-card ${SUBJECT_TONE[slot.subject] ?? ''} ${isToday ? 'today' : ''} ${isNow ? 'now' : ''}`}>
                      <b>{slot.subject}</b>
                      <span className="xs muted">{slot.teacher}</span>
                      <span className="xs muted">{slot.room}</span>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </Panel>
      )}
      {tab === 'swap' && (
        <Panel title="调代课申请记录" extra={(app.role === 'TEACHER' || app.role === 'ACADEMIC_ADMIN' || app.role === 'SYS_ADMIN') ? <button className="btn btn-primary btn-sm" disabled={app.archived} onClick={() => {
          const first = mine.find((s) => s.kind === 'teach')
          if (first) openApply(first)
          else app.toast('请先在我的课表中选择授课节次')
        }}>发起申请</button> : undefined}>
          <div className="biz-scroll">
            <table className="biz-table">
              <thead><tr><th>类型</th><th>摘要</th><th>申请人</th><th>日期</th><th>状态</th><th>操作</th></tr></thead>
              <tbody>
                {swaps.map((s) => (
                  <tr key={s.id}>
                    <td>{s.type === 'SWAP' ? '调课' : '代课'}</td>
                    <td>{s.summary}</td>
                    <td>{s.applicant}</td>
                    <td>{s.date}</td>
                    <td><span className={`badge ${s.status === '已生效' ? 'badge-accent' : s.status === '已退回' ? 'badge-danger' : 'badge-warm'}`}>{s.status}</span></td>
                    <td className="row">
                      <button className="btn btn-subtle btn-sm" onClick={() => {
                        const slot = findSlot(mine, s.weekday, s.period) ?? { weekday: s.weekday, period: s.period, time: '', subject: s.subject, className: s.className, room: s.room, teacher: s.applicant }
                        setDetail({ slot, swap: s })
                      }}>详情</button>
                      {(app.role === 'SUBJECT_LEAD' || app.role === 'ACADEMIC_ADMIN' || app.role === 'SYS_ADMIN') && s.status !== '已生效' && (
                        <button className="btn btn-primary btn-sm" disabled={app.archived} onClick={() => void localApi.confirmSwap(s.id, '已生效').then(setSwaps).then(() => app.toast('已审批生效'))}>审批通过</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
      {tab === 'hours' && (
        <Panel title="授课履历与课时统计">
          <div className="grid4">
            <div className="stat"><span className="v">42</span><span className="k">正课</span></div>
            <div className="stat"><span className="v warm-c">4</span><span className="k">代课</span></div>
            <div className="stat"><span className="v">2</span><span className="k">被代</span></div>
            <div className="stat"><span className="v accent-c">44</span><span className="k">净课时</span></div>
          </div>
          <div className="biz-scroll">
            <table className="biz-table">
              <thead><tr><th>日期</th><th>节次</th><th>班级</th><th>章节</th><th>类型</th></tr></thead>
              <tbody>
                <tr><td>12-18</td><td>第 1 节</td><td>高二(3)班</td><td>第 5 单元作文讲评</td><td>正课</td></tr>
                <tr><td>12-18</td><td>第 4 节</td><td>高二(3)班</td><td>代陈老师</td><td>代课</td></tr>
                <tr><td>12-17</td><td>第 2 节</td><td>高二(5)班</td><td>文言文复习</td><td>正课</td></tr>
              </tbody>
            </table>
          </div>
        </Panel>
      )}
      {detail && (
        <div className="drawer-mask open" onClick={() => setDetail(null)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="between"><b>节次详情</b><button className="btn btn-subtle btn-sm" onClick={() => setDetail(null)}>关闭</button></div>
            <div className="facts">
              <div className="fact"><span className="k">时间</span><span className="v">{WEEKDAY_LABEL[detail.slot.weekday]} 第 {detail.slot.period} 节 {detail.slot.time}–{detail.slot.endTime}</span></div>
              <div className="fact"><span className="k">课程</span><span className="v">{detail.slot.subject}</span></div>
              <div className="fact"><span className="k">班级</span><span className="v">{detail.slot.className}</span></div>
              <div className="fact"><span className="k">教室</span><span className="v">{detail.slot.room}</span></div>
              <div className="fact"><span className="k">教师</span><span className="v">{detail.slot.teacher}</span></div>
            </div>
            {detail.swap && (
              <div className="tile">
                <div className="b">{badgeText(detail.swap)} · {detail.swap.status}</div>
                <div className="xs muted" style={{ marginTop: 6 }}>{detail.swap.originalText} → {detail.swap.newText}</div>
                {detail.swap.substituteTeacher && <div className="xs">代课教师：{detail.swap.substituteTeacher}</div>}
              </div>
            )}
            {mode === 'mine' && detail.slot.kind === 'teach' && (
              <button className="btn btn-primary" disabled={app.archived} onClick={() => { openApply(detail.slot); setDetail(null) }}>基于本节发起调代课</button>
            )}
          </div>
        </div>
      )}
      {draft && (
        <div className="modal-mask open" onClick={() => setDraft(null)}>
          <div className="glass biz-panel import-modal" onClick={(e) => e.stopPropagation()}>
            <div className="between"><b>发起调代课申请</b><button className="btn btn-subtle btn-sm" onClick={() => setDraft(null)}>关闭</button></div>
            <div className="seg-switch">
              <button className={`chip-btn ${draft.type === 'SWAP' ? 'active' : ''}`} onClick={() => setDraft({ ...draft, type: 'SWAP' })}>调课</button>
              <button className={`chip-btn ${draft.type === 'SUBSTITUTE' ? 'active' : ''}`} onClick={() => setDraft({ ...draft, type: 'SUBSTITUTE' })}>代课</button>
            </div>
            <div className="facts">
              <div className="fact"><span className="k">原节次</span><span className="v">{WEEKDAY_LABEL[draft.weekday]} 第 {draft.period} 节</span></div>
              <div className="fact"><span className="k">课程</span><span className="v">{draft.subject}</span></div>
              <div className="fact"><span className="k">班级</span><span className="v">{draft.className}</span></div>
              <div className="fact"><span className="k">教室</span><span className="v">{draft.room}</span></div>
            </div>
            {draft.type === 'SWAP' ? (
              <div className="row">
                <select className="field" value={draft.targetWeekday} onChange={(e) => setDraft({ ...draft, targetWeekday: Number(e.target.value) })}>
                  {WEEKDAY_NAMES.map((n, i) => <option key={n} value={i + 1}>{n}</option>)}
                </select>
                <select className="field" value={draft.targetPeriod} onChange={(e) => setDraft({ ...draft, targetPeriod: Number(e.target.value) })}>
                  {periods.map((p) => <option key={p.period} value={p.period}>{p.name ?? `第 ${p.period} 节`}</option>)}
                </select>
              </div>
            ) : (
              <input className="field" value={draft.substituteTeacher} onChange={(e) => setDraft({ ...draft, substituteTeacher: e.target.value })} placeholder="代课教师" />
            )}
            <textarea className="field" value={draft.reason} onChange={(e) => setDraft({ ...draft, reason: e.target.value })} placeholder="申请说明（选填）" />
            <button className="btn btn-primary" disabled={app.archived} onClick={submitDraft}>提交申请</button>
          </div>
        </div>
      )}
    </div>
  )
}
