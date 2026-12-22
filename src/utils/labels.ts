import type {
  ApprovalStatus,
  ChangeType,
  ExportStatus,
  LeaveStatus,
  RoleCode,
  ScoreStatus,
  ShareStatus,
  ShareVisibility,
} from '../types'
import { ROLE_SHORT } from '../mocks/catalog'

export const LEAVE_STATUS_LABEL: Record<LeaveStatus, string> = {
  SUBMITTED: '审批中',
  HOMEROOM_REVIEW: '待审批',
  ACADEMIC_REVIEW: '审批中',
  APPROVED: '已批准',
  REJECTED: '已驳回',
  CANCELLED: '已撤回',
  RETURNED: '已销假',
}

export const LEAVE_STATUS_FILTERS: { id: string; label: string }[] = [
  { id: 'ALL', label: '全部状态' },
  { id: 'HOMEROOM_REVIEW', label: '待审批' },
  { id: 'ACADEMIC_REVIEW', label: '审批中' },
  { id: 'APPROVED', label: '已批准' },
  { id: 'UNRETURNED', label: '未销假' },
  { id: 'RETURNED', label: '已销假' },
  { id: 'REJECTED', label: '已驳回' },
  { id: 'CANCELLED', label: '已撤回' },
]

export function leaveStatusLabel(status: LeaveStatus, returned?: boolean): string {
  if (status === 'APPROVED' && !returned) return '已批准 · 未销假'
  if (status === 'RETURNED' || (status === 'APPROVED' && returned)) return '已销假'
  return LEAVE_STATUS_LABEL[status]
}

export function leaveStatusTone(status: LeaveStatus, returned?: boolean): string {
  if (status === 'REJECTED' || status === 'CANCELLED') return 'badge-danger'
  if (status === 'RETURNED' || (status === 'APPROVED' && returned)) return 'badge-accent'
  if (status === 'APPROVED' && !returned) return 'badge-warm'
  return 'badge-amber'
}

export const ABSENCE_REASON_LABEL: Record<string, string> = {
  SICK: '病假',
  PERSONAL: '事假',
  LATE: '迟到',
  MID_LEAVE: '中途离校',
  TRUANT: '旷课',
}

export const ATTENDANCE_STATUS_LABEL: Record<string, string> = {
  UNSUBMITTED: '待上报',
  SUBMITTED: '已上报',
  AMENDED: '已更正',
  REST: '休息日',
  FUTURE: '未开始',
  EMPTY: '无记录',
}

export const DOC_STATUS_LABEL: Record<string, string> = {
  PENDING: '待处理',
  APPROVED: '已同意',
  REJECTED: '已退回',
}

export const CHANGE_TYPE_LABEL: Record<ChangeType, string> = {
  TRANSFER_IN: '转入',
  TRANSFER_OUT: '转出',
  SUSPEND: '休学',
  RESUME: '复学',
}

export const APPROVAL_STATUS_LABEL: Record<ApprovalStatus, string> = {
  PENDING_FINAL: '待终审',
  APPROVED: '已通过',
  REJECTED: '已退回',
}

export const SCORE_STATUS_LABEL: Record<ScoreStatus, string> = {
  NORMAL: '正常',
  ABSENT: '缺考',
  DEFERRED: '缓考',
}

export const SHARE_STATUS_LABEL: Record<ShareStatus, string> = {
  ACTIVE: '生效中',
  REVOKED: '已撤回',
  EXPIRED: '已过期',
}

export const SHARE_VISIBILITY_LABEL: Record<ShareVisibility, string> = {
  PUBLIC: '公开群发',
  PRIVATE: '个人私密',
}

export const SHARE_CARD_TYPE_LABEL: Record<string, string> = {
  EXAM_NOTICE: '考试通知',
  TIMETABLE: '课表',
  GROWTH_REPORT: '成长报告',
  SCORE: '成绩单',
  CALENDAR: '假期安排',
}

export const EXPORT_STATUS_LABEL: Record<ExportStatus, string> = {
  QUEUED: '排队中',
  RUNNING: '导出中',
  SUCCESS: '已完成',
  FAILED: '失败',
}

export const ENROLL_STATUS_LABEL: Record<string, string> = {
  ENROLLED: '在读',
  SUSPENDED: '休学',
  TRANSFERRED_OUT: '转出',
  GRADUATED: '毕业',
}

export function roleLabel(role: RoleCode | string): string {
  return ROLE_SHORT[role as RoleCode] ?? role
}

export const WEEKDAY_LABEL = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日']
