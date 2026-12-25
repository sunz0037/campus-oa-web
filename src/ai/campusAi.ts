import { HISTORY_RESULTS } from '../mocks/historyScores'
import { SUBJECT_LEAD_ROSTERS } from '../mocks/subjectLead'
import { NOTICES } from '../mocks/ops'
import { STUDENTS } from '../mocks/school'
import { CLASS_TIMETABLES, TEACHER_WEEK } from '../mocks/timetable'
import { canViewStudent, canViewStudentContacts, teachingClassNames } from '../permissions/rbac'
import type { RoleCode, ScoreRow } from '../types'
import { analyzeSubject } from '../utils/scores'

export type AiScene = 1 | 2 | 3 | 4 | 5 | 6 | 7

export interface AiContextInput {
  className?: string
  studentId?: string
  noticeId?: string
}

export interface AiAnswer {
  scene: AiScene | 0
  title: string
  scope: string
  metrics: { label: string; value: string }[]
  rows: string[][]
  columns: string[]
  points: string[]
  refused?: boolean
  draft?: string
  noticeId?: string
}

export const SCENE_PROMPTS: { scene: AiScene; label: string; prompt: string }[] = [
  { scene: 1, label: '班级考试诊断', prompt: '诊断高二(3)班本次语文成绩' },
  { scene: 2, label: '退步与偏科预警', prompt: '查看高二(3)班退步与偏科学生' },
  { scene: 3, label: '家长沟通提纲', prompt: '生成李想的家长会沟通提纲' },
  { scene: 4, label: '年级横向对比', prompt: '对比高二年级各班语文表现' },
  { scene: 5, label: '本周晨检异常', prompt: '汇总本周晨检异常' },
  { scene: 6, label: '课表与空堂', prompt: '查询我周五的空堂' },
  { scene: 7, label: '公告未读追踪', prompt: '追踪期末监考通知的未读人员并起草提醒' },
]

export function roleScopeBadge(role: RoleCode): string {
  if (role === 'TEACHER') return '当前权限：高二(3)班 · 班主任'
  if (role === 'SUBJECT_LEAD') return '当前权限：科目负责人 · 数学'
  if (role === 'GRADE_DIRECTOR') return '当前权限：年级主任 · 高二年级'
  if (role === 'ACADEMIC_ADMIN') return '当前权限：教务行政 · 全校'
  if (role === 'SCHOOL_LEADER') return '当前权限：校领导 · 全校'
  return '当前权限：系统管理员 · 全校'
}

export function scenesForRole(role: RoleCode): AiScene[] {
  const scenes: AiScene[] = [1, 2, 3, 6, 7]
  if (role !== 'TEACHER') scenes.splice(3, 0, 4)
  if (role !== 'SUBJECT_LEAD') scenes.push(5)
  return scenes.sort((a, b) => a - b)
}

function subjectFor(role: RoleCode): string {
  if (role === 'SUBJECT_LEAD') return '数学'
  if (role === 'TEACHER') return '语文'
  return '语文'
}

function classesFor(role: RoleCode): string[] {
  if (role === 'TEACHER' || role === 'SUBJECT_LEAD') return teachingClassNames(role)
  if (role === 'GRADE_DIRECTOR') return ['高二(3)班', '高二(5)班']
  return ['高二(3)班', '高二(5)班']
}

function resultOf(examId: string, className: string, subject: string) {
  return HISTORY_RESULTS.find((item) => item.exam.id === examId && item.exam.className === className && item.exam.subject === subject)
}

function refuse(text: string): AiAnswer {
  return { scene: 0, title: '超出当前权限范围', scope: '未返回任何范围外数据', metrics: [], rows: [], columns: [], points: [text], refused: true }
}

function mentionedClass(text: string): string | undefined {
  return text.match(/高[一二三]\(\d+\)班/)?.[0]
}

