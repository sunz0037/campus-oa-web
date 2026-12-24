import { useEffect, useMemo, useState } from 'react'
import {
  CHINESE_CHAPTER_COUNT,
  CHINESE_CHAPTERS,
  CHINESE_CURRENT_WEEK,
  CHINESE_EXAMS,
  CHINESE_EXPECTED_COMPLETED,
  CHINESE_PROGRESS,
  CHINESE_ROSTERS,
  CHINESE_SUBJECT,
  CHINESE_TEACHER,
  CHINESE_WEEKS,
} from '../mocks/chineseSubject'
import { SUBJECT_MATRIX, TEACHING_GROUPS } from '../mocks/ops'
import {
  SUBJECT_LEAD_CHAPTER_COUNT,
  SUBJECT_LEAD_CHAPTERS,
  SUBJECT_LEAD_CURRENT_WEEK,
  SUBJECT_LEAD_EXPECTED_COMPLETED,
  SUBJECT_LEAD_NAME,
  SUBJECT_LEAD_SUBJECT,
  SUBJECT_LEAD_WEEKS,
} from '../mocks/subjectLead'
import { KpiRow, Panel } from '../components/ui/BizChrome'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import type { SubjectLeadClassRoster, SubjectLeadExam, SubjectLeadProgress } from '../types'
import { analyzeSubject, medianScore, subjectValues } from '../utils/scores'

