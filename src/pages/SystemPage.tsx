import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageTabs, Panel } from '../components/ui/BizChrome'
import { ALL_ROLES, ROLE_SHORT } from '../mocks/catalog'
import { PRIMARY_NAV } from '../permissions/rbac'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import type { AuditLog } from '../types'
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
  const tab = params.get('tab') || (canAudit ? 'audit' : 'settings')
  const [logs, setLogs] = useState<AuditLog[]>([])
  useEffect(() => { void localApi.listAudits().then(setLogs) }, [tab])

  const tabs: [string, string][] = [['matrix', '权限矩阵'], ['settings', '学校基础设置']]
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
    </div>
  )
}