export function promptFor(role: RoleCode, scene: AiScene): string {
  const className = classesFor(role)[0] ?? '高二(3)班'
  const subject = subjectFor(role)
  if (scene === 1) return `诊断${className}本次${subject}成绩`
  if (scene === 2) return `查看${className}退步与偏科学生`
  if (scene === 3) return role === 'SUBJECT_LEAD' ? `生成${className}一名学生的家长会沟通提纲` : '生成李想的家长会沟通提纲'
  if (scene === 4) return `对比高二年级各班${subject}表现`
  if (scene === 5) return '汇总本周晨检异常'
  if (scene === 6) return '查询我周五的空堂'
  return '追踪期末监考通知的未读人员并起草提醒'
}

export function routeIntent(text: string): AiScene | 0 {
  if (/未读|公告|通知|提醒/.test(text)) return 7
  if (/课表|空堂/.test(text)) return 6
  if (/晨检|缺勤|考勤/.test(text)) return 5
  if (/横向|年级对比|各班/.test(text)) return 4
  if (/家长|沟通|学情|提纲/.test(text)) return 3
  if (/退步|偏科/.test(text)) return 2
  if (/诊断|均分|及格|成绩|考试/.test(text)) return 1
  return 0
}

function examRows(role: RoleCode, className: string, subject: string, exam: 'mid' | 'dec' = 'mid'): ScoreRow[] {
  if (role === 'SUBJECT_LEAD') {
    const examId = exam === 'mid' ? 'SL-QZ' : 'SL-YK2'
    return SUBJECT_LEAD_ROSTERS.find((item) => item.examId === examId && item.className === className)?.rows ?? []
  }
  const examId = exam === 'mid' ? 'HX-2627-1-QZ' : 'HX-2627-1-YK2'
  const hit = resultOf(examId, className, subject)
  if (!hit) return []
  return hit.students.map((stu) => ({
    studentId: stu.studentId,
    studentName: stu.studentName,
    className: stu.className,
    scores: { [subject]: { status: stu.status, value: stu.value } },
  }))
}