export function SubjectsPage() {
  const app = useApp()
  const isLead = app.role === 'SUBJECT_LEAD'
  const isTeacher = app.role === 'TEACHER'
  const showCompare = isLead || isTeacher
  const subject = isTeacher ? CHINESE_SUBJECT : SUBJECT_LEAD_SUBJECT
  const teacherName = isTeacher ? CHINESE_TEACHER : SUBJECT_LEAD_NAME
  const weeks = isTeacher ? CHINESE_WEEKS : SUBJECT_LEAD_WEEKS
  const currentWeek = isTeacher ? CHINESE_CURRENT_WEEK : SUBJECT_LEAD_CURRENT_WEEK
  const chapterCount = isTeacher ? CHINESE_CHAPTER_COUNT : SUBJECT_LEAD_CHAPTER_COUNT
  const expectedCompleted = isTeacher ? CHINESE_EXPECTED_COMPLETED : SUBJECT_LEAD_EXPECTED_COMPLETED
  const chaptersByGrade = isTeacher ? CHINESE_CHAPTERS : SUBJECT_LEAD_CHAPTERS
  const [exams, setExams] = useState<SubjectLeadExam[]>([])
  const [rosters, setRosters] = useState<SubjectLeadClassRoster[]>([])
  const [progress, setProgress] = useState<SubjectLeadProgress[]>([])

  useEffect(() => {
    if (isTeacher) {
      setExams(CHINESE_EXAMS)
      setRosters(CHINESE_ROSTERS)
      setProgress(CHINESE_PROGRESS)
      return
    }
    if (!isLead) return
    void localApi.listSubjectLeadExams().then(setExams)
    void localApi.listSubjectLeadRosters().then(setRosters)
    void localApi.listSubjectLeadProgress().then(setProgress)
  }, [isLead, isTeacher])

  const examBlocks = useMemo(() => exams.map((exam) => {
    const classes = rosters.filter((item) => item.examId === exam.id).map((item) => {
      const values = subjectValues(item.rows, subject)
      const stat = analyzeSubject(item.rows, subject)
      return { ...item, stat, median: medianScore(values) }
    })
    const gradeAverage = classes.length
      ? Math.round((classes.reduce((sum, item) => sum + item.stat.average, 0) / classes.length) * 10) / 10
      : 0
    return { exam, classes, gradeAverage }
  }), [exams, rosters, subject])

  const behindCount = progress.filter((item) => item.pace === '落后').length
  const aheadCount = progress.filter((item) => item.pace === '超前').length
  const weekPct = Math.round((currentWeek / weeks) * 100)

  return (
    <div className="page-body">
      {showCompare && (
        <>
          <div className="glass biz-note">
            <div>
              <span className="demo-flag">演示数据</span>
              <span style={{ marginLeft: 8 }}>
                {isTeacher ? `${teacherName}任教${subject}` : `${teacherName}负责${subject}`}。当前学期共 {weeks} 周授课，涉及 {chapterCount} 个知识点或章节。以下进度与各次考试均为本地模拟，便于各班相互参考。
              </span>
            </div>
          </div>
          <KpiRow items={[
            { label: isTeacher ? '任教学科' : '负责科目', value: subject },
            { label: '当前周次', value: `第 ${currentWeek} / ${weeks} 周` },
            { label: '应完成知识点', value: `${expectedCompleted} / ${chapterCount}` },
            { label: '进度落后班级', value: behindCount, tone: behindCount ? 'warm-c' : undefined },
          ]} />

          <Panel
            fill={false}
            title={`${subject} · 各班授课进度对照`}
            extra={<span className="xs muted">第 {currentWeek} 周 · 超前 {aheadCount} 个班 · 落后 {behindCount} 个班</span>}
          >
            <div className="week-track">
              <div className="between">
                <span className="xs muted">学期进度位置</span>
                <span className="xs b">第 {currentWeek} / {weeks} 周 · {weekPct}%</span>
              </div>
              <div className="bar" style={{ height: 8 }}><i style={{ width: `${weekPct}%` }} /></div>
              <div className="xs muted">按 15 个知识点均摊，当前应完成约 {expectedCompleted} 个。各班已完成数量可直接对照，不一致的班级会标出超前或落后。</div>
            </div>
            <div className="biz-scroll">
              <table className="biz-table chapter-table">
                <thead>
                  <tr>
                    <th>班级</th>
                    <th>任课教师</th>
                    <th>已完成</th>
                    <th>当前知识点</th>
                    <th>对照</th>
                    {Array.from({ length: chapterCount }, (_, i) => <th key={i + 1} className="chapter-col">{i + 1}</th>)}
                    <th>说明</th>
                  </tr>
                </thead>
                <tbody>
                  {progress.map((item) => {
                    const chapters = chaptersByGrade[item.grade] ?? []
                    const current = chapters.find((c) => c.index === item.currentIndex)
                    return (
                      <tr key={item.className}>
                        <td className="b">{item.className}</td>
                        <td>{item.teacher}</td>
                        <td className="mono">{item.completedCount} / {chapterCount}</td>
                        <td>{current ? `${current.index}. ${current.title}` : '—'}</td>
                        <td>
                          <span className={`badge ${item.pace === '同步' ? 'badge-accent' : item.pace === '超前' ? 'badge-warm' : 'badge-danger'}`}>{item.pace}</span>
                        </td>
                        {chapters.map((chapter) => {
                          const state = chapter.index <= item.completedCount ? 'done' : chapter.index === item.currentIndex ? 'current' : 'todo'
                          return (
                            <td key={chapter.index} className="chapter-col">
                              <span className={`chapter-dot ${state}`} title={`${chapter.index}. ${chapter.title}`}>{state === 'done' ? '●' : state === 'current' ? '◐' : '○'}</span>
                            </td>
                          )
                        })}
                        <td className="xs muted">{item.note}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="xs muted">● 已完成　◐ 进行中　○ 未开始。同一年级共用 15 个知识点，便于班级之间对照并保持进度一致。</div>
          </Panel>

          <Panel fill={false} title={`${subject} · 各次考试班级对比`} extra={<span className="xs muted">均分、中位数、最高分均由各班学生成绩本地计算</span>}>
            <div className="xs muted">缺考、缓考不计入。中位数按该班有效成绩排序后计算。可对照同一次考试里各班均分、中位数与最高分，便于学习借鉴。</div>
            {examBlocks.map((block) => (
              <div key={block.exam.id} className="exam-block">
                <div className="between">
                  <div className="b">{block.exam.name}</div>
                  <span className="xs muted">{block.exam.date} · {block.exam.status} · 班均 {block.gradeAverage}</span>
                </div>
                <div className="biz-scroll">
                  <table className="biz-table">
                    <thead>
                      <tr>
                        <th>班级</th><th>任课教师</th><th>参考人数</th><th>均分</th><th>中位数</th><th>最高分</th><th>最低分</th><th>与本次班均差</th>
                      </tr>
                    </thead>
                    <tbody>
                      {block.classes.map((item) => {
                        const delta = Math.round((item.stat.average - block.gradeAverage) * 10) / 10
                        return (
                          <tr key={item.className}>
                            <td className="b">{item.className}</td>
                            <td>{item.teacher}</td>
                            <td className="mono">{item.stat.attended}</td>
                            <td className="mono">{item.stat.average}</td>
                            <td className="mono">{item.median}</td>
                            <td className="mono">{item.stat.highest}</td>
                            <td className="mono">{item.stat.lowest}</td>
                            <td className={`mono ${delta < 0 ? 'warm-c' : ''}`}>{delta > 0 ? `+${delta}` : delta}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </Panel>
        </>
      )}

      <Panel fill={!showCompare} title="学科教研组织" extra={(app.role === 'SUBJECT_LEAD' || app.role === 'ACADEMIC_ADMIN' || app.role === 'SYS_ADMIN') ? <button className="btn btn-subtle btn-sm" onClick={() => app.toast('已保存教研组说明（本地模拟）')}>维护本学科组织</button> : undefined}>
        <div className="zebra-list">
        {TEACHING_GROUPS.map((g) => (
          <div key={g.name} className="mini-row"><span><b>{g.name}</b> · 组长 {g.lead} · {g.members} 人</span><span className="xs muted">{g.progress}</span></div>
        ))}
        </div>
      </Panel>
      <Panel fill={!showCompare} title="年级基准学科矩阵">
        <div className="biz-scroll">
          <table className="biz-table">
            <thead><tr><th>年级</th><th>开设学科</th></tr></thead>
            <tbody>{SUBJECT_MATRIX.map((r) => <tr key={r.grade}><td>{r.grade}</td><td>{r.subjects.join('、')}</td></tr>)}</tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
