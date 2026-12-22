import { SCORE_ROWS } from './ops'
import type { ScoreRow, ScoreStatus, SubjectLeadChapter, SubjectLeadClassRoster, SubjectLeadExam, SubjectLeadProgress } from '../types'

export const SUBJECT_LEAD_SUBJECT = '数学'
export const SUBJECT_LEAD_NAME = '沈明远'
export const SUBJECT_LEAD_WEEKS = 18
export const SUBJECT_LEAD_CURRENT_WEEK = 17
export const SUBJECT_LEAD_CHAPTER_COUNT = 15
/** 第 17 / 18 周时，按 15 个知识点均摊，应完成约 14 个。 */
export const SUBJECT_LEAD_EXPECTED_COMPLETED = 14

export const SUBJECT_LEAD_CHAPTERS: Record<string, SubjectLeadChapter[]> = {
  高一: [
    { index: 1, title: '集合的概念' },
    { index: 2, title: '集合的运算' },
    { index: 3, title: '充分条件与必要条件' },
    { index: 4, title: '函数的概念' },
    { index: 5, title: '函数的单调性' },
    { index: 6, title: '函数的奇偶性' },
    { index: 7, title: '幂函数' },
    { index: 8, title: '指数函数' },
    { index: 9, title: '对数函数' },
    { index: 10, title: '函数的零点' },
    { index: 11, title: '三角函数概念' },
    { index: 12, title: '诱导公式' },
    { index: 13, title: '正弦余弦图像' },
    { index: 14, title: '函数 y=Asin(ωx+φ)' },
    { index: 15, title: '学期综合复习' },
  ],
  高二: [
    { index: 1, title: '空间几何体' },
    { index: 2, title: '点线面位置关系' },
    { index: 3, title: '空间向量' },
    { index: 4, title: '直线与方程' },
    { index: 5, title: '圆与方程' },
    { index: 6, title: '椭圆' },
    { index: 7, title: '双曲线与抛物线' },
    { index: 8, title: '数列的概念' },
    { index: 9, title: '等差数列' },
    { index: 10, title: '等比数列' },
    { index: 11, title: '数列求和' },
    { index: 12, title: '不等式性质' },
    { index: 13, title: '基本不等式' },
    { index: 14, title: '一元二次不等式' },
    { index: 15, title: '学期综合复习' },
  ],
  高三: [
    { index: 1, title: '集合与常用逻辑' },
    { index: 2, title: '函数与基本初等函数' },
    { index: 3, title: '三角函数与解三角形' },
    { index: 4, title: '平面向量' },
    { index: 5, title: '数列' },
    { index: 6, title: '不等式' },
    { index: 7, title: '立体几何' },
    { index: 8, title: '解析几何·直线与圆' },
    { index: 9, title: '解析几何·圆锥曲线' },
    { index: 10, title: '导数运算' },
    { index: 11, title: '导数应用' },
    { index: 12, title: '概率统计' },
    { index: 13, title: '复数与计数原理' },
    { index: 14, title: '函数与导数综合' },
    { index: 15, title: '一轮复习收官' },
  ],
}

export const SUBJECT_LEAD_EXAMS: SubjectLeadExam[] = [
  { id: 'SL-YK1', name: '9 月月考', date: '2026-09-24', grade: '全年级', status: '已发布' },
  { id: 'SL-QZ', name: '期中考试', date: '2026-11-12', grade: '全年级', status: '已发布' },
  { id: 'SL-YK2', name: '12 月月考', date: '2026-12-10', grade: '全年级', status: '已发布' },
]

