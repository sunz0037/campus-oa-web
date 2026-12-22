import { PERIODS_META, TEACHER_WEEK } from './timetable'
import type { PeerLesson, TimetableSlot } from '../types'

function lesson(
  id: string,
  subject: string,
  className: string,
  weekday: number,
  period: number,
  room: string,
  teacher: string,
): PeerLesson {
  const meta = PERIODS_META[period - 1]
  return { id, subject, className, weekday, period, time: meta.start, endTime: meta.end, room, teacher }
}

/** 同学科听课查阅用的授课安排，仅含语文、数学正课，不含其他学科。 */
export const PEER_LESSONS: PeerLesson[] = [
  lesson('PL-YW-01', '语文', '高二(3)班', 1, 1, '博学楼 302', '林清欢'),
  lesson('PL-YW-02', '语文', '高二(5)班', 1, 4, '博学楼 305', '林清欢'),
  lesson('PL-YW-03', '语文', '高二(4)班', 1, 2, '博学楼 303', '徐老师'),
  lesson('PL-YW-04', '语文', '高二(1)班', 1, 3, '博学楼 301', '马老师'),
  lesson('PL-YW-05', '语文', '高二(1)班', 1, 6, '博学楼 301', '马老师'),
  lesson('PL-YW-06', '语文', '高二(5)班', 2, 1, '博学楼 305', '林清欢'),
  lesson('PL-YW-07', '语文', '高二(3)班', 2, 2, '博学楼 302', '林清欢'),
  lesson('PL-YW-08', '语文', '高二(4)班', 2, 3, '博学楼 303', '徐老师'),
  lesson('PL-YW-09', '语文', '高二(1)班', 2, 4, '博学楼 301', '马老师'),
  lesson('PL-YW-10', '语文', '高二(3)班', 2, 5, '博学楼 302', '林清欢'),
  lesson('PL-YW-11', '语文', '高二(3)班', 3, 1, '博学楼 302', '林清欢'),
  lesson('PL-YW-12', '语文', '高二(5)班', 3, 2, '博学楼 305', '林清欢'),
  lesson('PL-YW-13', '语文', '高二(4)班', 3, 1, '博学楼 303', '徐老师'),
  lesson('PL-YW-14', '语文', '高二(1)班', 3, 3, '博学楼 301', '马老师'),
  lesson('PL-YW-15', '语文', '高二(5)班', 3, 5, '博学楼 305', '林清欢'),
  lesson('PL-YW-16', '语文', '高二(4)班', 3, 6, '博学楼 303', '徐老师'),
  lesson('PL-YW-17', '语文', '高二(5)班', 4, 1, '博学楼 305', '林清欢'),
  lesson('PL-YW-18', '语文', '高二(3)班', 4, 2, '博学楼 302', '林清欢'),
  lesson('PL-YW-19', '语文', '高二(1)班', 4, 3, '博学楼 301', '马老师'),
  lesson('PL-YW-20', '语文', '高二(4)班', 4, 4, '博学楼 303', '徐老师'),
  lesson('PL-YW-21', '语文', '高二(3)班', 4, 4, '博学楼 302', '林清欢'),
  lesson('PL-YW-22', '语文', '高二(5)班', 4, 6, '博学楼 305', '林清欢'),
  lesson('PL-YW-23', '语文', '高二(3)班', 5, 1, '博学楼 302', '林清欢'),
  lesson('PL-YW-24', '语文', '高二(5)班', 5, 2, '博学楼 305', '林清欢'),
  lesson('PL-YW-25', '语文', '高二(4)班', 5, 3, '博学楼 303', '徐老师'),
  lesson('PL-YW-26', '语文', '高二(1)班', 5, 3, '博学楼 301', '马老师'),
  lesson('PL-YW-27', '语文', '高二(3)班', 5, 4, '博学楼 302', '林清欢'),
  lesson('PL-YW-28', '语文', '高二(5)班', 5, 5, '博学楼 305', '林清欢'),
  lesson('PL-YW-29', '语文', '高二(1)班', 5, 6, '博学楼 301', '马老师'),

  lesson('PL-SX-01', '数学', '高二(5)班', 1, 1, '博学楼 305', '刘芳'),
  lesson('PL-SX-02', '数学', '高二(3)班', 1, 2, '博学楼 302', '陈志远'),
  lesson('PL-SX-03', '数学', '高二(1)班', 1, 4, '博学楼 301', '沈明远'),
  lesson('PL-SX-04', '数学', '高二(4)班', 1, 3, '博学楼 303', '刘芳'),
  lesson('PL-SX-05', '数学', '高二(3)班', 2, 1, '博学楼 302', '陈志远'),
  lesson('PL-SX-06', '数学', '高二(5)班', 2, 2, '博学楼 305', '刘芳'),
  lesson('PL-SX-07', '数学', '高二(1)班', 2, 5, '博学楼 301', '沈明远'),
  lesson('PL-SX-08', '数学', '高二(4)班', 2, 1, '博学楼 303', '刘芳'),
  lesson('PL-SX-09', '数学', '高二(3)班', 3, 2, '博学楼 302', '陈志远'),
  lesson('PL-SX-10', '数学', '高二(5)班', 3, 3, '博学楼 305', '刘芳'),
  lesson('PL-SX-11', '数学', '高二(1)班', 3, 4, '博学楼 301', '沈明远'),
  lesson('PL-SX-12', '数学', '高二(4)班', 3, 2, '博学楼 303', '刘芳'),
  lesson('PL-SX-13', '数学', '高二(3)班', 4, 3, '博学楼 302', '陈志远'),
  lesson('PL-SX-14', '数学', '高二(5)班', 4, 2, '博学楼 305', '刘芳'),
  lesson('PL-SX-15', '数学', '高二(1)班', 4, 6, '博学楼 301', '沈明远'),
  lesson('PL-SX-16', '数学', '高二(3)班', 5, 2, '博学楼 302', '陈志远'),
  lesson('PL-SX-17', '数学', '高二(5)班', 5, 1, '博学楼 305', '刘芳'),
  lesson('PL-SX-18', '数学', '高二(4)班', 5, 2, '博学楼 303', '刘芳'),
  lesson('PL-SX-19', '数学', '高二(1)班', 5, 5, '博学楼 301', '沈明远'),
]

/** 沈明远本人数学授课，用于判断科目负责人空闲时段。 */
export const SUBJECT_LEAD_WEEK: TimetableSlot[] = PEER_LESSONS
  .filter((item) => item.teacher === '沈明远')
  .map((item) => ({
    weekday: item.weekday,
    period: item.period,
    time: item.time,
    endTime: item.endTime,
    subject: item.subject,
    className: item.className,
    room: item.room,
    teacher: item.teacher,
    kind: 'teach',
  }))

export function observerBusySlots(roleName: '林清欢' | '沈明远'): TimetableSlot[] {
  return roleName === '林清欢' ? TEACHER_WEEK : SUBJECT_LEAD_WEEK
}
