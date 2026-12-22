import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageTabs, Panel } from '../components/ui/BizChrome'
import { canEditScores } from '../permissions/rbac'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import type { ExamSession, GrowthReport, ScoreRow } from '../types'

export function ExamsPage() {
  const app = useApp()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'sessions'
  const [exams, setExams] = useState<ExamSession[]>([])
  const [scores, setScores] = useState<ScoreRow[]>([])
  const [reports, setReports] = useState<GrowthReport[]>([])
  useEffect(() => {
    void localApi.listExams().then(setExams)
    void localApi.listScores().then(setScores)
    void localApi.listReports().then(setReports)
  }, [])

  return (
    <div className="page-body">
      <PageTabs tabs={[['sessions', '考试场次'], ['seats', '考场座次'], ['scores', '成绩录入与分析'], ['reports', '成长报告']]} value={tab} onChange={(id) => setParams({ tab: id })} />
      {tab === 'sessions' && (
        <Panel title="考试场次管理">
          <div className="biz-scroll">
            <table className="biz-table">
              <thead><tr><th>场次</th><th>日期</th><th>科目</th><th>状态</th><th>录入率</th></tr></thead>
              <tbody>{exams.map((e) => <tr key={e.id}><td className="b">{e.name}</td><td>{e.date}</td><td>{e.subjects.join(' / ')}</td><td>{e.status}</td><td>{e.entryRate}%</td></tr>)}</tbody>
            </table>
          </div>
        </Panel>
      )}
      {tab === 'seats' && (
        <Panel title="考场座次 · 博学楼 302" extra={<span className="xs muted">公开群发公告不含学生名单与座号</span>}>
          <div className="seat-grid">
            {scores.concat(scores).slice(0, 12).map((s, i) => (
              <div key={s.studentId + i} className="seat"><span className="xs muted">座号 {i + 1}</span><b>{s.studentName}</b><span className="xs">{s.className}</span></div>
            ))}
          </div>
        </Panel>
      )}
      {tab === 'scores' && (
        <Panel title="成绩录入与多维分析" extra={<span className="xs muted">缺考 / 缓考不显示为 0，0 分计入均分</span>}>
          <div className="biz-scroll">
            <table className="biz-table">
              <thead><tr><th>学生</th><th>班级</th><th>语文</th><th>数学</th><th>英语</th></tr></thead>
              <tbody>
                {scores.map((row) => (
                  <tr key={row.studentId}>
                    <td>{row.studentName}</td>
                    <td>{row.className}</td>
                    {['语文', '数学', '英语'].map((sub) => {
                      const cell = row.scores[sub]
                      const text = cell.status === 'ABSENT' ? '缺考' : cell.status === 'DEFERRED' ? '缓考' : String(cell.value)
                      return (
                        <td key={sub}>
                          {canEditScores(app.role) && !app.archived ? (
                            <input className="field" style={{ width: 72 }} defaultValue={cell.status === 'NORMAL' ? String(cell.value ?? '') : ''} placeholder={text} onBlur={(e) => {
                              const v = e.target.value.trim()
                              if (v === '缺考') void localApi.saveScore(row.studentId, sub, 'ABSENT', null).then(setScores)
                              else if (v === '缓考') void localApi.saveScore(row.studentId, sub, 'DEFERRED', null).then(setScores)
                              else if (v !== '') void localApi.saveScore(row.studentId, sub, 'NORMAL', Number(v)).then(setScores)
                            }} />
                          ) : text}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="xs muted">李想语文 0 分为有效成绩；数学缺考显示「缺考」而非 0。陈一诺数学缓考不计入均分。</div>
        </Panel>
      )}
      {tab === 'reports' && (
        <Panel title="学生学期成长报告">
          {reports.map((r) => (
            <div key={r.studentId} className="mini-row">
              <span>{r.studentName} · {r.className} · {r.status === 'PUBLISHED' ? '已发布' : '草稿'}</span>
              <Link className="btn btn-subtle btn-sm" to={`/reports/${r.studentId}`}>预览</Link>
            </div>
          ))}
        </Panel>
      )}
    </div>
  )
}