const CLASS_SPECS: { className: string; grade: string; teacher: string; prefix: string; names: string[]; base: number; reuseScoreRows?: boolean }[] = [
  { className: '高一(2)班', grade: '高一', teacher: '何敏', prefix: '202512', names: ['曹予安', '丁清和', '冯晚晴', '高景行', '蒋沐白', '陆知夏', '任嘉禾', '宋雨桐'], base: 104 },
  { className: '高二(1)班', grade: '高二', teacher: '徐老师', prefix: '202601', names: ['苏晴', '钱予舟', '吴清扬', '郑沐辰', '王嘉树', '李晚晴', '周知夏', '陈景行'], base: 101 },
  { className: '高二(3)班', grade: '高二', teacher: '陈志远', prefix: '202603', names: [], base: 103, reuseScoreRows: true },
  { className: '高二(4)班', grade: '高二', teacher: '陈志远', prefix: '202604', names: ['陆明远', '黄予安', '林清和', '赵嘉禾', '孙晚晴', '周沐白', '吴知夏', '郑景行'], base: 97 },
  { className: '高二(5)班', grade: '高二', teacher: '刘芳', prefix: '202605', names: [], base: 99, reuseScoreRows: true },
  { className: '高三(2)班', grade: '高三', teacher: '马老师', prefix: '202432', names: ['唐可欣', '马予舟', '何清扬', '许嘉树', '沈雨桐', '韩沐白', '曹知夏', '丁景行'], base: 110 },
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
  const n = hash(`${examId}|${className}|${studentNo}`)
  if (n % 41 === 0) return { status: 'ABSENT', value: null }
  if (n % 53 === 0) return { status: 'DEFERRED', value: null }
  const examBias = examId === 'SL-YK1' ? -2 : examId === 'SL-YK2' ? 2 : 0
  const spread = (n % 33) - 14
  const value = Math.max(48, Math.min(146, base + examBias + spread + (index % 4) - 1))
  return { status: 'NORMAL', value }
}

function extraRows(examId: string, spec: (typeof CLASS_SPECS)[number]): ScoreRow[] {
  return spec.names.map((name, index) => {
    const studentNo = `${spec.prefix}${String(index + 1).padStart(2, '0')}`
    return {
      studentId: `${spec.prefix}-${index + 1}`,
      studentName: name,
      className: spec.className,
      scores: { 数学: cell(examId, spec.className, studentNo, index, spec.base) },
    }
  })
}

function existingClassRows(className: string, examId: string, base: number): ScoreRow[] {
  if (examId === 'SL-QZ') {
    return SCORE_ROWS.filter((row) => row.className === className).map((row) => ({
      studentId: row.studentId,
      studentName: row.studentName,
      className: row.className,
      scores: { 数学: row.scores['数学'] ?? { status: 'ABSENT', value: null } },
    }))
  }
  return SCORE_ROWS.filter((row) => row.className === className).map((row, index) => ({
    studentId: row.studentId,
    studentName: row.studentName,
    className: row.className,
    scores: { 数学: cell(examId, className, row.studentId, index, base) },
  }))
}

function rowsFor(examId: string, spec: (typeof CLASS_SPECS)[number]): ScoreRow[] {
  return spec.reuseScoreRows ? existingClassRows(spec.className, examId, spec.base) : extraRows(examId, spec)
}

export const SUBJECT_LEAD_ROSTERS: SubjectLeadClassRoster[] = SUBJECT_LEAD_EXAMS.flatMap((exam) =>
  CLASS_SPECS.map((spec) => ({
    examId: exam.id,
    className: spec.className,
    grade: spec.grade,
    teacher: spec.teacher,
    rows: rowsFor(exam.id, spec),
  })),
)

export const SUBJECT_LEAD_PROGRESS: SubjectLeadProgress[] = [
  { className: '高一(2)班', grade: '高一', teacher: '何敏', completedCount: 14, currentIndex: 15, pace: '同步', note: '已完成前 14 个知识点，本周进入学期综合复习' },
  { className: '高二(1)班', grade: '高二', teacher: '徐老师', completedCount: 13, currentIndex: 14, pace: '落后', note: '仍在一元二次不等式，比参照进度少 1 个知识点' },
  { className: '高二(3)班', grade: '高二', teacher: '陈志远', completedCount: 14, currentIndex: 15, pace: '同步', note: '与学期参照进度一致，已进入综合复习' },
  { className: '高二(4)班', grade: '高二', teacher: '陈志远', completedCount: 11, currentIndex: 12, pace: '落后', note: '停在不等式性质，比参照进度少 3 个知识点' },
  { className: '高二(5)班', grade: '高二', teacher: '刘芳', completedCount: 13, currentIndex: 14, pace: '落后', note: '等比与求和用时偏多，当前在一元二次不等式' },
  { className: '高三(2)班', grade: '高三', teacher: '马老师', completedCount: 15, currentIndex: 15, pace: '超前', note: '15 个知识点已全部完成，进入一轮复习收官' },
]
