import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageTabs, Panel } from '../components/ui/BizChrome'
import { CLASSES } from '../mocks/school'
import { DEMO_TODAY } from '../mocks/timetable'
import { canApproveLeave } from '../permissions/rbac'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import type { AttendanceDay, AttendanceMonthDay, LeaveRecord } from '../types'
import { ABSENCE_REASON_LABEL, ATTENDANCE_STATUS_LABEL, LEAVE_STATUS_FILTERS, leaveStatusLabel, leaveStatusTone } from '../utils/labels'

const WEEK_HEAD = ['一', '二', '三', '四', '五', '六', '日']

function leaveRows(day: AttendanceDay, leaves: LeaveRecord[]) {
  const approved = leaves.filter((l) => l.className === day.className && (l.status === 'APPROVED' || l.status === 'RETURNED') && l.startDate <= day.date && l.endDate >= day.date)
  const rows = approved.map((l) => ({
    key: l.id,
    name: l.studentName,
    label: l.type === 'SICK' ? '病假' : '事假',
    countsAsAbsence: true,
  }))
  for (const item of day.absences) {
    if (rows.some((row) => row.name === item.studentName && (item.reasonType === 'SICK' || item.reasonType === 'PERSONAL'))) continue
    rows.push({
      key: item.studentId + item.reasonType,
      name: item.studentName,
      label: ABSENCE_REASON_LABEL[item.reasonType] ?? item.reasonType,
      countsAsAbsence: item.reasonType === 'SICK' || item.reasonType === 'PERSONAL' || item.reasonType === 'TRUANT',
    })
  }
  return rows
}

function AttendanceReportForm({
  day,
  leaves,
  canFill,
  archived,
  onSubmit,
}: {
  day: AttendanceDay
  leaves: LeaveRecord[]
  canFill: boolean
  archived: boolean
  onSubmit: (expected: number, actual: number) => void
}) {
  const absent = day.absences.filter((a) => a.reasonType === 'SICK' || a.reasonType === 'PERSONAL' || a.reasonType === 'TRUANT').length
  const [expectedInput, setExpectedInput] = useState(String(day.expected))
  const [actualInput, setActualInput] = useState(String(day.status === 'SUBMITTED' ? day.actual : day.expected - absent))
  useEffect(() => {
    setExpectedInput(String(day.expected))
    setActualInput(String(day.status === 'SUBMITTED' ? day.actual : day.expected - absent))
  }, [day, absent])
  const rows = leaveRows(day, leaves)
  return (
    <div className="attend-sheet">
      <div className="attend-report">
        <label className="attend-field">
          <span>应到人数</span>
          <input className="field" inputMode="numeric" value={expectedInput} disabled={!canFill || archived} onChange={(e) => setExpectedInput(e.target.value)} />
        </label>
        <label className="attend-field">
          <span>实到人数</span>
          <input className="field" inputMode="numeric" value={actualInput} disabled={!canFill || archived} onChange={(e) => setActualInput(e.target.value)} />
        </label>
      </div>
      <div className="attend-leave">
        <div className="between">
          <b>当日请假与异常</b>
          <span className="xs muted">迟到与中途离校不扣实到</span>
        </div>
        <div className="zebra-list">
          {rows.map((row) => (
            <div key={row.key} className="mini-row">
              <span>{row.name} · {row.label}</span>
              <span className={`badge ${row.countsAsAbsence ? 'badge-warm' : 'badge-muted'}`}>{row.countsAsAbsence ? '计入缺勤' : '不扣实到'}</span>
            </div>
          ))}
          {rows.length === 0 && <div className="mini-row"><span className="muted">当日无已批准请假或异常</span></div>}
        </div>
      </div>
      {canFill && day.date <= DEMO_TODAY && (
        <button className="btn btn-primary" disabled={archived || day.status === 'SUBMITTED'} onClick={() => {
          const expected = Number(expectedInput)
          const actual = Number(actualInput)
          onSubmit(expected, actual)
        }}>{day.status === 'SUBMITTED' ? '晨检已上报' : day.date === DEMO_TODAY ? '提交今日晨检' : '提交该日晨检'}</button>
      )}
    </div>
  )
}

