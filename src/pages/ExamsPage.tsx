import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { KpiRow, PageTabs, Panel } from '../components/ui/BizChrome'
import { HISTORY_CLASSES, HISTORY_EXAM_TYPES, HISTORY_SUBJECTS, HISTORY_YEARS } from '../mocks/historyScores'
import { STUDENTS } from '../mocks/school'
import { canEditScores } from '../permissions/rbac'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import { useAi } from '../store/AiContext'
import type { ExamSession, GrowthReport, HistoryExamResult, ScoreImportPreview, ScoreRow } from '../types'
import { downloadCsv, readFileText } from '../utils/csv'
import { SCORE_STATUS_LABEL } from '../utils/labels'
import { SCORE_SUBJECTS, analyzeScores, formatRank, formatScoreCell, studentTotal, subjectRanks, totalRanks } from '../utils/scores'

export function ExamsPage() {
  const app = useApp()
  const ai = useAi()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'sessions'
  const [exams, setExams] = useState<ExamSession[]>([])
  const [scores, setScores] = useState<ScoreRow[]>([])
  const [reports, setReports] = useState<GrowthReport[]>([])
  const [examId, setExamId] = useState('E1')
  const [className, setClassName] = useState('高二(3)班')
  const [preview, setPreview] = useState<ScoreImportPreview | null>(null)
  const [analysisOpen, setAnalysisOpen] = useState(false)
  const [history, setHistory] = useState<HistoryExamResult[]>([])
  const [year, setYear] = useState('2026-2027')
  const [term, setTerm] = useState('上学期')
  const [histClass, setHistClass] = useState('高二(3)班')
  const [examType, setExamType] = useState('全部')
  const [subject, setSubject] = useState('语文')
  const [openExam, setOpenExam] = useState<string | null>(null)
  const [stuQ, setStuQ] = useState('')

  const reloadScores = () => { void localApi.listScores().then(setScores) }
  useEffect(() => {
    void localApi.listExams().then(setExams)
    reloadScores()
    void localApi.listReports().then(setReports)
  }, [])

  useEffect(() => {
    if (tab !== 'history') return
    void localApi.listHistoryScores({ year, term, className: histClass, examType, subject }).then(setHistory)
  }, [tab, year, term, histClass, examType, subject])

  const currentExam = exams.find((e) => e.id === examId) ?? exams[0]
  const classScores = useMemo(() => scores.filter((s) => s.className === className), [scores, className])
  const stats = useMemo(() => analyzeScores(classScores), [classScores])
  const ranksBySubject = useMemo(() => Object.fromEntries(SCORE_SUBJECTS.map((sub) => [sub, subjectRanks(classScores, sub)])), [classScores])
  const totalRankMap = useMemo(() => totalRanks(classScores), [classScores])

  const downloadTemplate = () => {
    const examName = currentExam?.name ?? '当前考试'
    const students = STUDENTS.filter((s) => s.className === className && s.status === 'ENROLLED')
    const rows = [
      ['考试名称', '班级', '学号', '姓名', ...SCORE_SUBJECTS],
      ...students.map((s) => {
        const row = scores.find((x) => x.studentId === s.id)
        return [examName, className, s.studentNo, s.name, ...SCORE_SUBJECTS.map((sub) => formatScoreCell(row?.scores[sub]))]
      }),
    ]
    downloadCsv(`${examName}-${className}-成绩录入模板.csv`, rows)
    app.toast('已下载带 UTF-8 BOM 的成绩录入模板')
  }

  const exportScores = () => {
    const examName = currentExam?.name ?? '当前考试'
    const rows = [
      ['考试名称', '班级', '学生', '语文', '数学', '英语'],
      ...classScores.map((row) => [examName, row.className, row.studentName, ...SCORE_SUBJECTS.map((sub) => formatScoreCell(row.scores[sub]))]),
    ]
    downloadCsv(`${examName}-${className}-成绩导出.csv`, rows)
    app.toast('成绩已导出')
  }

  const onUpload = async (file: File | undefined) => {
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.csv')) {
      app.toast('请上传 CSV 成绩文件')
      return
    }
    const text = await readFileText(file)
    const result = await localApi.previewScoreImport(text, currentExam?.name ?? '当前考试', className)
    setPreview(result)
  }

  const confirmImport = () => {
    if (!preview) return
    if (preview.issues.some((x) => x.level === 'error')) {
      app.toast('存在异常行，请修正后再导入')
      return
    }
    void localApi.applyScoreImport(preview.rows).then((next) => {
      setScores(next)
      setPreview(null)
      app.toast('成绩已写入当前成绩表，统计分析已刷新')
    })
  }

  return (
    <div className="page-body">
      <PageTabs tabs={[['sessions', '考试场次'], ['seats', '考场座次'], ['scores', '成绩录入与分析'], ['history', '历史成绩查询'], ['reports', '成长报告']]} value={tab} onChange={(id) => setParams({ tab: id })} />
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
        <>
          <div className="biz-filters">
            <select className="field" value={examId} onChange={(e) => setExamId(e.target.value)}>
              {exams.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
            <select className="field" value={className} onChange={(e) => setClassName(e.target.value)}>
              <option>高二(3)班</option>
              <option>高二(5)班</option>
            </select>
            {canEditScores(app.role) && (
              <>
                <button className="btn btn-subtle btn-sm" onClick={downloadTemplate}>下载成绩录入模板</button>
                <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}>
                  上传成绩文件导入
                  <input type="file" accept=".csv,text/csv" hidden onChange={(e) => { void onUpload(e.target.files?.[0]); e.target.value = '' }} />
                </label>
              </>
            )}
            <button className="btn btn-subtle btn-sm" onClick={exportScores}>导出成绩</button>
            <button className="btn btn-primary btn-sm" onClick={() => setAnalysisOpen(true)}>成绩分析</button>
            <button className="btn btn-subtle btn-sm" onClick={() => ai.openAi({ scene: 1, context: app.role === 'SUBJECT_LEAD' ? {} : { className }, contextLabel: `${app.role === 'SUBJECT_LEAD' ? '授课班级' : className} · 当前考试` })}>AI 诊断本班成绩</button>
            <button className="btn btn-subtle btn-sm" onClick={() => ai.openAi({ scene: 2, context: app.role === 'SUBJECT_LEAD' ? {} : { className }, contextLabel: `${app.role === 'SUBJECT_LEAD' ? '授课班级' : className} · 退步与偏科` })}>AI 退步与偏科预警</button>
            {app.role !== 'TEACHER' && (
              <button className="btn btn-subtle btn-sm" onClick={() => ai.openAi({ scene: 4, contextLabel: '高二年级横向对比' })}>AI 年级横向对比</button>
            )}
          </div>
          <Panel title={`${currentExam?.name ?? '当前考试'} · ${className} 学生成绩`} extra={<span className="xs muted">缺考 / 缓考不显示为 0，0 分计入均分</span>}>
            <div className="biz-scroll">
              <table className="biz-table">
                <thead><tr><th>学生</th><th>语文</th><th>数学</th><th>英语</th><th>总分</th><th>总分排名</th></tr></thead>
                <tbody>
                  {classScores.map((row) => {
                    const total = studentTotal(row)
                    return (
                    <tr key={row.studentId}>
                      <td>{row.studentName}</td>
                      {SCORE_SUBJECTS.map((sub) => {
                        const cell = row.scores[sub]
                        const text = formatScoreCell(cell)
                        return (
                          <td key={sub}>
                            <div className="score-cell">
                              {canEditScores(app.role) && !app.archived ? (
                                <input
                                  className="field"
                                  style={{ width: 72 }}
                                  value={cell?.status === 'NORMAL' ? String(cell.value ?? '') : ''}
                                  placeholder={text}
                                  onChange={(e) => {
                                    const v = e.target.value
                                    setScores((prev) => prev.map((item) => item.studentId === row.studentId ? { ...item, scores: { ...item.scores, [sub]: { status: 'NORMAL', value: v === '' ? null : Number(v) } } } : item))
                                  }}
                                  onBlur={(e) => {
                                    const v = e.target.value.trim()
                                    if (v === '缺考') void localApi.saveScore(row.studentId, sub, 'ABSENT', null).then(setScores)
                                    else if (v === '缓考') void localApi.saveScore(row.studentId, sub, 'DEFERRED', null).then(setScores)
                                    else if (v !== '') void localApi.saveScore(row.studentId, sub, 'NORMAL', Number(v)).then(setScores)
                                  }}
                                />
                              ) : text}
                              <span className="xs muted">{formatRank(ranksBySubject[sub]?.[row.studentId])}</span>
                            </div>
                          </td>
                        )
                      })}
                      <td>{total ?? '—'}</td>
                      <td>{formatRank(totalRankMap[row.studentId])}</td>
                    </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="xs muted">李想语文 0 分为有效成绩；数学缺考显示「缺考」而非 0。陈一诺数学缓考不计入均分。</div>
          </Panel>
        </>
      )}
      {tab === 'history' && (
        <>
          <div className="biz-filters">
            <select className="field" value={year} onChange={(e) => setYear(e.target.value)}>{HISTORY_YEARS.map((y) => <option key={y}>{y}</option>)}</select>
            <select className="field" value={term} onChange={(e) => setTerm(e.target.value)}><option>上学期</option><option>下学期</option></select>
            <select className="field" value={histClass} onChange={(e) => setHistClass(e.target.value)}>{HISTORY_CLASSES.map((c) => <option key={c}>{c}</option>)}</select>
            <select className="field" value={examType} onChange={(e) => setExamType(e.target.value)}><option>全部</option>{HISTORY_EXAM_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            <select className="field" value={subject} onChange={(e) => setSubject(e.target.value)}><option>全部</option>{HISTORY_SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select>
          </div>
          <Panel title="历史考试班级成绩汇总" extra={<span className="xs muted">可对比不同场次均分、及格率与优秀率</span>}>
            <div className="biz-scroll">
              <table className="biz-table">
                <thead><tr><th>考试</th><th>日期</th><th>班级</th><th>学科</th><th>参考人数</th><th>平均分</th><th>最高分</th><th>最低分</th><th>及格率</th><th>优秀率</th><th>明细</th></tr></thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={`${item.exam.id}-${item.exam.className}-${item.exam.subject}`}>
                      <td className="b">{item.exam.name}<div className="xs muted">{item.exam.year} · {item.exam.term} · {item.exam.examType}</div></td>
                      <td>{item.exam.date}</td>
                      <td>{item.exam.className}</td>
                      <td>{item.exam.subject}</td>
                      <td>{item.attended}/{item.expected}</td>
                      <td>{item.average}</td>
                      <td>{item.highest}</td>
                      <td>{item.lowest}</td>
                      <td>{item.passRate}%</td>
                      <td>{item.excellentRate}%</td>
                      <td><button className="btn btn-subtle btn-sm" onClick={() => setOpenExam(openExam === `${item.exam.id}-${item.exam.subject}` ? null : `${item.exam.id}-${item.exam.subject}`)}>{openExam === `${item.exam.id}-${item.exam.subject}` ? '收起' : '展开'}</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {history.length >= 2 && (
              <div className="xs muted">场次对比：{history[0].exam.name} {history[0].exam.subject} 均分 {history[0].average}，{history[1].exam.name} 均分 {history[1].average}，差值 {(history[0].average - history[1].average).toFixed(1)}</div>
            )}
          </Panel>
          {history.filter((item) => openExam === `${item.exam.id}-${item.exam.subject}`).map((item) => (
            <Panel key={item.exam.id + item.exam.subject} title={`${item.exam.name} · ${item.exam.className} · ${item.exam.subject} 学生成绩明细`} extra={
              <input className="field" value={stuQ} onChange={(e) => setStuQ(e.target.value)} placeholder="检索姓名 / 学号" />
            }>
              <div className="biz-scroll">
                <table className="biz-table">
                  <thead><tr><th>学号</th><th>姓名</th><th>班级</th><th>成绩</th><th>状态</th></tr></thead>
                  <tbody>
                    {item.students.filter((s) => !stuQ || s.studentName.includes(stuQ) || s.studentNo.includes(stuQ)).map((s) => (
                      <tr key={s.studentId}>
                        <td className="mono">{s.studentNo}</td>
                        <td>{s.studentName}</td>
                        <td>{s.className}</td>
                        <td>{s.status === 'NORMAL' ? s.value : '—'}</td>
                        <td>{SCORE_STATUS_LABEL[s.status]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          ))}
        </>
      )}
      {tab === 'reports' && (
        <Panel title="学生学期成长报告">
          <div className="zebra-list">
            {reports.map((r) => (
              <div key={r.studentId} className="mini-row">
                <span>{r.studentName} · {r.className} · {r.status === 'PUBLISHED' ? '已发布' : '草稿'}</span>
                <Link className="btn btn-subtle btn-sm" to={`/reports/${r.studentId}`}>预览</Link>
              </div>
            ))}
          </div>
        </Panel>
      )}
      {analysisOpen && (
        <div className="drawer-mask open" onClick={() => setAnalysisOpen(false)}>
          <div className="drawer-panel analysis-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="between">
              <b>成绩分析</b>
              <button className="btn btn-subtle btn-sm" onClick={() => setAnalysisOpen(false)}>关闭</button>
            </div>
            <div className="xs muted">{currentExam?.name ?? '当前考试'} · {className}</div>
            <div className="analysis-kpis">
              <KpiRow items={[
                { label: '语文均分', value: stats[0]?.average ?? 0 },
                { label: '数学均分', value: stats[1]?.average ?? 0, tone: 'accent-c' },
                { label: '英语均分', value: stats[2]?.average ?? 0 },
                { label: '语文及格率', value: `${stats[0]?.passRate ?? 0}%`, tone: 'warm-c' },
              ]} />
            </div>
            <div className="xs muted">缺考 / 缓考不计入均分，0 分计入均分；及格 90，优秀 120</div>
            <div className="biz-scroll">
              <table className="biz-table">
                <thead><tr><th>学科</th><th>参考人数</th><th>平均分</th><th>最高分</th><th>最低分</th><th>及格率</th><th>优秀率</th></tr></thead>
                <tbody>
                  {stats.map((s) => (
                    <tr key={s.subject}><td>{s.subject}</td><td>{s.attended}</td><td>{s.average}</td><td>{s.highest}</td><td>{s.lowest}</td><td>{s.passRate}%</td><td>{s.excellentRate}%</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="xs muted">李想语文 0 分为有效成绩；数学缺考、陈一诺数学缓考不计入均分。</div>
          </div>
        </div>
      )}
      {preview && (
        <div className="modal-mask open" onClick={() => setPreview(null)}>
          <div className="glass biz-panel import-modal" onClick={(e) => e.stopPropagation()}>
            <div className="between"><b>成绩导入预览与校验</b><button className="btn btn-subtle btn-sm" onClick={() => setPreview(null)}>关闭</button></div>
            <div className="grid3">
              <div className="stat"><span className="v">{preview.recognized}</span><span className="k">识别条数</span></div>
              <div className="stat"><span className="v accent-c">{preview.matched}</span><span className="k">匹配成功</span></div>
              <div className="stat"><span className="v warm-c">{preview.issues.length}</span><span className="k">异常提示</span></div>
            </div>
            <div className="xs muted">{preview.examName} · {preview.className}</div>
            <div className="zebra-list" style={{ maxHeight: 180, overflow: 'auto' }}>
              {preview.issues.map((issue, i) => (
                <div key={i} className="mini-row">
                  <span>第 {issue.line} 行 · {issue.studentName || issue.studentNo || '未知'} · {issue.message}</span>
                  <span className={`badge ${issue.level === 'error' ? 'badge-danger' : 'badge-warm'}`}>{issue.level === 'error' ? '异常' : '提醒'}</span>
                </div>
              ))}
              {preview.issues.length === 0 && <div className="mini-row"><span>校验通过，未发现异常行</span></div>}
            </div>
            <div className="biz-scroll" style={{ maxHeight: 220 }}>
              <table className="biz-table">
                <thead><tr><th>学生</th><th>语文</th><th>数学</th><th>英语</th></tr></thead>
                <tbody>
                  {preview.rows.map((row) => (
                    <tr key={row.studentId}><td>{row.studentName}</td>{SCORE_SUBJECTS.map((sub) => <td key={sub}>{formatScoreCell(row.scores[sub])}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button className="btn btn-primary" disabled={preview.issues.some((x) => x.level === 'error')} onClick={confirmImport}>确认写入当前成绩表</button>
          </div>
        </div>
      )}
    </div>
  )
}
