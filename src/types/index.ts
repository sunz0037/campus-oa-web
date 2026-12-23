export type RoleCode =
  | 'TEACHER'
  | 'SUBJECT_LEAD'
  | 'GRADE_DIRECTOR'
  | 'ACADEMIC_ADMIN'
  | 'SCHOOL_LEADER'
  | 'SYS_ADMIN'

export type ThemeName = 'morning' | 'afternoon' | 'night'
export type WidgetSize = '1x1' | '1x2' | '2x2' | '1x3' | '2x3'
export type WidgetCat = 'base' | 'teach' | 'klass' | 'personal' | 'ops'
export type ModuleId =
  | 'workspace'
  | 'attendance'
  | 'timetable'
  | 'exams'
  | 'subjects'
  | 'lifecycle'
  | 'directory'
  | 'system'
  | 'documents'
  | 'notices'
  | 'share'

export type BoardingMode = '寄宿' | '走读'
export type EnrollmentStatus = 'ENROLLED' | 'SUSPENDED' | 'TRANSFERRED_OUT' | 'GRADUATED'
export type LeaveType = 'SICK' | 'PERSONAL'
export type LeaveStatus =
  | 'SUBMITTED'
  | 'HOMEROOM_REVIEW'
  | 'ACADEMIC_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'RETURNED'
export type ChangeType = 'TRANSFER_IN' | 'TRANSFER_OUT' | 'SUSPEND' | 'RESUME'
export type ApprovalStatus = 'PENDING_FINAL' | 'APPROVED' | 'REJECTED'
export type ScoreStatus = 'NORMAL' | 'ABSENT' | 'DEFERRED'
export type TermStatus = 'ACTIVE' | 'ARCHIVED'
export type ExportStatus = 'QUEUED' | 'RUNNING' | 'SUCCESS' | 'FAILED'
export type ShareVisibility = 'PUBLIC' | 'PRIVATE'
export type ShareStatus = 'ACTIVE' | 'REVOKED' | 'EXPIRED'

export interface LayoutItem {
  id: string
  size: WidgetSize
}

export interface RoleProfile {
  code: RoleCode
  name: string
  avatar: string
  title: string
  desc: string
  modules: ModuleId[]
  widgetCount: number
  navCount: number
}

export interface WidgetDef {
  id: string
  cat: WidgetCat
  icon: string
  name: string
  desc: string
  sizes: WidgetSize[]
  def: WidgetSize
  roles: RoleCode[]
  lock?: RoleCode[]
  route?: string
}

export interface TermInfo {
  id: string
  name: string
  week: number
  status: TermStatus
}

export interface Student {
  id: string
  studentNo: string
  name: string
  gender: '男' | '女'
  grade: string
  className: string
  classId: string
  mode: BoardingMode
  dormId: string | null
  status: EnrollmentStatus
  birthday: string
  idCardMasked: string
  idCardPlain: string
  guardianName: string
  guardianRelation: string
  guardianPhone: string
  guardianPhoneMasked: string
  mobileAccess: 'ACTIVE' | 'HISTORY_READONLY'
  attendanceRate: number
  leaveCount30d: number
}

export interface Dorm {
  id: string
  building: string
  room: string
  floor: string
  type: string
  cap: number
}

export interface StaffMember {
  id: string
  name: string
  title: string
  dept: string
  phoneMasked: string
  phone: string
  roles: RoleCode[]
}

export interface Classroom {
  id: string
  name: string
  building: string
  dailyCapacity: number
  examCapacity: number
  status: 'AVAILABLE' | 'MAINTENANCE'
  note: string
}

export interface NoticeItem {
  id: string
  tag: string
  title: string
  content: string
  time: string
  unread: boolean
  acked: boolean
}

export interface DocItem {
  id: string
  role: RoleCode | 'ALL'
  tag: string
  code: string
  time: string
  title: string
  studentId?: string
  studentName?: string
  who: string
  desc: string
  attach: string
  flow: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  tab: 'PENDING' | 'PROCESSED' | 'INITIATED'
}

export interface LeaveRecord {
  id: string
  docNo: string
  studentId: string
  studentName: string
  className: string
  type: LeaveType
  startDate: string
  endDate: string
  days: number
  reason: string
  status: LeaveStatus
  isProxy: boolean
  returned: boolean
}

export interface AttendanceAbsence {
  studentId: string
  studentName: string
  reasonType: 'SICK' | 'PERSONAL' | 'LATE' | 'MID_LEAVE' | 'TRUANT'
  note: string
}

export interface AttendanceDay {
  classId: string
  className: string
  date: string
  expected: number
  actual: number
  status: 'UNSUBMITTED' | 'SUBMITTED' | 'AMENDED'
  isProxy: boolean
  absences: AttendanceAbsence[]
}

