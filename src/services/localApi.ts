import { DEFAULT_LAYOUTS, ROLES, WIDGET_MAP, WIDGETS } from '../mocks/catalog'
import { AUDIT_LOGS, ATTENDANCE_TODAY, DOCS, ENROLL_CHANGES, EXAMS, LEAVES, NOTES, NOTICES, REPORTS, SCORE_ROWS, SHARE_CARDS, SWAPS, TODOS } from '../mocks/ops'
import { CLASSROOMS, DORMS, STAFF, STUDENTS } from '../mocks/school'
import { canSeeWidget, isLockedWidget, visibleWidgets } from '../permissions/rbac'
import type {
  AttendanceDay,
  AuditLog,
  EnrollmentChange,
  ExportJob,
  LayoutItem,
  RoleCode,
  SchoolSettings,
  ScoreRow,
  ShareCard,
  StickyNote,
  Student,
  ThemeName,
  TodoItem,
  WidgetSize,
} from '../types'

const LAYOUT_KEY = 'oa_desk_v452_layout_'
const THEME_KEY = 'oa_desk_v452_theme'
const ROLE_KEY = 'oa_desk_v452_role'

function clone<T>(value: T): T {
  return structuredClone(value)
}

function delay<T>(value: T): Promise<T> {
  return Promise.resolve(value)
}

const memory = {
  students: clone(STUDENTS),
  dorms: clone(DORMS),
  staff: clone(STAFF),
  rooms: clone(CLASSROOMS),
  notices: clone(NOTICES),
  docs: clone(DOCS),
  leaves: clone(LEAVES),
  attendance: clone(ATTENDANCE_TODAY),
  swaps: clone(SWAPS),
  exams: clone(EXAMS),
  scores: clone(SCORE_ROWS),
  changes: clone(ENROLL_CHANGES),
  audits: clone(AUDIT_LOGS),
  shares: clone(SHARE_CARDS),
  reports: clone(REPORTS),
  notes: clone(NOTES),
  todos: clone(TODOS),
  settings: { schoolName: '示范附属中学', boardingEnabled: true, city: '上海' } as SchoolSettings,
  layouts: {} as Partial<Record<RoleCode, LayoutItem[]>>,
  revealed: {} as Record<string, number>,
  exportJobs: {} as Record<string, ExportJob>,
}

function sanitizeLayout(role: RoleCode, raw: LayoutItem[] | null): LayoutItem[] {
  const source = Array.isArray(raw) ? raw : clone(DEFAULT_LAYOUTS[role])
  const seen = new Set<string>()
  const next: LayoutItem[] = []
  for (const item of source) {
    const def = WIDGET_MAP[item.id]
    if (!def || !canSeeWidget(role, item.id) || seen.has(item.id)) continue
    const size = def.sizes.includes(item.size) ? item.size : def.def
    next.push({ id: item.id, size })
    seen.add(item.id)
  }
  for (const w of WIDGETS) {
    if (isLockedWidget(role, w.id) && !seen.has(w.id)) {
      next.unshift({ id: w.id, size: w.def })
      seen.add(w.id)
    }
  }
  return next
}

function loadLayout(role: RoleCode): LayoutItem[] {
  if (memory.layouts[role]) return memory.layouts[role]!
  let parsed: LayoutItem[] | null = null
  try {
    const raw = localStorage.getItem(LAYOUT_KEY + role)
    if (raw) parsed = JSON.parse(raw) as LayoutItem[]
  } catch {
    parsed = null
  }
  const layout = sanitizeLayout(role, parsed)
  memory.layouts[role] = layout
  return layout
}

function persistLayout(role: RoleCode) {
  try {
    localStorage.setItem(LAYOUT_KEY + role, JSON.stringify(memory.layouts[role]))
  } catch {
    /* ignore quota */
  }
}

function pushAudit(entry: Omit<AuditLog, 'id' | 'time'>) {
  memory.audits.unshift({
    id: `A${Date.now()}`,
    time: '刚刚',
    ...entry,
  })
}

