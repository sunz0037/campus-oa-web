import type { AttendanceAbsence, AttendanceDay, AttendanceMonthDay } from '../types'
import { DEMO_TODAY } from './timetable'

const CLASS_ID = 'C23'
const CLASS_NAME = '高二(3)班'
const EXPECTED = 45

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function dateStr(year: number, month: number, day: number): string {
  return `${year}-${pad(month)}-${pad(day)}`
}

function weekdayOf(year: number, month: number, day: number): number {
  const d = new Date(year, month - 1, day).getDay()
  return d === 0 ? 7 : d
}

function absencesFor(date: string): AttendanceAbsence[] {
  if (date === DEMO_TODAY) {
    return [
      { studentId: 'S02', studentName: '李想', reasonType: 'SICK', note: '病假已批，待晨检确认' },
      { studentId: 'S01', studentName: '王梓涵', reasonType: 'LATE', note: '07:58 到班，不扣实到' },
    ]
  }
  if (date === '2026-12-16') {
    return [{ studentId: 'S03', studentName: '陈一诺', reasonType: 'PERSONAL', note: '事假半天，已销假' }]
  }
  if (date === '2026-12-15') {
    return [{ studentId: 'S04', studentName: '周雨桐', reasonType: 'MID_LEAVE', note: '医务室就诊后返班，不扣实到' }]
  }
  if (date === '2026-12-11') {
    return [
      { studentId: 'S02', studentName: '李想', reasonType: 'SICK', note: '发热就医' },
      { studentId: 'S05', studentName: '孙嘉树', reasonType: 'LATE', note: '08:06 到班' },
    ]
  }
  if (date === '2026-12-08') {
    return [{ studentId: 'S06', studentName: '吴欣怡', reasonType: 'PERSONAL', note: '事假一天' }]
  }
  if (date === '2026-12-04') {
    return [{ studentId: 'S01', studentName: '王梓涵', reasonType: 'LATE', note: '早读迟到' }]
  }
  if (date === '2026-11-27') {
    return [{ studentId: 'S03', studentName: '陈一诺', reasonType: 'SICK', note: '病假一天' }]
  }
  if (date === '2026-11-20') {
    return [{ studentId: 'S05', studentName: '孙嘉树', reasonType: 'TRUANT', note: '未请假未到校，已联系家长' }]
  }
  return []
}

function countAbsent(absences: AttendanceAbsence[]): number {
  return absences.filter((a) => a.reasonType === 'SICK' || a.reasonType === 'PERSONAL' || a.reasonType === 'TRUANT').length
}

export function buildAttendanceDay(date: string): AttendanceDay {
  const absences = absencesFor(date)
  const absent = countAbsent(absences)
  const isToday = date === DEMO_TODAY
  return {
    classId: CLASS_ID,
    className: CLASS_NAME,
    date,
    expected: EXPECTED,
    actual: EXPECTED - absent,
    status: isToday ? 'UNSUBMITTED' : date > DEMO_TODAY ? 'UNSUBMITTED' : 'SUBMITTED',
    isProxy: false,
    absences,
  }
}

export function buildMonthDays(year: number, month: number, submittedDates: Set<string>): AttendanceMonthDay[] {
  const firstWeekday = weekdayOf(year, month, 1)
  const daysInMonth = new Date(year, month, 0).getDate()
  const cells: AttendanceMonthDay[] = []
  for (let i = 1; i < firstWeekday; i++) {
    cells.push({
      date: '',
      weekday: i,
      inMonth: false,
      isWeekend: false,
      isFuture: false,
      expected: 0,
      actual: 0,
      absent: 0,
      late: 0,
      abnormal: 0,
      status: 'EMPTY',
      done: false,
    })
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const date = dateStr(year, month, day)
    const weekday = weekdayOf(year, month, day)
    const isWeekend = weekday >= 6
    const isFuture = date > DEMO_TODAY
    const rec = buildAttendanceDay(date)
    const submitted = submittedDates.has(date) || rec.status === 'SUBMITTED'
    const absent = countAbsent(rec.absences)
    const late = rec.absences.filter((a) => a.reasonType === 'LATE' || a.reasonType === 'MID_LEAVE').length
    cells.push({
      date,
      weekday,
      inMonth: true,
      isWeekend,
      isFuture,
      expected: isWeekend ? 0 : EXPECTED,
      actual: isWeekend ? 0 : rec.actual,
      absent: isWeekend ? 0 : absent,
      late: isWeekend ? 0 : late,
      abnormal: isWeekend ? 0 : rec.absences.length,
      status: isWeekend ? 'REST' : isFuture ? 'FUTURE' : submitted ? (date === DEMO_TODAY && submittedDates.has(date) ? 'SUBMITTED' : rec.status) : rec.status,
      done: !isWeekend && !isFuture && submitted,
    })
  }
  while (cells.length % 7 !== 0) {
    cells.push({
      date: '',
      weekday: (cells.length % 7) + 1,
      inMonth: false,
      isWeekend: false,
      isFuture: false,
      expected: 0,
      actual: 0,
      absent: 0,
      late: 0,
      abnormal: 0,
      status: 'EMPTY',
      done: false,
    })
  }
  return cells
}

export const ATTENDANCE_TODAY = buildAttendanceDay(DEMO_TODAY)