export interface AttendanceMonthDay {
  date: string
  weekday: number
  inMonth: boolean
  isWeekend: boolean
  isFuture: boolean
  expected: number
  actual: number
  absent: number
  late: number
  abnormal: number
  status: AttendanceDay['status'] | 'REST' | 'FUTURE' | 'EMPTY'
  done: boolean
}

export interface TimetableSlot {
  weekday: number
  period: number
  time: string
  endTime?: string
  subject: string
  className: string
  room: string
  teacher: string
  swap?: string
  kind?: 'teach' | 'duty'
}

export interface PeriodMeta {
  period: number
  start: string
  end: string
  name?: string
}

export type ScheduleScope = 'LONG' | 'TERM' | 'YEAR'

export interface ScheduleSettings {
  periods: PeriodMeta[]
  scope: ScheduleScope
}

export interface RelatedClass {
  id: string
  name: string
  relation: 'homeroom' | 'teaching'
}

export interface PeerLesson {
  id: string
  subject: string
  className: string
  weekday: number
  period: number
  time: string
  endTime: string
  room: string
  teacher: string
}

export interface SwapRecord {
  id: string
  type: 'SWAP' | 'SUBSTITUTE'
  summary: string
  status: '待确认' | '待审批' | '已生效' | '已退回'
  applicant: string
  date: string
  weekday: number
  period: number
  className: string
  subject: string
  room: string
  originalText: string
  newText: string
  substituteTeacher?: string
  targetWeekday?: number
  targetPeriod?: number
}

export interface ScoreImportIssue {
  line: number
  studentNo: string
  studentName: string
  level: 'error' | 'warn'
  message: string
}

export interface ScoreImportPreview {
  examName: string
  className: string
  recognized: number
  matched: number
  issues: ScoreImportIssue[]
  rows: ScoreRow[]
}

export interface HistoryExam {
  id: string
  year: string
  term: '上学期' | '下学期'
  examType: '月考' | '期中' | '期末' | '质量检测'
  name: string
  date: string
  classId: string
  className: string
  subject: string
  fullScore: number
  passScore: number
  excellentScore: number
}

export interface HistoryScoreStudent {
  studentId: string
  studentNo: string
  studentName: string
  className: string
  status: ScoreStatus
  value: number | null
}

export interface HistoryExamResult {
  exam: HistoryExam
  expected: number
  attended: number
  average: number
  highest: number
  lowest: number
  passRate: number
  excellentRate: number
  students: HistoryScoreStudent[]
}

export interface ExamSession {
  id: string
  name: string
  date: string
  subjects: string[]
  status: '排考中' | '已排座' | '录入中' | '已发布'
  entryRate: number
}

export interface ScoreRow {
  studentId: string
  studentName: string
  className: string
  scores: Record<string, { status: ScoreStatus; value: number | null }>
}

export interface EnrollmentChange {
  id: string
  studentId: string
  studentName: string
  className: string
  changeType: ChangeType
  effectiveDate: string
  reason: string
  approvalStatus: ApprovalStatus
  finalApprover?: string
  approvedAt?: string
  mobileHint: string
}

export interface AuditLog {
  id: string
  time: string
  operator: string
  role: RoleCode
  action: string
  target: string
  isProxy: boolean
  adminAssist: boolean
  detail: string
}

export interface ShareCard {
  id: string
  title: string
  cardType: string
  visibility: ShareVisibility
  status: ShareStatus
  expiresAt: string
  ackCount: number
  totalTargets: number
  studentName?: string
  token: string
}

export interface GrowthReport {
  studentId: string
  studentName: string
  className: string
  scope: 'TERM' | 'YEAR'
  status: 'DRAFT' | 'PUBLISHED'
  comment: string
  attendance: string
  scoreTrend: string
  percentileBand: string
}

export interface ExportJob {
  id: string
  status: ExportStatus
  progress: number
  retryCount: number
  fileName: string
}

export interface StickyNote {
  id: string
  text: string
  done: boolean
  tone: 'amber' | 'emerald' | 'sky' | 'peach'
}

export interface TodoItem {
  id: string
  text: string
  done: boolean
}

export interface SchoolSettings {
  schoolName: string
  boardingEnabled: boolean
  city: string
}

export interface SubjectLeadExam {
  id: string
  name: string
  date: string
  grade: string
  status: string
}

export interface SubjectLeadClassRoster {
  examId: string
  className: string
  grade: string
  teacher: string
  rows: ScoreRow[]
}

export interface SubjectLeadChapter {
  index: number
  title: string
}

export interface SubjectLeadProgress {
  className: string
  grade: string
  teacher: string
  completedCount: number
  currentIndex: number
  pace: '超前' | '同步' | '落后'
  note: string
}