export const localApi = {
  getSession() {
    let role: RoleCode = 'TEACHER'
    try {
      const saved = localStorage.getItem(ROLE_KEY) as RoleCode | null
      if (saved && ROLES[saved]) role = saved
    } catch {
      role = 'TEACHER'
    }
    return delay({
      user: { id: 'U-LIN', name: ROLES[role].name },
      roles: Object.keys(ROLES) as RoleCode[],
      activeRole: role,
      activeTerm: { id: '2026-2027-1', name: '2026-2027 第一学期', week: 17, status: 'ACTIVE' as const },
      archivedTerm: { id: '2025-2026-2', name: '2025-2026 第二学期', week: 20, status: 'ARCHIVED' as const },
    })
  },

  saveRole(role: RoleCode) {
    try {
      localStorage.setItem(ROLE_KEY, role)
    } catch {
      /* ignore */
    }
    return delay(role)
  },

  getTheme(): ThemeName {
    try {
      const t = localStorage.getItem(THEME_KEY)
      if (t === 'morning' || t === 'afternoon' || t === 'night') return t
    } catch {
      /* ignore */
    }
    return 'morning'
  },

  saveTheme(theme: ThemeName) {
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      /* ignore */
    }
  },

  getLayout(role: RoleCode) {
    return delay({ roleCode: role, layout: clone(loadLayout(role)), schemaVersion: 2, lockedIds: WIDGETS.filter((w) => isLockedWidget(role, w.id)).map((w) => w.id) })
  },

  saveLayout(role: RoleCode, layout: LayoutItem[]) {
    const clean = sanitizeLayout(role, layout)
    memory.layouts[role] = clean
    persistLayout(role)
    return delay(clone(clean))
  },

  resetLayout(role: RoleCode) {
    memory.layouts[role] = clone(DEFAULT_LAYOUTS[role])
    persistLayout(role)
    return delay(clone(memory.layouts[role]!))
  },

  getCatalog(role: RoleCode) {
    const widgets = visibleWidgets(role)
    return delay({ widgets, visibleCount: widgets.length, totalCount: 24, lockedIds: widgets.filter((w) => isLockedWidget(role, w.id)).map((w) => w.id) })
  },

  listStudents() {
    return delay(clone(memory.students))
  },

  getStudent(id: string) {
    return delay(clone(memory.students.find((s) => s.id === id) ?? null))
  },

  searchStudents(q: string) {
    const key = q.trim()
    const list = memory.students.filter((s) => !key || s.name.includes(key) || s.className.includes(key) || s.studentNo.includes(key))
    return delay(clone(list.slice(0, 10)))
  },

  listDorms() {
    return delay(clone(memory.dorms))
  },

  listStaff() {
    return delay(clone(memory.staff))
  },

  listRooms() {
    return delay(clone(memory.rooms))
  },

  getSettings() {
    return delay(clone(memory.settings))
  },

  setBoardingEnabled(enabled: boolean, role: RoleCode) {
    memory.settings.boardingEnabled = enabled
    if (role === 'SYS_ADMIN') {
      pushAudit({ operator: ROLES[role].name, role, action: '学校设置', target: '寄宿开关', isProxy: false, adminAssist: true, detail: enabled ? '开启寄宿管理' : '关闭寄宿管理' })
    }
    return delay(clone(memory.settings))
  },

  listNotices() {
    return delay(clone(memory.notices))
  },

  ackNotice(id: string) {
    const n = memory.notices.find((x) => x.id === id)
    if (n) {
      n.acked = true
      n.unread = false
    }
    return delay(clone(memory.notices))
  },

  listDocs(role: RoleCode) {
    const list = memory.docs.filter((d) => d.role === 'ALL' || d.role === role || role === 'SYS_ADMIN')
    return delay(clone(list))
  },

  actDoc(id: string, action: 'APPROVE' | 'REJECT', role: RoleCode) {
    const doc = memory.docs.find((d) => d.id === id)
    if (doc) {
      doc.status = action === 'APPROVE' ? 'APPROVED' : 'REJECTED'
      doc.tab = 'PROCESSED'
    }
    const proxy = role === 'TEACHER' && doc?.studentName === '李想'
    pushAudit({
      operator: ROLES[role].name,
      role,
      action: action === 'APPROVE' ? '公文盖章同意' : '公文退回',
      target: doc?.code ?? id,
      isProxy: proxy,
      adminAssist: role === 'SYS_ADMIN',
      detail: proxy ? '代办留痕 is_proxy=true' : '本地模拟审批',
    })
    return delay(clone(memory.docs))
  },

  listLeaves() {
    return delay(clone(memory.leaves))
  },

  approveLeave(id: string, role: RoleCode) {
    const leave = memory.leaves.find((l) => l.id === id)
    if (leave) {
      leave.status = leave.days > 3 && role !== 'ACADEMIC_ADMIN' && role !== 'SYS_ADMIN' ? 'ACADEMIC_REVIEW' : 'APPROVED'
      leave.isProxy = role === 'TEACHER' && leave.studentName === '李想'
    }
    pushAudit({
      operator: ROLES[role].name,
      role,
      action: '请假审批',
      target: leave?.docNo ?? id,
      isProxy: !!leave?.isProxy,
      adminAssist: role === 'SYS_ADMIN',
      detail: leave?.isProxy ? '同权代办' : '审批通过',
    })
    return delay(clone(memory.leaves))
  },

  returnLeave(id: string) {
    const leave = memory.leaves.find((l) => l.id === id)
    if (leave) {
      leave.returned = true
      leave.status = 'RETURNED'
    }
    return delay(clone(memory.leaves))
  },

  getAttendance() {
    return delay(clone(memory.attendance))
  },

  submitAttendance(role: RoleCode, actual: number, absences: AttendanceDay['absences']) {
    const absentCount = absences.filter((a) => a.reasonType === 'SICK' || a.reasonType === 'PERSONAL' || a.reasonType === 'TRUANT').length
    if (memory.attendance.expected - actual !== absentCount) {
      return Promise.reject(new Error('晨检 N 对 N 校验失败：未到校缺勤条数须等于应到减实到'))
    }
    memory.attendance.actual = actual
    memory.attendance.absences = absences
    memory.attendance.status = 'SUBMITTED'
    memory.attendance.isProxy = role === 'TEACHER' && ROLES[role].name !== '林清欢'
    pushAudit({
      operator: ROLES[role].name,
      role,
      action: '提交晨检',
      target: memory.attendance.className,
      isProxy: memory.attendance.isProxy,
      adminAssist: role === 'SYS_ADMIN',
      detail: `应到 ${memory.attendance.expected} / 实到 ${actual}`,
    })
    return delay(clone(memory.attendance))
  },

  listSwaps() {
    return delay(clone(memory.swaps))
  },

  confirmSwap(id: string, status: '已生效' | '已退回') {
    const row = memory.swaps.find((s) => s.id === id)
    if (row) row.status = status
    return delay(clone(memory.swaps))
  },

  listExams() {
    return delay(clone(memory.exams))
  },

  listScores() {
    return delay(clone(memory.scores))
  },

  saveScore(studentId: string, subject: string, status: ScoreRow['scores'][string]['status'], value: number | null) {
    const row = memory.scores.find((s) => s.studentId === studentId)
    if (row) {
      row.scores[subject] = { status, value: status === 'NORMAL' ? value : null }
    }
    return delay(clone(memory.scores))
  },

  listChanges() {
    return delay(clone(memory.changes))
  },

  finalApproveChange(id: string, action: 'APPROVE' | 'REJECT', role: RoleCode) {
    const row = memory.changes.find((c) => c.id === id)
    if (row && row.approvalStatus === 'PENDING_FINAL') {
      row.approvalStatus = action === 'APPROVE' ? 'APPROVED' : 'REJECTED'
      row.finalApprover = ROLES[role].name
      row.approvedAt = '刚刚'
      if (action === 'APPROVE' && (row.changeType === 'SUSPEND' || row.changeType === 'TRANSFER_OUT')) {
        const stu = memory.students.find((s) => s.id === row.studentId)
        if (stu) {
          stu.status = row.changeType === 'SUSPEND' ? 'SUSPENDED' : 'TRANSFERRED_OUT'
          stu.mobileAccess = 'HISTORY_READONLY'
        }
      }
    }
    pushAudit({
      operator: ROLES[role].name,
      role,
      action: '学籍异动终审',
      target: row?.studentName ?? id,
      isProxy: false,
      adminAssist: role === 'SYS_ADMIN',
      detail: action === 'APPROVE' ? '终审通过并切割业务' : '终审退回',
    })
    return delay(clone(memory.changes))
  },

  initiateChange(payload: Omit<EnrollmentChange, 'id' | 'approvalStatus' | 'mobileHint'>) {
    const row: EnrollmentChange = {
      ...payload,
      id: `EN${Date.now()}`,
      approvalStatus: 'PENDING_FINAL',
      mobileHint: '待校领导终审，通过前不切割在读业务',
    }
    memory.changes.unshift(row)
    return delay(clone(memory.changes))
  },

  listAudits() {
    return delay(clone(memory.audits))
  },

  decryptField(studentId: string, field: 'phone' | 'idCard', role: RoleCode) {
    const stu = memory.students.find((s) => s.id === studentId)
    if (!stu) return Promise.reject(new Error('学生不存在'))
    if (stu.status !== 'ENROLLED') return Promise.reject(new Error('已休学或转出学生不可解密'))
    const plain = field === 'phone' ? stu.guardianPhone : stu.idCardPlain
    pushAudit({
      operator: ROLES[role].name,
      role,
      action: '解密查看',
      target: `${stu.name} ${field === 'phone' ? '家长手机号' : '身份证'}`,
      isProxy: role === 'TEACHER' && ROLES[role].name !== '林清欢',
      adminAssist: role === 'SYS_ADMIN',
      detail: '明文展示 10 秒',
    })
    return delay({ plain, expireSeconds: 10 })
  },

  listShares() {
    return delay(clone(memory.shares))
  },

  createShare(card: Omit<ShareCard, 'id' | 'status' | 'ackCount'>) {
    const row: ShareCard = { ...card, id: `SC${Date.now()}`, status: 'ACTIVE', ackCount: 0 }
    memory.shares.unshift(row)
    return delay(clone(row))
  },

  revokeShare(id: string) {
    const row = memory.shares.find((s) => s.id === id)
    if (row) row.status = 'REVOKED'
    return delay(clone(memory.shares))
  },

  verifyPrivateShare(token: string, studentName: string, last4: string) {
    const card = memory.shares.find((s) => s.token === token)
    if (!card || card.status !== 'ACTIVE') return Promise.reject(new Error('该内容已撤回或过期'))
    const stu = memory.students.find((s) => s.name === studentName)
    if (!stu || stu.guardianPhone.slice(-4) !== last4) return Promise.reject(new Error('姓名或监护人手机后 4 位不正确'))
    return delay({ title: card.title, studentName: stu.name, summary: '核验通过，报告仅含本人百分位区间，不含绝对名次。' })
  },

  listReports() {
    return delay(clone(memory.reports))
  },

  publishReport(studentId: string) {
    const row = memory.reports.find((r) => r.studentId === studentId)
    if (row) row.status = 'PUBLISHED'
    return delay(clone(memory.reports))
  },

  startExport(studentId: string) {
    const id = `JOB${Date.now()}`
    memory.exportJobs[id] = { id, status: 'QUEUED', progress: 0, retryCount: 0, fileName: `${studentId}-成长报告.pdf` }
    return delay(clone(memory.exportJobs[id]))
  },

  pollExport(id: string) {
    const job = memory.exportJobs[id]
    if (!job) return Promise.reject(new Error('任务不存在'))
    if (job.status === 'QUEUED') {
      job.status = 'RUNNING'
      job.progress = 35
    } else if (job.status === 'RUNNING' && job.progress < 100) {
      job.progress = Math.min(100, job.progress + 35)
      if (job.progress >= 100) job.status = 'SUCCESS'
    }
    return delay(clone(job))
  },

  getNotes() {
    return delay(clone(memory.notes))
  },

  saveNotes(notes: StickyNote[]) {
    memory.notes = clone(notes)
    return delay(clone(memory.notes))
  },

  getTodos() {
    return delay(clone(memory.todos))
  },

  saveTodos(todos: TodoItem[]) {
    memory.todos = clone(todos)
    return delay(clone(memory.todos))
  },

  updateStudentContact(studentId: string, guardianName: string, phone: string, role: RoleCode) {
    const stu = memory.students.find((s) => s.id === studentId)
    if (stu) {
      stu.guardianName = guardianName
      stu.guardianPhone = phone
      stu.guardianPhoneMasked = `${phone.slice(0, 3)}****${phone.slice(7)}`
    }
    pushAudit({
      operator: ROLES[role].name,
      role,
      action: '修改联系人',
      target: stu?.name ?? studentId,
      isProxy: role === 'TEACHER',
      adminAssist: role === 'SYS_ADMIN',
      detail: '应急联系人已更新',
    })
    return delay(clone(stu as Student))
  },

  setSizeAllowed(role: RoleCode, widgetId: string, size: WidgetSize) {
    const def = WIDGET_MAP[widgetId]
    return !!def && canSeeWidget(role, widgetId) && def.sizes.includes(size)
  },
}

export type LocalApi = typeof localApi
