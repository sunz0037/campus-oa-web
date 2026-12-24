import { SCORE_ROWS } from './ops'
import type { ScoreRow, ScoreStatus, SubjectLeadChapter, SubjectLeadClassRoster, SubjectLeadExam, SubjectLeadProgress } from '../types'

export const CHINESE_SUBJECT = '语文'
export const CHINESE_TEACHER = '林清欢'
export const CHINESE_WEEKS = 18
export const CHINESE_CURRENT_WEEK = 17
export const CHINESE_CHAPTER_COUNT = 15
export const CHINESE_EXPECTED_COMPLETED = 14

export const CHINESE_CHAPTERS: Record<string, SubjectLeadChapter[]> = {
  高二: [
    { index: 1, title: '论语选读' },
    { index: 2, title: '古代散文' },
    { index: 3, title: '现代诗歌' },
    { index: 4, title: '小说阅读' },
    { index: 5, title: '语言文字运用' },
    { index: 6, title: '作文审题' },
    { index: 7, title: '作文结构' },
    { index: 8, title: '文言文虚词' },
    { index: 9, title: '诗歌鉴赏' },
    { index: 10, title: '论述类文本' },
    { index: 11, title: '文学类文本' },
    { index: 12, title: '实用类文本' },
    { index: 13, title: '名著阅读' },
    { index: 14, title: '表达与交流' },
    { index: 15, title: '学期综合复习' },
  ],
}

export const CHINESE_EXAMS: SubjectLeadExam[] = [
  { id: 'YW-YK1', name: '9 月月考', date: '2026-09-24', grade: '高二', status: '已发布' },
  { id: 'YW-QZ', name: '期中考试', date: '2026-11-12', grade: '高二', status: '已发布' },
  { id: 'YW-YK2', name: '12 月月考', date: '2026-12-10', grade: '高二', status: '已发布' },
]

const CLASS_SPECS: { className: string; teacher: string; prefix: string; names: string[]; base: number; reuseScoreRows?: boolean }[] = [
  { className: '高二(1)班', teacher: '马老师', prefix: '202601', names: ['苏晴', '钱予舟', '吴清扬', '郑沐辰', '王嘉树', '李晚晴', '周知夏', '陈景行'], base: 108 },
  { className: '高二(3)班', teacher: '林清欢', prefix: '202603', names: [], base: 112, reuseScoreRows: true },
  { className: '高二(4)班', teacher: '徐老师', prefix: '202604', names: ['陆明远', '黄予安', '林清和', '赵嘉禾', '孙晚晴', '周沐白', '吴知夏', '郑景行'], base: 104 },
  { className: '高二(5)班', teacher: '林清欢', prefix: '202605', names: [], base: 109, reuseScoreRows: true },
]

function hash(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function cell(examId: string, className: string, studentNo: string, index: number, base: number): { status: ScoreStatus; value: number | null } {
  const n = hash(`${examId}|${className}|${studentNo}|语文`)
  if (n % 43 === 0) return { status: 'ABSENT', value: null }
  if (n % 59 === 0) return { status: 'DEFERRED', value: null }
  const examBias = examId === 'YW-YK1' ? -1 : examId === 'YW-YK2' ? 2 : 0
  const spread = (n % 29) - 12
  const value = Math.max(60, Math.min(146, base + examBias + spread + (index % 3) - 1))
  return { status: 'NORMAL', value }
}

function extraRows(examId: string, spec: (typeof CLASS_SPECS)[number]): ScoreRow[] {
  return spec.names.map((name, index) => {
    const studentNo = `${spec.prefix}${String(index + 1).padStart(2, '0')}`
    return {
      studentId: `${spec.prefix}-yw-${index + 1}`,
      studentName: name,
      className: spec.className,
      scores: { 语文: cell(examId, spec.className, studentNo, index, spec.base) },
    }
  })
}

function existingClassRows(className: string, examId: string, base: number): ScoreRow[] {
  if (examId === 'YW-QZ') {
    return SCORE_ROWS.filter((row) => row.className === className).map((row) => ({
      studentId: row.studentId,
      studentName: row.studentName,
      className: row.className,
      scores: { 语文: row.scores['语文'] ?? { status: 'ABSENT', value: null } },
    }))
  }
  return SCORE_ROWS.filter((row) => row.className === className).map((row, index) => ({
    studentId: row.studentId,
    studentName: row.studentName,
    className: row.className,
    scores: { 语文: cell(examId, className, row.studentId, index, base) },
  }))
}

export const CHINESE_ROSTERS: SubjectLeadClassRoster[] = CHINESE_EXAMS.flatMap((exam) =>
  CLASS_SPECS.map((spec) => ({
    examId: exam.id,
    className: spec.className,
    grade: '高二',
    teacher: spec.teacher,
    rows: spec.reuseScoreRows ? existingClassRows(spec.className, exam.id, spec.base) : extraRows(exam.id, spec),
  })),
)

export const CHINESE_PROGRESS: SubjectLeadProgress[] = [
  { className: '高二(1)班', grade: '高二', teacher: '马老师', completedCount: 14, currentIndex: 15, pace: '同步', note: '已完成前 14 个知识点，本周进入学期综合复习' },
  { className: '高二(3)班', grade: '高二', teacher: '林清欢', completedCount: 14, currentIndex: 15, pace: '同步', note: '与学期参照进度一致，已进入综合复习' },
  { className: '高二(4)班', grade: '高二', teacher: '徐老师', completedCount: 12, currentIndex: 13, pace: '落后', note: '仍在名著阅读，比参照进度少 2 个知识点' },
  { className: '高二(5)班', grade: '高二', teacher: '林清欢', completedCount: 13, currentIndex: 14, pace: '落后', note: '表达与交流用时偏多，当前在表达与交流' },
]
