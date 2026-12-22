import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import type { ExportJob, GrowthReport, Student } from '../types'
import { EXPORT_STATUS_LABEL } from '../utils/labels'

export function ReportPage() {
  const { studentId = '' } = useParams()
  const app = useApp()
  const [stu, setStu] = useState<Student | null>(null)
  const [report, setReport] = useState<GrowthReport | null>(null)
  const [job, setJob] = useState<ExportJob | null>(null)

  useEffect(() => {
    void localApi.getStudent(studentId).then(setStu)
    void localApi.listReports().then((list) => setReport(list.find((r) => r.studentId === studentId) ?? {
      studentId, studentName: '', className: '', scope: 'TERM', status: 'DRAFT', comment: '系统已生成客观摘要草稿，待教师审定。', attendance: '出勤记录已汇总', scoreTrend: '近几次大考百分位区间稳定', percentileBand: '中游区间',
    }))
  }, [studentId])

  useEffect(() => {
    if (!job || job.status === 'SUCCESS' || job.status === 'FAILED') return
    const t = window.setTimeout(() => { void localApi.pollExport(job.id).then(setJob) }, 700)
    return () => window.clearTimeout(t)
  }, [job])

  if (!stu || !report) return <div className="glass biz-panel">正在载入报告…</div>

  return (
    <div className="page-body">
      <div className="report-sheet">
        <div className="between">
          <div>
            <div className="b" style={{ fontSize: 20 }}>{stu.name} · 学期成长报告</div>
            <div className="xs muted">{stu.className} · 仅含本人数据 · 百分位区间呈现 · 不含绝对名次</div>
          </div>
          <span className={`badge ${report.status === 'PUBLISHED' ? 'badge-accent' : 'badge-warm'}`}>{report.status === 'PUBLISHED' ? '已发布' : '草稿'}</span>
        </div>
        <div className="grid3" style={{ marginTop: 16 }}>
          <div className="stat"><span className="v">{stu.attendanceRate}%</span><span className="k">出勤与健康</span></div>
          <div className="stat"><span className="v">{report.percentileBand}</span><span className="k">学业区间</span></div>
          <div className="stat"><span className="v">语数英</span><span className="k">修读课程</span></div>
        </div>
        <p style={{ marginTop: 14, lineHeight: 1.6 }}>{report.comment}</p>
        <p className="muted">{report.attendance}；{report.scoreTrend}。</p>
        <div className="row" style={{ marginTop: 16 }}>
          {(app.role === 'TEACHER' || app.role === 'ACADEMIC_ADMIN' || app.role === 'SYS_ADMIN') && (
            <button className="btn btn-primary" disabled={app.archived} onClick={() => void localApi.publishReport(stu.id).then(() => { app.toast('报告已发布'); setReport({ ...report, status: 'PUBLISHED', studentName: stu.name, className: stu.className }) })}>审定并发布</button>
          )}
          <button className="btn btn-subtle" onClick={() => void localApi.startExport(stu.id).then(setJob)}>异步导出 PDF</button>
        </div>
        {job && <div className="tile" style={{ marginTop: 12 }}>导出任务 {job.id} · {EXPORT_STATUS_LABEL[job.status]} · {job.progress}% {job.status === 'SUCCESS' ? `· 可下载 ${job.fileName}（本地模拟）` : ''}</div>}
      </div>
    </div>
  )
}