export function AttendancePage() {
  const app = useApp()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || (app.role === 'GRADE_DIRECTOR' || app.role === 'ACADEMIC_ADMIN' || app.role === 'SCHOOL_LEADER' ? 'matrix' : 'calendar')
  const [reportPage, setReportPage] = useState(false)
  const [modalDay, setModalDay] = useState<AttendanceDay | null>(null)
  const [year, setYear] = useState(2026)
  const [month, setMonth] = useState(12)
  const [selectedDate, setSelectedDate] = useState(DEMO_TODAY)
  const [day, setDay] = useState<AttendanceDay | null>(null)
  const [monthDays, setMonthDays] = useState<AttendanceMonthDay[]>([])
  const [leaves, setLeaves] = useState<LeaveRecord[]>([])
  const [leaveFilter, setLeaveFilter] = useState('ALL')
  const [currentLeave, setCurrentLeave] = useState<LeaveRecord | null>(null)

  const reload = (date = selectedDate) => {
    void localApi.getAttendance(date).then(setDay)
    void localApi.getAttendanceMonth(year, month).then(setMonthDays)
    void localApi.listLeaves().then(setLeaves)
  }
  useEffect(() => { reload(selectedDate) }, [selectedDate, year, month])

  const tabs: [string, string][] = [['calendar', '班级晨检月历']]
  if (app.role !== 'TEACHER') tabs.push(['matrix', '年级晨检矩阵'])
  tabs.push(['leave', '请假审批与销假'])

  const filteredLeaves = useMemo(() => leaves.filter((l) => {
    if (leaveFilter === 'ALL') return true
    if (leaveFilter === 'UNRETURNED') return l.status === 'APPROVED' && !l.returned
    if (leaveFilter === 'RETURNED') return l.status === 'RETURNED' || (l.status === 'APPROVED' && l.returned)
    return l.status === leaveFilter
  }), [leaves, leaveFilter])

  const shiftMonth = (delta: number) => {
    const next = new Date(year, month - 1 + delta, 1)
    setYear(next.getFullYear())
    setMonth(next.getMonth() + 1)
  }

  const openDate = (date: string) => {
    if (date > DEMO_TODAY) {
      app.toast('该日尚未开始，不能填报')
      return
    }
    void localApi.getAttendance(date).then(setModalDay)
  }

  const openTodayReport = () => {
    setSelectedDate(DEMO_TODAY)
    setReportPage(true)
  }

  const submitDay = (target: AttendanceDay, expected: number, actual: number, after: () => void) => {
    if (!Number.isInteger(expected) || !Number.isInteger(actual) || expected < 0 || actual < 0) {
      app.toast('应到和实到须为非负整数')
      return
    }
    void localApi.submitAttendance(app.role, actual, target.absences, target.date, expected).then((saved) => {
      app.toast('晨检提交成功')
      reload(target.date)
      if (modalDay?.date === saved.date) setModalDay(saved)
      after()
    }).catch((e: Error) => app.toast(e.message))
  }

  const canFill = app.role === 'TEACHER' || app.role === 'SYS_ADMIN'

  return (
    <div className="page-body">
      <PageTabs tabs={tabs} value={tab} onChange={(id) => setParams({ tab: id })} />
      {tab === 'calendar' && day && (
        <>
          <div className="between">
            <div className="row wrap-gap">
              {reportPage && <button className="btn btn-subtle btn-sm" onClick={() => setReportPage(false)}>返回月度视图</button>}
              <button className="btn btn-primary btn-sm" onClick={openTodayReport}>当日填报</button>
            </div>
            {!reportPage && (
              <div className="row">
                <button className="btn btn-subtle btn-sm" onClick={() => shiftMonth(-1)}>上一月</button>
                <span className="b">{year} 年 {month} 月</span>
                <button className="btn btn-subtle btn-sm" onClick={() => shiftMonth(1)}>下一月</button>
              </div>
            )}
          </div>
          {reportPage && (
            <Panel title={`${day.className} · ${day.date} 当日填报`} extra={<span className={`badge ${day.status === 'SUBMITTED' ? 'badge-accent' : 'badge-warm'}`}>{ATTENDANCE_STATUS_LABEL[day.status] ?? day.status}</span>}>
              <AttendanceReportForm day={day} leaves={leaves} canFill={canFill} archived={app.archived} onSubmit={(expected, actual) => submitDay(day, expected, actual, () => undefined)} />
            </Panel>
          )}
          {!reportPage && (
            <Panel title={`${day.className} · ${year} 年 ${month} 月晨检月历`} extra={<span className="xs muted">点击已开始的日期查看填报情况</span>}>
              <div className="month-cal">
                {WEEK_HEAD.map((w) => <div key={w} className="month-cal-head">{w}</div>)}
                {monthDays.map((cell, i) => (
                  <button
                    key={`${cell.date}-${i}`}
                    className={`month-cal-cell ${!cell.inMonth ? 'empty' : ''} ${cell.isWeekend ? 'rest' : ''} ${cell.date === DEMO_TODAY ? 'today' : ''} ${cell.date === selectedDate ? 'sel' : ''} ${cell.abnormal > 0 ? 'warn' : ''}`}
                    disabled={!cell.inMonth || cell.isFuture}
                    onClick={() => cell.date && openDate(cell.date)}
                  >
                    {cell.inMonth && (
                      <>
                        <div className="between"><b>{Number(cell.date.slice(-2))}</b><span className="xs">{ATTENDANCE_STATUS_LABEL[cell.status]}</span></div>
                        {cell.isWeekend ? <span className="xs muted">休息</span> : cell.isFuture ? <span className="xs muted">未开始</span> : (
                          <div className="month-cal-stats">
                            <span>实到 {cell.actual}</span>
                            <span>缺勤 {cell.absent}</span>
                            <span>异常 {cell.abnormal}</span>
                            <span>{cell.done ? '已完成' : '待完成'}</span>
                          </div>
                        )}
                      </>
                    )}
                  </button>
                ))}
              </div>
            </Panel>
          )}
          {modalDay && (
            <div className="modal-mask open" onClick={() => setModalDay(null)}>
              <div className="modal-panel attend-modal" onClick={(e) => e.stopPropagation()}>
                <div className="between">
                  <div>
                    <b>{modalDay.className} · {modalDay.date} {modalDay.date === DEMO_TODAY ? '当日填报' : '晨检填报'}</b>
                    <div className="xs muted">{ATTENDANCE_STATUS_LABEL[modalDay.status] ?? modalDay.status}</div>
                  </div>
                  <button className="btn btn-subtle btn-sm" onClick={() => setModalDay(null)}>关闭</button>
                </div>
                <AttendanceReportForm day={modalDay} leaves={leaves} canFill={canFill} archived={app.archived} onSubmit={(expected, actual) => submitDay(modalDay, expected, actual, () => undefined)} />
              </div>
            </div>
          )}
        </>
      )}
      {tab === 'matrix' && (
        <Panel title="年级晨检矩阵" extra={(app.role === 'GRADE_DIRECTOR' || app.role === 'ACADEMIC_ADMIN' || app.role === 'SYS_ADMIN') ? <button className="btn btn-warm-soft btn-sm" onClick={() => app.toast('已向未上报班级发送催办（本地模拟，30 分钟防重）')}>一键催办</button> : undefined}>
          <div className="biz-scroll">
            <table className="biz-table">
              <thead><tr><th>班级</th><th>班主任</th><th>应到</th><th>实到</th><th>缺勤</th><th>状态</th></tr></thead>
              <tbody>
                {CLASSES.filter((c) => app.role !== 'GRADE_DIRECTOR' || c.grade === '高二').map((c, i) => (
                  <tr key={c.id}>
                    <td>{c.name}</td><td>{c.homeroom}</td><td>{c.count}</td><td>{c.count - (i === 2 ? 3 : i % 2)}</td>
                    <td className={i === 2 ? 'danger-c b' : ''}>{i === 2 ? 3 : i % 2}</td>
                    <td>{i === 4 ? <span className="badge badge-warm">未上报</span> : <span className="badge badge-accent">已上报</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
      {tab === 'leave' && (
        <Panel title="请假审批与销假" extra={
          <div className="biz-filters">
            {LEAVE_STATUS_FILTERS.map((f) => (
              <button key={f.id} className={`chip-btn ${leaveFilter === f.id ? 'active' : ''}`} onClick={() => setLeaveFilter(f.id)}>{f.label}</button>
            ))}
          </div>
        }>
          <div className="biz-scroll">
            <table className="biz-table">
              <thead><tr><th>单号</th><th>学生</th><th>类型</th><th>日期</th><th>天数</th><th>状态</th><th>操作</th></tr></thead>
              <tbody>
                {filteredLeaves.map((l) => (
                  <tr key={l.id}>
                    <td className="mono">{l.docNo}</td>
                    <td>{l.studentName} · {l.className}{l.isProxy ? <span className="badge proxy-badge" style={{ marginLeft: 6 }}>代办</span> : null}</td>
                    <td>{l.type === 'SICK' ? '病假' : '事假'}</td>
                    <td>{l.startDate} ~ {l.endDate}</td>
                    <td>{l.days}{l.days > 3 ? ' · 需教务复审' : ''}</td>
                    <td><span className={`badge ${leaveStatusTone(l.status, l.returned)}`}>{leaveStatusLabel(l.status, l.returned)}</span></td>
                    <td className="row">
                      <button className="btn btn-subtle btn-sm" onClick={() => setCurrentLeave(l)}>详情</button>
                      {canApproveLeave(app.role) && l.status !== 'APPROVED' && l.status !== 'RETURNED' && l.status !== 'REJECTED' && l.status !== 'CANCELLED' && (
                        <>
                          <button className="btn btn-primary btn-sm" disabled={app.archived} onClick={() => void localApi.approveLeave(l.id, app.role).then(() => { app.toast('已审批'); reload() })}>审批</button>
                          <button className="btn btn-subtle btn-sm" disabled={app.archived} onClick={() => void localApi.rejectLeave(l.id, app.role).then(() => { app.toast('已驳回'); reload() })}>驳回</button>
                        </>
                      )}
                      {l.status === 'APPROVED' && !l.returned && (
                        <button className="btn btn-subtle btn-sm" disabled={app.archived} onClick={() => void localApi.returnLeave(l.id).then(() => { app.toast('已销假'); reload() })}>销假</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
      {currentLeave && (
        <div className="drawer-mask open" onClick={() => setCurrentLeave(null)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="between"><b>请假详情</b><button className="btn btn-subtle btn-sm" onClick={() => setCurrentLeave(null)}>关闭</button></div>
            <div className="xs muted">{currentLeave.docNo}</div>
            <div className="facts">
              <div className="fact"><span className="k">学生</span><span className="v">{currentLeave.studentName} · {currentLeave.className}</span></div>
              <div className="fact"><span className="k">类型</span><span className="v">{currentLeave.type === 'SICK' ? '病假' : '事假'}</span></div>
              <div className="fact"><span className="k">日期</span><span className="v">{currentLeave.startDate} ~ {currentLeave.endDate}</span></div>
              <div className="fact"><span className="k">状态</span><span className="v">{leaveStatusLabel(currentLeave.status, currentLeave.returned)}</span></div>
            </div>
            <p>{currentLeave.reason}</p>
            <div className="row">
              {canApproveLeave(app.role) && currentLeave.status !== 'APPROVED' && currentLeave.status !== 'RETURNED' && currentLeave.status !== 'REJECTED' && currentLeave.status !== 'CANCELLED' && (
                <button className="btn btn-primary" disabled={app.archived} onClick={() => void localApi.approveLeave(currentLeave.id, app.role).then((list) => { app.toast('已审批'); setLeaves(list); setCurrentLeave(list.find((x) => x.id === currentLeave.id) ?? null) })}>审批通过</button>
              )}
              {currentLeave.status === 'APPROVED' && !currentLeave.returned && (
                <button className="btn btn-subtle" disabled={app.archived} onClick={() => void localApi.returnLeave(currentLeave.id).then((list) => { app.toast('已销假'); setLeaves(list); setCurrentLeave(list.find((x) => x.id === currentLeave.id) ?? null) })}>办理销假</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
