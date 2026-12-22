import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { KpiRow, PageTabs, Panel } from '../components/ui/BizChrome'
import { canApproveLeave } from '../permissions/rbac'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import type { AttendanceDay, LeaveRecord } from '../types'
import { CLASSES } from '../mocks/school'

export function AttendancePage() {
  const app = useApp()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || (app.role === 'GRADE_DIRECTOR' || app.role === 'ACADEMIC_ADMIN' || app.role === 'SCHOOL_LEADER' ? 'matrix' : 'calendar')
  const [day, setDay] = useState<AttendanceDay | null>(null)
  const [leaves, setLeaves] = useState<LeaveRecord[]>([])

  const reload = () => {
    void localApi.getAttendance().then(setDay)
    void localApi.listLeaves().then(setLeaves)
  }
  useEffect(() => { reload() }, [])

  const tabs: [string, string][] = [['calendar', '班级晨检月历']]
  if (app.role !== 'TEACHER') tabs.push(['matrix', '年级晨检矩阵'])
  tabs.push(['leave', '请假审批与销假'])

  return (
    <div className="page-body">
      <PageTabs tabs={tabs} value={tab} onChange={(id) => setParams({ tab: id })} />
      {tab === 'calendar' && day && (
        <>
          <KpiRow items={[
            { label: '应到', value: day.expected },
            { label: '实到', value: day.actual, tone: 'accent-c' },
            { label: '未到校缺勤', value: day.absences.filter((a) => a.reasonType === 'SICK' || a.reasonType === 'PERSONAL' || a.reasonType === 'TRUANT').length, tone: 'warm-c' },
            { label: '状态', value: day.status === 'SUBMITTED' ? '已上报' : '待上报' },
          ]} />
          <Panel title={`${day.className} · ${day.date} 晨检`} extra={<span className="xs muted">N 对 N：迟到与中途离校不扣实到</span>}>
            {day.absences.map((a) => (
              <div key={a.studentId + a.reasonType} className="mini-row">
                <span>{a.studentName} · {a.reasonType} · {a.note}</span>
                <span className="badge badge-muted">{a.reasonType === 'LATE' || a.reasonType === 'MID_LEAVE' ? '不扣实到' : '计入缺勤'}</span>
              </div>
            ))}
            {(app.role === 'TEACHER' || app.role === 'SYS_ADMIN') && (
              <button className="btn btn-primary" disabled={app.archived} onClick={() => {
                void localApi.submitAttendance(app.role, 44, day.absences).then(() => { app.toast('晨检提交成功'); reload() }).catch((e: Error) => app.toast(e.message))
              }}>提交今日晨检</button>
            )}
          </Panel>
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
        <Panel title="请假审批与销假">
          <div className="biz-scroll">
            <table className="biz-table">
              <thead><tr><th>单号</th><th>学生</th><th>类型</th><th>日期</th><th>天数</th><th>状态</th><th>操作</th></tr></thead>
              <tbody>
                {leaves.map((l) => (
                  <tr key={l.id}>
                    <td className="mono">{l.docNo}</td>
                    <td>{l.studentName} · {l.className}{l.isProxy ? <span className="badge proxy-badge" style={{ marginLeft: 6 }}>代办</span> : null}</td>
                    <td>{l.type === 'SICK' ? '病假' : '事假'}</td>
                    <td>{l.startDate} ~ {l.endDate}</td>
                    <td>{l.days}{l.days > 3 ? ' · 需教务复审' : ''}</td>
                    <td>{l.status}</td>
                    <td className="row">
                      {canApproveLeave(app.role) && l.status !== 'APPROVED' && l.status !== 'RETURNED' && (
                        <button className="btn btn-primary btn-sm" disabled={app.archived} onClick={() => void localApi.approveLeave(l.id, app.role).then(() => { app.toast('已审批'); reload() })}>审批</button>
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
    </div>
  )
}
