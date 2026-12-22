import type { ScoreRow } from '../types'

export const SCORE_SUBJECTS = ['语文', '数学', '英语'] as const
export const FULL_SCORE = 150
export const PASS_SCORE = 90
export const EXCELLENT_SCORE = 120

export interface SubjectStat {
  subject: string
  attended: number
  average: number
  highest: number
  lowest: number
  passRate: number
  excellentRate: number
}

function validValues(rows: ScoreRow[], subject: string): number[] {
  return rows
    .map((row) => row.scores[subject])
    .filter((cell) => cell && cell.status === 'NORMAL' && cell.value !== null)
    .map((cell) => cell!.value as number)
}

export function analyzeSubject(rows: ScoreRow[], subject: string): SubjectStat {
  const values = validValues(rows, subject)
  const attended = values.length
  const sum = values.reduce((a, b) => a + b, 0)
  return {
    subject,
    attended,
    average: attended ? Math.round((sum / attended) * 10) / 10 : 0,
    highest: attended ? Math.max(...values) : 0,
    lowest: attended ? Math.min(...values) : 0,
    passRate: attended ? Math.round((values.filter((v) => v >= PASS_SCORE).length / attended) * 1000) / 10 : 0,
    excellentRate: attended ? Math.round((values.filter((v) => v >= EXCELLENT_SCORE).length / attended) * 1000) / 10 : 0,
  }
}

export function analyzeScores(rows: ScoreRow[], subjects: readonly string[] = SCORE_SUBJECTS): SubjectStat[] {
  return subjects.map((subject) => analyzeSubject(rows, subject))
}

export function formatScoreCell(cell: ScoreRow['scores'][string] | undefined): string {
  if (!cell) return '—'
  if (cell.status === 'ABSENT') return '缺考'
  if (cell.status === 'DEFERRED') return '缓考'
  return String(cell.value ?? '')
}