export function answerQuestion(role: RoleCode, text: string, context: AiContextInput = {}, forced?: AiScene): AiAnswer {
  const routed = forced ?? routeIntent(text)
  if (!routed) {
    return { scene: 0, title: '请选择一个场景', scope: roleScopeBadge(role), metrics: [], rows: [], columns: [], points: ['可以询问班级成绩诊断、退步预警、家长沟通提纲、年级对比、晨检异常、课表空堂或公告未读。'] }
  }
  const scene = routed
  const allowed = scenesForRole(role)
  if (!allowed.includes(scene)) {
    return refuse(`当前角色不能使用该场景。可查询范围是：${roleScopeBadge(role)}。`)
  }
  const askedClass = context.className || mentionedClass(text)
  const scopeClasses = classesFor(role)
  if (askedClass && !scopeClasses.includes(askedClass)) {
    return refuse(`「${askedClass}」不在你的数据范围内，系统没有返回该班成绩或学生信息。`)
  }
  if (/联系人|家长电话|监护人手机/.test(text) && (role === 'SUBJECT_LEAD' || (role === 'TEACHER' && askedClass && askedClass !== '高二(3)班'))) {
    return refuse('当前身份不能查看该范围的学生联系人，系统没有返回联系人姓名或电话。')
  }

  const subject = subjectFor(role)
  const className = askedClass && scopeClasses.includes(askedClass) ? askedClass : scopeClasses[0]

  if (scene === 1) {
    const rows = examRows(role, className, subject)
    const stat = analyzeSubject(rows, subject)
    const gradeRows = classesFor(role).flatMap((name) => examRows(role, name, subject))
    const grade = analyzeSubject(gradeRows, subject)
    const gap = Math.round((stat.average - grade.average) * 10) / 10
    return {
      scene, title: `${className} · 期中${subject}诊断`, scope: roleScopeBadge(role),
      columns: ['指标', '本班', '年级'],
      rows: [
        ['均分', String(stat.average), String(grade.average)],
        ['及格率', `${stat.passRate}%`, `${grade.passRate}%`],
        ['优秀率', `${stat.excellentRate}%`, `${grade.excellentRate}%`],
        ['参考人数', String(stat.attended), String(grade.attended)],
      ],
      metrics: [
        { label: '均分', value: String(stat.average) },
        { label: '及格率', value: `${stat.passRate}%` },
        { label: '与年级差', value: `${gap > 0 ? '+' : ''}${gap}` },
      ],
      points: [
        `${className}${subject}均分 ${stat.average}，与年级均分相差 ${gap} 分。`,
        `及格率 ${stat.passRate}%，优秀率 ${stat.excellentRate}%，数字均由本地成绩表计算。`,
        gap < 0 ? '建议先核对低于及格线的题目，再安排针对性讲评。' : '本班整体高于年级均分，可把讲评重点放在优秀率仍有空间的题目。',
      ],
    }
  }

  if (scene === 2) {
    const prevRows = examRows(role, className, subject, 'mid')
    const nextRows = examRows(role, className, subject, 'dec')
    const drops = nextRows.flatMap((stu) => {
      const before = prevRows.find((item) => item.studentId === stu.studentId)?.scores[subject]
      const after = stu.scores[subject]
      if (!before || before.value === null || !after || after.value === null) return []
      const delta = after.value - before.value
      return delta <= -8 ? [{ name: stu.studentName, before: before.value, after: after.value, delta }] : []
    })
    const weak = nextRows.filter((stu) => stu.scores[subject]?.value !== null && (stu.scores[subject]?.value ?? 0) < 90).slice(0, 3)
    return {
      scene, title: `${className} · 退步与偏科预警`, scope: `${roleScopeBadge(role)} · 示例阈值：下降超过 8 分`,
      columns: ['学生', '期中', '12 月月考', '变化'],
      rows: drops.map((item) => [item.name, String(item.before), String(item.after), String(item.delta)]),
      metrics: [{ label: '退步人数', value: String(drops.length) }, { label: '示例阈值', value: '8 分' }],
      points: [
        drops.length ? `${drops[0].name} 从 ${drops[0].before} 分变为 ${drops[0].after} 分，变化 ${drops[0].delta} 分。` : '按示例阈值，本班没有连续下降超过 8 分的学生。',
        weak.length ? `低于及格线的学生包括 ${weak.map((item) => item.studentName).join('、')}。` : '本次没有低于及格线的有效成绩。',
        '分数变化由两次考试成绩相减得到，卡片只列出当前权限范围内的学生。',
      ],
    }
  }

  if (scene === 3) {
    const student = STUDENTS.find((item) => item.id === context.studentId)
      ?? STUDENTS.find((item) => text.includes(item.name))
      ?? STUDENTS.find((item) => item.className === className)
    if (!student || !canViewStudent(role, student)) return refuse('该学生不在当前角色的可见范围内，系统没有返回其学情。')
    const contacts = canViewStudentContacts(role, student)
    const latestCell = examRows(role, student.className, subject, 'dec').find((item) => item.studentId === student.id)?.scores[subject]
    const latest = latestCell ? { value: latestCell.value } : undefined
    return {
      scene, title: `${student.name} · 家长会沟通提纲`, scope: `${roleScopeBadge(role)} · 仅该学生本人`,
      columns: ['项目', '内容'],
      rows: [
        ['班级', student.className],
        ['近 30 天出勤', `${student.attendanceRate}%`],
        ['最近一次成绩', latest?.value === null || latest?.value === undefined ? '暂无有效成绩' : `${subject} ${latest.value}`],
        ['联系人', contacts ? '可在档案中按权限查看' : '当前身份不展示学生联系人'],
      ],
      metrics: [{ label: '出勤率', value: `${student.attendanceRate}%` }],
      points: [
        `${student.name} 近况以出勤和本人成绩为主，沟通时只讨论该学生。`,
        '可以先肯定稳定表现，再一起商量下一阶段的复习节奏。',
        contacts ? '如需联系家长，请使用档案中已授权的联系人信息。' : '本次提纲不包含监护人姓名和电话。',
      ],
    }
  }

  if (scene === 4) {
    const names = role === 'SUBJECT_LEAD' ? classesFor(role) : ['高二(3)班', '高二(5)班']
    const rows = names.map((name) => {
      const stat = analyzeSubject(examRows(role, name, subject), subject)
      return [name, String(stat.average), `${stat.passRate}%`, String(stat.highest), String(stat.lowest)]
    })
    const averages = rows.map((row) => Number(row[1]))
    const low = rows[averages.indexOf(Math.min(...averages))]
    return {
      scene, title: `高二 · ${subject}年级横向对比`, scope: roleScopeBadge(role),
      columns: ['班级', '均分', '及格率', '最高分', '最低分'],
      rows,
      metrics: [{ label: '对比班级', value: String(rows.length) }],
      points: [
        `${low[0]} 均分 ${low[1]}，是本次对比中相对偏低的班级。`,
        '分数段按及格线 90、优秀线 120 统计，缺考缓考不计入。',
        '对比只使用当前角色可见范围内的班级汇总，不展开其他班学生名单。',
      ],
    }
  }

  if (scene === 5) {
    return {
      scene, title: '本周晨检异常简报', scope: roleScopeBadge(role),
      columns: ['日期', '学生', '情况', '是否计入缺勤'],
      rows: [
        ['12-16', '陈一诺', '事假', '计入缺勤'],
        ['12-18', '李想', '病假', '计入缺勤'],
        ['12-18', '王梓涵', '迟到', '不扣实到'],
      ],
      metrics: [{ label: '本周缺勤', value: '2' }, { label: '连续缺勤阈值', value: '3 天' }],
      points: [
        '本周计入缺勤的是陈一诺事假和李想病假，迟到不扣实到。',
        '按示例阈值 3 天，当前没有连续缺勤超过 3 天的学生。',
        '跟进时先确认李想病假返校安排，再核对陈一诺销假记录。',
      ],
    }
  }

  if (scene === 6) {
    const empty = [1, 2, 3, 4, 5, 6, 7, 8].filter((period) => !TEACHER_WEEK.some((slot) => slot.weekday === 5 && slot.period === period && slot.kind === 'teach'))
    const friday = CLASS_TIMETABLES.C23?.filter((slot) => slot.weekday === 5).slice(0, 4) ?? []
    return {
      scene, title: '周五课表与空堂', scope: roleScopeBadge(role),
      columns: ['节次', '高二(3)班', '本人'],
      rows: friday.map((slot) => [`第 ${slot.period} 节`, `${slot.subject} · ${slot.room}`, TEACHER_WEEK.some((item) => item.weekday === 5 && item.period === slot.period && item.kind === 'teach') ? '有课' : '空堂']),
      metrics: [{ label: '本人空堂', value: empty.length ? empty.map((n) => `第 ${n} 节`).join('、') : '无' }],
      points: [
        `周五本人空堂：${empty.length ? empty.map((n) => `第 ${n} 节`).join('、') : '无'}。`,
        '课表查询不涉及学生敏感信息，可按班级或本人安排查看。',
        '节次时间沿用当前课表设置中的起止时间。',
      ],
    }
  }

  const notice = NOTICES.find((item) => item.id === (context.noticeId || 'N1')) ?? NOTICES[0]
  return {
    scene: 7, title: `${notice.title} · 未读追踪`, scope: roleScopeBadge(role),
    columns: ['接收人', '状态'],
    rows: [['陈志远', '未读'], ['刘芳', '未读'], ['周建国', '已读']],
    metrics: [{ label: '未读', value: '2' }],
    points: ['未读人员来自本地模拟签收状态。', '提醒只生成草稿，不会自动发送。', '确认发送后仅更新当前页面的内存状态。'],
    draft: `请尽快签收「${notice.title}」。如已阅读，请在校务通知中完成签收。`,
    noticeId: notice.id,
  }
}
