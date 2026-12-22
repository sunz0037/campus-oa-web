import type { HistoryExam, HistoryExamResult, HistoryScoreStudent, ScoreStatus } from '../types'

const CLASS_STUDENTS: Record<string, { id: string; no: string; name: string }[]> = {
  '高二(3)班': [
    { id: 'S01', no: '20260301', name: '王梓涵' },
    { id: 'S02', no: '20260302', name: '李想' },
    { id: 'S03', no: '20260303', name: '陈一诺' },
    { id: 'S04', no: '20260304', name: '周雨桐' },
    { id: 'S05', no: '20260305', name: '孙嘉树' },
    { id: 'S06', no: '20260306', name: '吴欣怡' },
    { id: 'H2307', no: '20260307', name: '郑清和' },
    { id: 'H2308', no: '20260308', name: '冯予安' },
    { id: 'H2309', no: '20260309', name: '蒋沐辰' },
    { id: 'H2310', no: '20260310', name: '沈嘉禾' },
    { id: 'H2311', no: '20260311', name: '韩雨桐' },
    { id: 'H2312', no: '20260312', name: '曹景行' },
  ],
  '高二(5)班': [
    { id: 'S07', no: '20260501', name: '赵子墨' },
    { id: 'S08', no: '20260502', name: '郑浩然' },
    { id: 'S09', no: '20260503', name: '林语汐' },
    { id: 'S10', no: '20260504', name: '黄俊杰' },
    { id: 'S11', no: '20260505', name: '许梦琪' },
    { id: 'S12', no: '20260506', name: '何宇航' },
    { id: 'H2507', no: '20260507', name: '唐清扬' },
    { id: 'H2508', no: '20260508', name: '陆晚晴' },
    { id: 'H2509', no: '20260509', name: '宋予舟' },
    { id: 'H2510', no: '20260510', name: '叶知夏' },
    { id: 'H2511', no: '20260511', name: '丁沐白' },
    { id: 'H2512', no: '20260512', name: '任嘉树' },
  ],
}

const EXAMS: Omit<HistoryExam, 'classId' | 'className' | 'subject'>[] = [
  { id: 'HX-2627-1-YK1', year: '2026-2027', term: '上学期', examType: '月考', name: '高二 9 月月考', date: '2026-09-24', fullScore: 150, passScore: 90, excellentScore: 120 },
  { id: 'HX-2627-1-QZ', year: '2026-2027', term: '上学期', examType: '期中', name: '高二期中考试', date: '2026-11-12', fullScore: 150, passScore: 90, excellentScore: 120 },
  { id: 'HX-2627-1-YK2', year: '2026-2027', term: '上学期', examType: '月考', name: '高二 12 月月考', date: '2026-12-10', fullScore: 150, passScore: 90, excellentScore: 120 },
  { id: 'HX-2627-1-ZL', year: '2026-2027', term: '上学期', examType: '质量检测', name: '期末复习质量检测', date: '2026-12-24', fullScore: 150, passScore: 90, excellentScore: 120 },
  { id: 'HX-2526-2-YK', year: '2025-2026', term: '下学期', examType: '月考', name: '高二 3 月月考', date: '2026-03-19', fullScore: 150, passScore: 90, excellentScore: 120 },
  { id: 'HX-2526-2-QZ', year: '2025-2026', term: '下学期', examType: '期中', name: '高二下学期期中考试', date: '2026-04-23', fullScore: 150, passScore: 90, excellentScore: 120 },
  { id: 'HX-2526-2-QM', year: '2025-2026', term: '下学期', examType: '期末', name: '高二下学期期末考试', date: '2026-07-02', fullScore: 150, passScore: 90, excellentScore: 120 },
  { id: 'HX-2526-1-QZ', year: '2025-2026', term: '上学期', examType: '期中', name: '高二上学期期中考试', date: '2025-11-13', fullScore: 150, passScore: 90, excellentScore: 120 },
  { id: 'HX-2526-1-QM', year: '2025-2026', term: '上学期', examType: '期末', name: '高二上学期期末考试', date: '2026-01-15', fullScore: 150, passScore: 90, excellentScore: 120 },
]

const SUBJECTS = ['语文', '数学', '英语', '物理', '化学', '生物']
const CLASS_IDS: Record<string, string> = { '高二(3)班': 'C23', '高二(5)班': 'C25' }

function hash(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function scoreOf(examId: string, className: string, subject: string, studentNo: string, index: number): { status: ScoreStatus; value: number | null } {
  const n = hash(`${examId}|${className}|${subject}|${studentNo}`)
  if (studentNo === '20260302' && subject === '数学' && examId.includes('QZ') && examId.includes('2627')) return { status: 'ABSENT', value: null }
  if (studentNo === '20260303' && subject === '数学' && examId.includes('2627-1-QZ')) return { status: 'DEFERRED', value: null }
  if (n % 47 === 0) return { status: 'ABSENT', value: null }
  if (n % 61 === 0) return { status: 'DEFERRED', value: null }
  const base = className === '高二(3)班' ? 108 : 102
  const subjectBias = subject === '语文' ? 4 : subject === '英语' ? 6 : subject === '数学' ? -2 : 0
  const examBias = examId.includes('QM') ? 3 : examId.includes('YK') ? -2 : 0
  const spread = (n % 37) - 16
  const value = Math.max(42, Math.min(148, base + subjectBias + examBias + spread + (index % 5) - 2))
  if (studentNo === '20260302' && subject === '语文' && examId === 'HX-2627-1-QZ') return { status: 'NORMAL', value: 0 }
  if (studentNo === '20260301' && subject === '语文' && examId === 'HX-2627-1-QZ') return { status: 'NORMAL', value: 108 }
  return { status: 'NORMAL', value }
}

function summarize(exam: HistoryExam, students: HistoryScoreStudent[]): HistoryExamResult {
  const vals = students.filter((s) => s.status === 'NORMAL' && s.value !== null).map((s) => s.value as number)
  const attended = vals.length
  const sum = vals.reduce((a, b) => a + b, 0)
  return {
    exam,
    expected: students.length,
    attended,
    average: attended ? Math.round((sum / attended) * 10) / 10 : 0,
    highest: attended ? Math.max(...vals) : 0,
    lowest: attended ? Math.min(...vals) : 0,
    passRate: attended ? Math.round((vals.filter((v) => v >= exam.passScore).length / attended) * 1000) / 10 : 0,
    excellentRate: attended ? Math.round((vals.filter((v) => v >= exam.excellentScore).length / attended) * 1000) / 10 : 0,
    students,
  }
}

export const HISTORY_RESULTS: HistoryExamResult[] = EXAMS.flatMap((exam) =>
  Object.keys(CLASS_STUDENTS).flatMap((className) =>
    SUBJECTS.map((subject) => {
      const full: HistoryExam = { ...exam, classId: CLASS_IDS[className], className, subject }
      const students = CLASS_STUDENTS[className].map((stu, index) => {
        const cell = scoreOf(exam.id, className, subject, stu.no, index)
        return {
          studentId: stu.id,
          studentNo: stu.no,
          studentName: stu.name,
          className,
          status: cell.status,
          value: cell.value,
        }
      })
      return summarize(full, students)
    }),
  ),
)

export const HISTORY_YEARS = ['2026-2027', '2025-2026']
export const HISTORY_CLASSES = ['高二(3)班', '高二(5)班']
export const HISTORY_SUBJECTS = SUBJECTS
export const HISTORY_EXAM_TYPES = ['月考', '期中', '期末', '质量检测'] as const
