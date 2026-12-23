import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageTabs, Panel } from '../components/ui/BizChrome'
import { ALL_ROLES, ROLE_SHORT } from '../mocks/catalog'
import { PRIMARY_NAV } from '../permissions/rbac'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import type { AuditLog, PeriodMeta, ScheduleScope } from '../types'
import { roleLabel } from '../utils/labels'

const MATRIX: Record<string, string[]> = {
  workspace: ['查/配', '查/配', '查/配', '查/配', '查/配', '全权'],
  attendance: ['查/写/代报', '无', '查/催办', '查/导出', '查', '全权'],
  timetable: ['查/分享', '查', '查/分享', '全校排课', '查/分享', '全权'],
  exams: ['查/录单科', '查本学科', '查/分析', '写/发布', '查/分享', '全权'],
  subjects: ['查', '查/写', '查', '查/写', '查', '全权'],
  lifecycle: ['无', '无', '查分班', '查/写/执行', '查/终审', '全权'],
  directory: ['查/改联系人', '查脱敏', '查/解密', '查/写/异动', '查/终审', '全权'],
  system: ['查校历', '查校历', '查校历', '查/写', '审计摘要', '全权'],
}

export function SystemPage() {
  const app = useApp()
  const [params, setParams] = useSearchParams()
  const canAudit = app.role === 'SYS_ADMIN' || app.role === 'SCHOOL_LEADER'
  const canEditSchedule = app.role === 'ACADEMIC_ADMIN' || app.role === 'SYS_ADMIN'
  const tab = params.get('tab') || (canAudit ? 'audit' : 'settings')
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [periods, setPeriods] = useState<PeriodMeta[]>([])
  const [scope, setScope] = useState<ScheduleScope>('LONG')
  useEffect(() => { void localApi.listAudits().then(setLogs) }, [tab])
  useEffect(() => {
    void localApi.getSchedule().then((res) => { setPeriods(res.periods); setScope(res.scope) })
  }, [])

  const tabs: [string, string][] = [['matrix', '权限矩阵'], ['settings', '学校基础设置']]
  if (canEditSchedule) tabs.push(['schedule', '课表设置'])
  if (canAudit) tabs.unshift(['audit', '操作审计日志'])

  return (
    <div className="page-body">
      <PageTabs tabs={tabs} value={tab} onChange={(id) => setParams({ tab: id })} />
      {tab === 'matrix' && (
        <Panel title="6 角色权限矩阵">
          <div className="biz-scroll">
            <table className="matrix">
              <thead><tr><th>模块</th>{ALL_ROLES.map((r) => <th key={r}>{ROLE_SHORT[r]}</th>)}</tr></thead>
              <tbody>
                {PRIMARY_NAV.map((n) => (
                  <tr key={n.id}><td>{n.label}</td>{(MATRIX[n.id] ?? []).map((cell, i) => <td key={i}>{cell}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
      {tab === 'audit' && canAudit && (
        <Panel title="操作审计日志" extra={<span className="xs muted">含代办留痕与管理员协助留痕</span>}>
          <div className="biz-scroll">
            <table className="biz-table">
              <thead><tr><th>时间</th><th>操作人</th><th>角色</th><th>动作</th><th>对象</th><th>标记</th></tr></thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className={l.adminAssist ? 'assist-row' : ''}>
                    <td>{l.time}</td><td>{l.operator}</td><td>{roleLabel(l.role)}</td><td>{l.action}</td><td>{l.target}</td>
                    <td>{l.adminAssist ? <span className="badge badge-danger">管理员协助</span> : null}{l.isProxy ? <span className="badge proxy-badge">代办</span> : null}{!l.adminAssist && !l.isProxy ? '—' : null}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
      {tab === 'settings' && (
        <Panel title="学校基础设置">
          <div className="facts">
            <div className="fact"><span className="k">学校</span><span className="v">{app.settings.schoolName}</span></div>
            <div className="fact"><span className="k">城市</span><span className="v">{app.settings.city}</span></div>
            <div className="fact"><span className="k">当前学期</span><span className="v">2026-2027 第一学期</span></div>
            <div className="fact"><span className="k">寄宿管理</span><span className="v">{app.settings.boardingEnabled ? '涉及寄宿' : '不涉及寄宿'}</span></div>
          </div>
          <div className="row">
            <button className={`chip-btn ${app.settings.boardingEnabled ? 'active' : ''}`} onClick={() => void app.setBoarding(true)}>学校涉及寄宿</button>
            <button className={`chip-btn ${!app.settings.boardingEnabled ? 'active' : ''}`} onClick={() => void app.setBoarding(false)}>学校不涉及寄宿</button>
          </div>
          <div className="xs muted">关闭后，宿舍管理页签与学生名录/档案中的宿舍信息将自动隐藏。</div>
        </Panel>
      )}
      {tab === 'schedule' && canEditSchedule && (
        <Panel title="课表设置" extra={<span className="xs muted">可设置夏令时、冬令时，以及早读、听力、午练等不同节次时长</span>}>
          <div className="biz-scroll">
            <table className="biz-table">
              <thead><tr><th>节次</th><th>名称</th><th>开始</th><th>结束</th><th>时长</th></tr></thead>
              <tbody>
                {periods.map((p, index) => (
                  <tr key={p.period}>
                    <td>{p.period}</td>
                    <td><input className="field" value={p.name ?? ''} onChange={(e) => setPeriods(periods.map((item, i) => i === index ? { ...item, name: e.target.value } : item))} /></td>
                    <td><input className="field" value={p.start} onChange={(e) => setPeriods(periods.map((item, i) => i === index ? { ...item, start: e.target.value } : item))} /></td>
                    <td><input className="field" value={p.end} onChange={(e) => setPeriods(periods.map((item, i) => i === index ? { ...item, end: e.target.value } : item))} /></td>
                    <td className="mono">{durationText(p.start, p.end)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="row wrap-gap">
            <button className="btn btn-subtle btn-sm" onClick={() => setPeriods([...periods, { period: periods.length + 1, name: '早读', start: '07:20', end: '07:40' }])}>增加节次</button>
            <span className="xs muted">生效范围</span>
            <button className={`chip-btn ${scope === 'LONG' ? 'active' : ''}`} onClick={() => setScope('LONG')}>默认长期生效</button>
            <button className={`chip-btn ${scope === 'TERM' ? 'active' : ''}`} onClick={() => setScope('TERM')}>本学期生效</button>
            <button className={`chip-btn ${scope === 'YEAR' ? 'active' : ''}`} onClick={() => setScope('YEAR')}>本年度生效</button>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => void localApi.saveSchedule(periods, scope, app.role).then(() => app.toast('课表设置已保存，课表节次时间将按此显示'))}>保存课表设置</button>
        </Panel>
      )}
    </div>
  )
}

function durationText(start: string, end: string): string {
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  const mins = eh * 60 + em - (sh * 60 + sm)
  return Number.isFinite(mins) ? `${mins} 分钟` : '—'
}
