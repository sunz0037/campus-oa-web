import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageTabs, Panel } from '../components/ui/BizChrome'
import { CLASSES } from '../mocks/school'
import { canFinalApproveEnrollment, canInitiateEnrollment } from '../permissions/rbac'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import type { EnrollmentChange } from '../types'
import { APPROVAL_STATUS_LABEL, CHANGE_TYPE_LABEL } from '../utils/labels'

export function LifecyclePage() {
  const app = useApp()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || (app.role === 'GRADE_DIRECTOR' ? 'assign' : 'intake')
  const [changes, setChanges] = useState<EnrollmentChange[]>([])
  const reload = () => { void localApi.listChanges().then(setChanges) }
  useEffect(() => { reload() }, [])

  const tabs: [string, string][] = []
  if (app.role !== 'GRADE_DIRECTOR') tabs.push(['intake', '新生导入与模板'])
  tabs.push(['assign', '分班方案'])
  if (app.role !== 'GRADE_DIRECTOR') tabs.push(['promote', '学年升级'])
  tabs.push(['enroll', '学籍异动'])

  return (
    <div className="page-body">
      <PageTabs tabs={tabs} value={tab} onChange={(id) => setParams({ tab: id })} />
      {tab === 'intake' && (
        <Panel title="新生导入与模板中心" extra={<button className="btn btn-subtle btn-sm" onClick={() => app.toast('已下载本地模拟模板 STUDENT_INTAKE.xlsx')}>下载模板</button>}>
          <div className="tile">沙盒预检：有效 46 人 · 错误 0 · 警告 1（班级容量提醒，不阻断）</div>
          {canInitiateEnrollment(app.role) && <button className="btn btn-primary" disabled={app.archived} onClick={() => app.toast('新生已写入本地模拟库')}>确认入库</button>}
        </Panel>
      )}
      {tab === 'assign' && (
        <Panel title="分班方案与人数均衡">
          <div className="xs muted">守恒校验：全校在读 ≡ 各年级人数 ≡ 各班级人数，当前误差 0。</div>
          <div className="biz-scroll">
            <table className="biz-table">
              <thead><tr><th>班级</th><th>年级</th><th>人数</th><th>均衡</th></tr></thead>
              <tbody>{CLASSES.map((c) => <tr key={c.id}><td>{c.name}</td><td>{c.grade}</td><td>{c.count}</td><td><div className="bar"><i style={{ width: `${(c.count / 48) * 100}%` }} /></div></td></tr>)}</tbody>
            </table>
          </div>
        </Panel>
      )}
      {tab === 'promote' && (
        <Panel title="学年升级预演">
          <div className="tile">上学期在读 1280 + 转入 6 + 复学 2 − 转出 4 − 休学 3 − 毕业 410 ≡ 新学期在读 871，误差 0。</div>
          {(app.role === 'ACADEMIC_ADMIN' || app.role === 'SCHOOL_LEADER' || app.role === 'SYS_ADMIN') && (
            <button className="btn btn-primary" disabled={app.archived} onClick={() => app.toast('升级预演通过，已生成 30 分钟可回滚快照')}>执行升级预演</button>
          )}
        </Panel>
      )}
      {tab === 'enroll' && (
        <Panel title="学籍异动 · 教务发起 / 校领导终审" extra={canInitiateEnrollment(app.role) ? <button className="btn btn-primary btn-sm" disabled={app.archived} onClick={() => void localApi.initiateChange({ studentId: 'NEW2', studentName: '宋清和', className: '高二(6)班', changeType: 'TRANSFER_IN', effectiveDate: '2026-12-23', reason: '外市转入' }).then(setChanges).then(() => app.toast('已发起转入登记，待校领导终审'))}>发起转入</button> : undefined}>
          <div className="biz-scroll">
            <table className="biz-table">
              <thead><tr><th>学生</th><th>类型</th><th>生效日</th><th>状态</th><th>移动端标识</th><th>操作</th></tr></thead>
              <tbody>
                {changes.map((c) => (
                  <tr key={c.id}>
                    <td>{c.studentName} · {c.className}</td>
                    <td>{CHANGE_TYPE_LABEL[c.changeType]}</td>
                    <td>{c.effectiveDate}</td>
                    <td><span className="badge badge-warm">{APPROVAL_STATUS_LABEL[c.approvalStatus]}</span>{c.finalApprover ? ` · ${c.finalApprover}` : ''}</td>
                    <td>{c.mobileHint}</td>
                    <td>
                      {canFinalApproveEnrollment(app.role) && c.approvalStatus === 'PENDING_FINAL' && (
                        <div className="row">
                          <button className="btn btn-primary btn-sm" disabled={app.archived} onClick={() => void localApi.finalApproveChange(c.id, 'APPROVE', app.role).then(setChanges).then(() => app.toast('终审通过，已切割业务'))}>终审通过</button>
                          <button className="btn btn-subtle btn-sm" disabled={app.archived} onClick={() => void localApi.finalApproveChange(c.id, 'REJECT', app.role).then(setChanges)}>退回</button>
                        </div>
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
