import type { ModuleId, RoleCode, Student, WidgetDef } from '../types'
import { WIDGETS } from '../mocks/catalog'
import { RELATED_CLASSES } from '../mocks/timetable'

/** 演示账号周建国为高二年级主任，名录只开放该年级学生。 */
export const GRADE_DIRECTOR_GRADE = '高二'

const TEACHER_CLASS_IDS = new Set(RELATED_CLASSES.map((c) => c.id))

export const ALL_ROLES: RoleCode[] = [
  'TEACHER',
  'SUBJECT_LEAD',
  'GRADE_DIRECTOR',
  'ACADEMIC_ADMIN',
  'SCHOOL_LEADER',
  'SYS_ADMIN',
]

export const PRIMARY_NAV: { id: ModuleId; label: string; path: string }[] = [
  { id: 'workspace', label: '我的书桌', path: '/workspace' },
  { id: 'attendance', label: '每日晨检', path: '/attendance' },
  { id: 'timetable', label: '课表与教学', path: '/timetable' },
  { id: 'exams', label: '考务与成绩', path: '/exams' },
  { id: 'subjects', label: '学科与教研', path: '/subjects' },
  { id: 'lifecycle', label: '学年与分班', path: '/lifecycle' },
  { id: 'directory', label: '校园名录', path: '/directory' },
  { id: 'system', label: '系统与配置', path: '/system' },
]

export const INLINE_NAV: { id: ModuleId; label: string; path: string }[] = [
  { id: 'documents', label: '公文流转', path: '/documents' },
  { id: 'notices', label: '校务通知', path: '/notices' },
  { id: 'share', label: '家校分享', path: '/share' },
]

const ROLE_MODULES: Record<RoleCode, ModuleId[]> = {
  TEACHER: ['workspace', 'attendance', 'timetable', 'exams', 'subjects', 'directory', 'system', 'documents', 'notices', 'share'],
  SUBJECT_LEAD: ['workspace', 'timetable', 'exams', 'subjects', 'directory', 'system', 'documents', 'notices', 'share'],
  GRADE_DIRECTOR: ['workspace', 'attendance', 'timetable', 'exams', 'subjects', 'lifecycle', 'directory', 'system', 'documents', 'notices', 'share'],
  ACADEMIC_ADMIN: ['workspace', 'attendance', 'timetable', 'exams', 'subjects', 'lifecycle', 'directory', 'system', 'documents', 'notices', 'share'],
  SCHOOL_LEADER: ['workspace', 'attendance', 'timetable', 'exams', 'subjects', 'lifecycle', 'directory', 'system', 'documents', 'notices', 'share'],
  SYS_ADMIN: ['workspace', 'attendance', 'timetable', 'exams', 'subjects', 'lifecycle', 'directory', 'system', 'documents', 'notices', 'share'],
}

export function modulesFor(role: RoleCode): ModuleId[] {
  return ROLE_MODULES[role]
}

export function canAccess(role: RoleCode, moduleId: ModuleId): boolean {
  return ROLE_MODULES[role].includes(moduleId)
}

export function visibleWidgets(role: RoleCode): WidgetDef[] {
  return WIDGETS.filter((w) => w.roles.includes(role))
}

export function canSeeWidget(role: RoleCode, widgetId: string): boolean {
  const w = WIDGETS.find((x) => x.id === widgetId)
  return !!w && w.roles.includes(role)
}

export function isLockedWidget(role: RoleCode, widgetId: string): boolean {
  const w = WIDGETS.find((x) => x.id === widgetId)
  return !!w?.lock?.includes(role)
}

export function canDecrypt(role: RoleCode, enrolled: boolean): boolean {
  if (!enrolled) return false
  return role === 'TEACHER' || role === 'GRADE_DIRECTOR' || role === 'ACADEMIC_ADMIN' || role === 'SYS_ADMIN'
}

export function canApproveLeave(role: RoleCode): boolean {
  return role === 'TEACHER' || role === 'GRADE_DIRECTOR' || role === 'ACADEMIC_ADMIN' || role === 'SYS_ADMIN'
}

export function canFinalApproveEnrollment(role: RoleCode): boolean {
  return role === 'SCHOOL_LEADER' || role === 'SYS_ADMIN'
}

export function canInitiateEnrollment(role: RoleCode): boolean {
  return role === 'ACADEMIC_ADMIN' || role === 'SYS_ADMIN'
}

export function canManageDorm(role: RoleCode): boolean {
  return role === 'ACADEMIC_ADMIN' || role === 'SYS_ADMIN'
}

export function canEditScores(role: RoleCode): boolean {
  return role === 'TEACHER' || role === 'ACADEMIC_ADMIN' || role === 'SYS_ADMIN'
}

export function canSeeSchoolTimetable(role: RoleCode): boolean {
  return role !== 'TEACHER' && role !== 'SUBJECT_LEAD'
}

/** 课表中心可见年级：年级主任只看本年级，校领导及未单独说明的教务/管理员看全部年级。 */
export function timetableCenterGradeScope(role: RoleCode): string | null {
  if (role === 'GRADE_DIRECTOR') return GRADE_DIRECTOR_GRADE
  return null
}

/** 教师、班主任与科目负责人可查阅同学科其他教师授课，用于空闲时段听课。 */
export function canObservePeerLessons(role: RoleCode): boolean {
  return role === 'TEACHER' || role === 'SUBJECT_LEAD'
}

export function peerObserverName(role: RoleCode): '林清欢' | '沈明远' | null {
  if (role === 'TEACHER') return '林清欢'
  if (role === 'SUBJECT_LEAD') return '沈明远'
  return null
}

/** 校园名录学生可见范围：教师看关联班级，年级主任看本年级，其余角色保持全校。 */
export function canViewStudent(role: RoleCode, student: Pick<Student, 'classId' | 'grade'>): boolean {
  if (role === 'TEACHER') return TEACHER_CLASS_IDS.has(student.classId)
  if (role === 'GRADE_DIRECTOR') return student.grade === GRADE_DIRECTOR_GRADE
  return true
}

export function studentsVisibleTo<T extends Pick<Student, 'classId' | 'grade'>>(role: RoleCode, students: T[]): T[] {
  return students.filter((s) => canViewStudent(role, s))
}

export function pathToModule(pathname: string): ModuleId | null {
  if (pathname.startsWith('/workspace')) return 'workspace'
  if (pathname.startsWith('/attendance')) return 'attendance'
  if (pathname.startsWith('/timetable')) return 'timetable'
  if (pathname.startsWith('/exams')) return 'exams'
  if (pathname.startsWith('/subjects')) return 'subjects'
  if (pathname.startsWith('/lifecycle')) return 'lifecycle'
  if (pathname.startsWith('/directory') || pathname.startsWith('/students')) return 'directory'
  if (pathname.startsWith('/system')) return 'system'
  if (pathname.startsWith('/documents')) return 'documents'
  if (pathname.startsWith('/notices')) return 'notices'
  if (pathname.startsWith('/share')) return 'share'
  if (pathname.startsWith('/reports')) return 'exams'
  return null
}
