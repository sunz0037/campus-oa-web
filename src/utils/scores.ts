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

export function medianScore(values: number[]): number {
  if (!values.length) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  const raw = sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
  return Math.round(raw * 10) / 10
}

export function subjectValues(rows: ScoreRow[], subject: string): number[] {
  return validValues(rows, subject)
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

function rankByScore(entries: { id: string; value: number }[]): Record<string, number> {
  const sorted = [...entries].sort((a, b) => b.value - a.value)
  const ranks: Record<string, number> = {}
  sorted.forEach((item, index) => {
    ranks[item.id] = index > 0 && item.value === sorted[index - 1].value ? ranks[sorted[index - 1].id] : index + 1
  })
  return ranks
}

export function subjectRanks(rows: ScoreRow[], subject: string): Record<string, number> {
  return rankByScore(
    rows
      .filter((row) => row.scores[subject]?.status === 'NORMAL' && row.scores[subject]?.value !== null)
      .map((row) => ({ id: row.studentId, value: row.scores[subject]!.value as number })),
  )
}

export function studentTotal(row: ScoreRow, subjects: readonly string[] = SCORE_SUBJECTS): number | null {
  let sum = 0
  for (const subject of subjects) {
    const cell = row.scores[subject]
    if (!cell || cell.status !== 'NORMAL' || cell.value === null) return null
    sum += cell.value
  }
  return sum
}

export function totalRanks(rows: ScoreRow[], subjects: readonly string[] = SCORE_SUBJECTS): Record<string, number> {
  return rankByScore(
    rows
      .map((row) => ({ id: row.studentId, value: studentTotal(row, subjects) }))
      .filter((item): item is { id: string; value: number } => item.value !== null),
  )
}

export function formatRank(rank: number | undefined): string {
  return rank ? `第${rank}名` : '—'
}
