import type {
  AuditLog,
  DocItem,
  EnrollmentChange,
  ExamSession,
  GrowthReport,
  LeaveRecord,
  NoticeItem,
  ScoreRow,
  ShareCard,
  StickyNote,
  SwapRecord,
  TimetableSlot,
  TodoItem,
} from '../types'

export const NOTICES: NoticeItem[] = [
  { id: 'N1', tag: '置顶', title: '关于期末考试监考安排的通知', content: '期末考试将于 2027-01-14 开始，请各位监考教师于 12 月 22 日前确认个人监考场次。公开通知不含学生名单与座号。', time: '今天 08:10', unread: true, acked: false },
  { id: 'N2', tag: '教务', title: '第 13 周周四下午教研活动调课说明', content: '因区教研活动，周四下午第 7、8 节课程顺延至周五答疑时段，请相关班级任课教师知悉。', time: '昨天 16:40', unread: true, acked: false },
  { id: 'N3', tag: '总务', title: '实验楼 B203 维修停用至 12 月 22 日', content: 'B203 实验室水电改造，停用期间化学实验课改至 B204，请任课教师提前核对课表。', time: '12-16', unread: true, acked: false },
  { id: 'N4', tag: '德育', title: '冬季长跑活动报名截止提醒', content: '冬季长跑报名将于 12 月 20 日截止，请班主任协助统计本班报名人数。', time: '12-15', unread: false, acked: true },
  { id: 'N5', tag: '代办知会', title: '陈志远代批高二(3)班请假单', content: '任课教师陈志远以同权代办身份审批了李想病假申请，已按规则知会主责班主任林清欢。', time: '今天 07:58', unread: true, acked: false },
]

export const DOCS: DocItem[] = [
  { id: 'h1', role: 'TEACHER', tag: '学生请假', code: 'QJ-20261221-07', time: '07:52', title: '病假申请 · 2 天', studentId: 'S02', studentName: '李想', who: '李想（家长 李女士 · H5 回流）', desc: '因急性肠胃炎，医嘱居家休息，申请 12 月 21 日至 22 日病假，附医院诊断证明。班主任与任课教师同权审批并自动联动晨检预填。', attach: '诊断证明.jpg', flow: '家长 H5 发起 → 教师同权审批', status: 'PENDING', tab: 'PENDING' },
  { id: 't1', role: 'TEACHER', tag: '调课确认', code: 'TK-20261221-02', time: '08:05', title: '周三第 4 节 · 请您代课', who: '刘芳（数学）', desc: '刘芳老师因病请假，申请由您代高二(4)班周三第 4 节数学课，已校验无教室冲突。', attach: '无', flow: '发起人 → 对方教师确认 → 学科负责人', status: 'PENDING', tab: 'PENDING' },
  { id: 'h2', role: 'TEACHER', tag: '学生请假', code: 'QJ-20261220-05', time: '昨天 21:10', title: '事假申请 · 1 天', studentId: 'S01', studentName: '王梓涵', who: '王梓涵（家长 王先生）', desc: '家中有事需返乡办理，申请 12 月 22 日事假一天，已与任课老师沟通补课安排。', attach: '无', flow: '家长 H5 发起 → 教师同权审批', status: 'PENDING', tab: 'PENDING' },
  { id: 'l1', role: 'SUBJECT_LEAD', tag: '调课审批', code: 'TK-20261221-02', time: '08:20', title: '高二(4)班数学代课审批', who: '刘芳 → 林清欢', desc: '对方教师已确认代课，无教室冲突，请学科负责人审批。', attach: '无', flow: '发起人 → 对方确认 → 学科负责人', status: 'PENDING', tab: 'PENDING' },
  { id: 'l2', role: 'SUBJECT_LEAD', tag: '教研审批', code: 'JY-20261220-02', time: '昨天 10:00', title: '高中数学组期末复习同课异构方案', who: '林清欢', desc: '高二导数应用复习示范课教学设计，请学科负责人审阅。', attach: '教学设计.docx', flow: '教师 → 学科负责人', status: 'PENDING', tab: 'PENDING' },
  { id: 'g1', role: 'GRADE_DIRECTOR', tag: '缺位兜底请假', code: 'QJ-20261221-19', time: '08:15', title: '高二(7)班 · 赵晨曦 事假 2 天', who: '班主任公出 · 自动兜底路由至年级主任', desc: '因高二(7)班主责班主任今日外出教研，系统按缺位兜底规则自动路由给高二年级主任审批。', attach: '请假说明.pdf', flow: '家长 H5 发起 → 年级主任兜底审批', status: 'PENDING', tab: 'PENDING' },
  { id: 'g2', role: 'GRADE_DIRECTOR', tag: '跨班协同', code: 'XT-20261220-05', time: '昨天 16:40', title: '高二晚自习答疑坐班排班微调', who: '高二年级组', desc: '协调本周四晚自习物理/化学教师交叉答疑安排。', attach: '排班表.xlsx', flow: '教研组 → 年级主任', status: 'PENDING', tab: 'PENDING' },
  { id: 'a1', role: 'ACADEMIC_ADMIN', tag: '公章用印', code: 'YY-20261221-01', time: '08:30', title: '高三一模成绩证明用印初审', studentId: 'S01', studentName: '王梓涵', who: '王梓涵（家长代办）', desc: '出国语言考试报名需学校成绩证明 2 份，请教务处初审用印。', attach: '成绩证明.pdf', flow: '申请人 → 教务行政初审 → 校领导终审', status: 'PENDING', tab: 'PENDING' },
  { id: 'a2', role: 'ACADEMIC_ADMIN', tag: '超3天请假复审', code: 'QJ-20261221-08', time: '08:12', title: '高一(5)班 · 孙嘉禾 病假 5 天复审', who: '高一(5)班主责班主任已初审', desc: '连续请假超过 3 天，按规则流转教务处复审备案。', attach: '三甲医院证明.jpg', flow: '教师初审 → 教务行政复审', status: 'PENDING', tab: 'PENDING' },
  { id: 'sl1', role: 'SCHOOL_LEADER', tag: '学籍异动终审', code: 'EN-20261221-04', time: '09:05', title: '高二(4)班 · 陆明远 休学申请终审', studentId: 'S13', studentName: '陆明远', who: '陈婉仪（教务行政已初核送审）', desc: '终审通过后于 12/22 硬切割生效并转入跨学年休学池，家长移动端自动切为 HISTORY_READONLY（保留历史只读，拦截新请假）。', attach: '医院休学建议书.pdf', flow: '教务发起登记 → 校领导终审', status: 'PENDING', tab: 'PENDING' },
  { id: 'sl2', role: 'SCHOOL_LEADER', tag: '公章用印', code: 'YY-20261221-11', time: '08:50', title: '2026-2027 期末质量报告归档用印终审', who: '教务处', desc: '区教育局学期教学质量报告报送用印终审。', attach: '质量报告.pdf', flow: '教务初审 → 校领导终审', status: 'PENDING', tab: 'PENDING' },
  { id: 'y1', role: 'SYS_ADMIN', tag: '兜底协助', code: 'AD-20261221-01', time: '08:40', title: '协助排查高二(3)班假条路由异常', who: '赵启明（admin_assist=true 强审计）', desc: '仅限教职工使用受阻时介入排查，本操作强制打标 admin_assist=true 写入不可篡改高优先级审计日志。', attach: '排查工单.pdf', flow: '受阻求助 → 系统管理员兜底', status: 'PENDING', tab: 'PENDING' },
  { id: 'done1', role: 'ALL', tag: '学生请假', code: 'QJ-20261216-03', time: '12-16 09:12', title: '陈一诺 事假 · 已同意', studentId: 'S03', studentName: '陈一诺', who: '林清欢', desc: '事假半天已审批并完成销假。', attach: '无', flow: '家长 H5 发起 → 教师审批', status: 'APPROVED', tab: 'PROCESSED' },
]

export const LEAVES: LeaveRecord[] = [
  { id: 'LV0', docNo: 'QJ-20261218-01', studentId: 'S02', studentName: '李想', className: '高二(3)班', type: 'SICK', startDate: '2026-12-18', endDate: '2026-12-18', days: 1, reason: '病假已批准，晨检计入缺勤', status: 'APPROVED', isProxy: false, returned: false },
  { id: 'LV1', docNo: 'QJ-20261221-07', studentId: 'S02', studentName: '李想', className: '高二(3)班', type: 'SICK', startDate: '2026-12-21', endDate: '2026-12-22', days: 2, reason: '急性肠胃炎，医嘱居家休息', status: 'HOMEROOM_REVIEW', isProxy: false, returned: false },
  { id: 'LV2', docNo: 'QJ-20261220-05', studentId: 'S01', studentName: '王梓涵', className: '高二(3)班', type: 'PERSONAL', startDate: '2026-12-22', endDate: '2026-12-22', days: 1, reason: '返乡办理家事', status: 'HOMEROOM_REVIEW', isProxy: false, returned: false },
  { id: 'LV3', docNo: 'QJ-20261216-03', studentId: 'S03', studentName: '陈一诺', className: '高二(3)班', type: 'PERSONAL', startDate: '2026-12-16', endDate: '2026-12-16', days: 1, reason: '上午事假', status: 'RETURNED', isProxy: false, returned: true },
  { id: 'LV4', docNo: 'QJ-20261215-02', studentId: 'S07', studentName: '赵子墨', className: '高二(5)班', type: 'SICK', startDate: '2026-12-15', endDate: '2026-12-15', days: 1, reason: '发热就医', status: 'RETURNED', isProxy: true, returned: true },
  { id: 'LV5', docNo: 'QJ-20261221-08', studentId: 'S15', studentName: '韩沐辰', className: '高一(2)班', type: 'SICK', startDate: '2026-12-18', endDate: '2026-12-22', days: 5, reason: '住院观察，请假超过 3 天需教务复审', status: 'ACADEMIC_REVIEW', isProxy: false, returned: false },
  { id: 'LV6', docNo: 'QJ-20261218-04', studentId: 'S04', studentName: '周雨桐', className: '高二(3)班', type: 'PERSONAL', startDate: '2026-12-19', endDate: '2026-12-19', days: 1, reason: '家中事务，已批准待返校销假', status: 'APPROVED', isProxy: false, returned: false },
  { id: 'LV7', docNo: 'QJ-20261212-01', studentId: 'S05', studentName: '孙嘉树', className: '高二(3)班', type: 'SICK', startDate: '2026-12-12', endDate: '2026-12-12', days: 1, reason: '证明材料不全，已驳回', status: 'REJECTED', isProxy: false, returned: false },
  { id: 'LV8', docNo: 'QJ-20261210-09', studentId: 'S06', studentName: '吴欣怡', className: '高二(3)班', type: 'PERSONAL', startDate: '2026-12-11', endDate: '2026-12-11', days: 1, reason: '家长主动撤回申请', status: 'CANCELLED', isProxy: false, returned: false },
  { id: 'LV9', docNo: 'QJ-20261222-02', studentId: 'S08', studentName: '郑浩然', className: '高二(5)班', type: 'SICK', startDate: '2026-12-22', endDate: '2026-12-23', days: 2, reason: '家长刚提交，待流转审批', status: 'SUBMITTED', isProxy: false, returned: false },
]

export { ATTENDANCE_TODAY } from './attendanceMonth'

export const PERIODS: TimetableSlot[] = [
  { weekday: 5, period: 1, time: '08:00', endTime: '08:45', subject: '语文', className: '高二(3)班', room: '博学楼 302', teacher: '林清欢', kind: 'teach' },
  { weekday: 5, period: 2, time: '08:55', endTime: '09:40', subject: '语文', className: '高二(5)班', room: '博学楼 305', teacher: '林清欢', kind: 'teach' },
  { weekday: 5, period: 3, time: '10:05', endTime: '10:50', subject: '无授课', className: '—', room: '—', teacher: '林清欢', kind: 'duty' },
  { weekday: 5, period: 4, time: '11:00', endTime: '11:45', subject: '语文', className: '高二(3)班', room: '博学楼 302', teacher: '林清欢', swap: '代陈老师', kind: 'teach' },
  { weekday: 5, period: 5, time: '14:00', endTime: '14:45', subject: '语文', className: '高二(5)班', room: '博学楼 305', teacher: '林清欢', swap: '调入', kind: 'teach' },
  { weekday: 5, period: 6, time: '14:55', endTime: '15:40', subject: '语文', className: '高二(5)班', room: '博学楼 305', teacher: '林清欢', kind: 'teach' },
  { weekday: 5, period: 7, time: '16:00', endTime: '16:45', subject: '答疑', className: '高二(3)班', room: '博学楼 302', teacher: '林清欢', kind: 'duty' },
  { weekday: 5, period: 8, time: '19:00', endTime: '20:30', subject: '晚自习', className: '高二(3)班', room: '博学楼 302', teacher: '林清欢', kind: 'duty' },
]

export const WEEK_GRID: { weekday: string; slots: string[] }[] = [
  { weekday: '周一', slots: ['语文 高二(3)', '数学 高二(3)', '备课', '语文 高二(5)', '班会', '自习', '答疑', '晚自习'] },
  { weekday: '周二', slots: ['语文 高二(5)', '语文 高二(3)', '教研', '数学 高二(4)', '语文 高二(3)', '体育', '答疑', '晚自习'] },
  { weekday: '周三', slots: ['语文 高二(3)', '调出→周五', '备课', '代课 高二(4) 数学', '语文 高二(5)', '语文 高二(3)', '答疑', '晚自习'] },
  { weekday: '周四', slots: ['语文 高二(5)', '语文 高二(3)', '集体备课', '语文 高二(3)', '班会', '语文 高二(5)', '答疑', '晚自习'] },
  { weekday: '周五', slots: ['语文 高二(3)', '语文 高二(5)', '备课', '语文 高二(3) 代课', '班会', '语文 高二(5)', '答疑', '晚自习'] },
]

export const SWAPS: SwapRecord[] = [
  { id: 'SW1', type: 'SWAP', summary: '周三第 2 节语文 → 周五第 5 节', status: '已生效', applicant: '林清欢', date: '12-16', weekday: 3, period: 2, className: '高二(5)班', subject: '语文', room: '博学楼 305', originalText: '周三第 2 节 · 语文 · 高二(5)班', newText: '周五第 5 节 · 语文 · 高二(5)班', targetWeekday: 5, targetPeriod: 5 },
  { id: 'SW2', type: 'SUBSTITUTE', summary: '周三第 4 节 高二(4)班 数学 · 林清欢代课', status: '待审批', applicant: '刘芳', date: '12-21', weekday: 3, period: 4, className: '高二(4)班', subject: '数学', room: '博学楼 303', originalText: '周三第 4 节 · 数学 · 刘芳', newText: '周三第 4 节 · 数学 · 林清欢代课', substituteTeacher: '林清欢' },
  { id: 'SW3', type: 'SWAP', summary: '下周一第 1 节 ↔ 周四第 3 节', status: '待确认', applicant: '林清欢', date: '12-21', weekday: 1, period: 1, className: '高二(3)班', subject: '语文', room: '博学楼 302', originalText: '周一第 1 节 · 语文 · 高二(3)班', newText: '周四第 3 节 · 语文 · 高二(3)班', targetWeekday: 4, targetPeriod: 3 },
  { id: 'SW4', type: 'SUBSTITUTE', summary: '周五第 4 节 高二(3)班 语文 · 代陈老师', status: '已生效', applicant: '陈志远', date: '12-18', weekday: 5, period: 4, className: '高二(3)班', subject: '语文', room: '博学楼 302', originalText: '周五第 4 节 · 原任课教师授课', newText: '周五第 4 节 · 林清欢代陈老师', substituteTeacher: '林清欢' },
]

export const EXAMS: ExamSession[] = [
  { id: 'E1', name: '高二期中考试', date: '2026-11-12', subjects: ['语文', '数学', '英语', '物理', '化学', '生物'], status: '已发布', entryRate: 100 },
  { id: 'E2', name: '期末复习质量检测', date: '2026-12-24', subjects: ['语文', '数学', '英语'], status: '已排座', entryRate: 0 },
  { id: 'E3', name: '期末考试', date: '2027-01-14', subjects: ['语文', '数学', '英语', '物理', '化学', '生物'], status: '排考中', entryRate: 0 },
]

export const SCORE_ROWS: ScoreRow[] = [
  { studentId: 'S01', studentName: '王梓涵', className: '高二(3)班', scores: { 语文: { status: 'NORMAL', value: 108 }, 数学: { status: 'NORMAL', value: 96 }, 英语: { status: 'NORMAL', value: 112 } } },
  { studentId: 'S02', studentName: '李想', className: '高二(3)班', scores: { 语文: { status: 'NORMAL', value: 0 }, 数学: { status: 'ABSENT', value: null }, 英语: { status: 'NORMAL', value: 101 } } },
  { studentId: 'S03', studentName: '陈一诺', className: '高二(3)班', scores: { 语文: { status: 'NORMAL', value: 121 }, 数学: { status: 'DEFERRED', value: null }, 英语: { status: 'NORMAL', value: 118 } } },
  { studentId: 'S04', studentName: '周雨桐', className: '高二(3)班', scores: { 语文: { status: 'NORMAL', value: 114 }, 数学: { status: 'NORMAL', value: 109 }, 英语: { status: 'NORMAL', value: 116 } } },
  { studentId: 'S05', studentName: '孙嘉树', className: '高二(3)班', scores: { 语文: { status: 'NORMAL', value: 97 }, 数学: { status: 'NORMAL', value: 91 }, 英语: { status: 'NORMAL', value: 103 } } },
  { studentId: 'S06', studentName: '吴欣怡', className: '高二(3)班', scores: { 语文: { status: 'NORMAL', value: 126 }, 数学: { status: 'NORMAL', value: 118 }, 英语: { status: 'NORMAL', value: 129 } } },
  { studentId: 'S07', studentName: '赵子墨', className: '高二(5)班', scores: { 语文: { status: 'NORMAL', value: 99 }, 数学: { status: 'NORMAL', value: 88 }, 英语: { status: 'NORMAL', value: 104 } } },
  { studentId: 'S08', studentName: '郑浩然', className: '高二(5)班', scores: { 语文: { status: 'NORMAL', value: 111 }, 数学: { status: 'NORMAL', value: 102 }, 英语: { status: 'NORMAL', value: 97 } } },
  { studentId: 'S09', studentName: '林语汐', className: '高二(5)班', scores: { 语文: { status: 'NORMAL', value: 118 }, 数学: { status: 'NORMAL', value: 107 }, 英语: { status: 'NORMAL', value: 121 } } },
  { studentId: 'S10', studentName: '黄俊杰', className: '高二(5)班', scores: { 语文: { status: 'NORMAL', value: 86 }, 数学: { status: 'NORMAL', value: 79 }, 英语: { status: 'NORMAL', value: 92 } } },
  { studentId: 'S11', studentName: '许梦琪', className: '高二(5)班', scores: { 语文: { status: 'NORMAL', value: 123 }, 数学: { status: 'NORMAL', value: 115 }, 英语: { status: 'NORMAL', value: 127 } } },
  { studentId: 'S12', studentName: '何宇航', className: '高二(5)班', scores: { 语文: { status: 'NORMAL', value: 104 }, 数学: { status: 'ABSENT', value: null }, 英语: { status: 'NORMAL', value: 99 } } },
]

export const ENROLL_CHANGES: EnrollmentChange[] = [
  { id: 'EN1', studentId: 'S13', studentName: '陆明远', className: '高二(4)班', changeType: 'SUSPEND', effectiveDate: '2026-12-22', reason: '因病休学一学期', approvalStatus: 'PENDING_FINAL', mobileHint: '终审通过后家长端保留历史，仅查看' },
  { id: 'EN2', studentId: 'S15', studentName: '韩沐辰', className: '高一(2)班', changeType: 'SUSPEND', effectiveDate: '2026-11-03', reason: '跨学年休学池', approvalStatus: 'APPROVED', finalApprover: '顾长风', approvedAt: '2026-11-02 16:20', mobileHint: '保留历史，仅查看' },
  { id: 'EN3', studentId: 'S16', studentName: '唐可欣', className: '高三(2)班', changeType: 'TRANSFER_OUT', effectiveDate: '2026-10-18', reason: '随迁转出', approvalStatus: 'APPROVED', finalApprover: '顾长风', approvedAt: '2026-10-17 11:08', mobileHint: '保留历史，仅查看' },
  { id: 'EN4', studentId: 'NEW1', studentName: '蒋予安', className: '高二(6)班', changeType: 'TRANSFER_IN', effectiveDate: '2026-12-23', reason: '外省转入', approvalStatus: 'PENDING_FINAL', mobileHint: '终审通过后绑定监护人移动端' },
]

export const AUDIT_LOGS: AuditLog[] = [
  { id: 'A1', time: '今天 08:42', operator: '林清欢', role: 'TEACHER', action: '解密查看', target: '李想 家长手机号', isProxy: false, adminAssist: false, detail: '10 秒明文展示后自动恢复脱敏' },
  { id: 'A2', time: '今天 07:58', operator: '陈志远', role: 'TEACHER', action: '代批请假', target: 'QJ-20261221-07 李想', isProxy: true, adminAssist: false, detail: 'is_proxy=true，主责班主任林清欢' },
  { id: 'A3', time: '今天 08:40', operator: '赵启明', role: 'SYS_ADMIN', action: '兜底协助', target: '高二(3)班假条路由', isProxy: false, adminAssist: true, detail: 'admin_assist=true 高优先级审计' },
  { id: 'A4', time: '昨天 17:12', operator: '陈婉仪', role: 'ACADEMIC_ADMIN', action: '数据导出', target: '高二年级名录', isProxy: false, adminAssist: false, detail: '导出名录保持脱敏' },
  { id: 'A5', time: '昨天 16:05', operator: '赵启明', role: 'SYS_ADMIN', action: '快照', target: '教室批量调整', isProxy: false, adminAssist: true, detail: '可回滚窗口剩余 18 分钟' },
]

export const SHARE_CARDS: ShareCard[] = [
  { id: 'SC1', title: '期末监考安排（公开群发）', cardType: 'EXAM_NOTICE', visibility: 'PUBLIC', status: 'ACTIVE', expiresAt: '2027-01-20', ackCount: 86, totalTargets: 120, token: 'pub_exam_notice_demo_token_01' },
  { id: 'SC2', title: '高二(3)班本周课表', cardType: 'TIMETABLE', visibility: 'PUBLIC', status: 'ACTIVE', expiresAt: '长期有效', ackCount: 32, totalTargets: 45, token: 'pub_timetable_demo_token_02' },
  { id: 'SC3', title: '李想 · 学期成长报告', cardType: 'GROWTH_REPORT', visibility: 'PRIVATE', status: 'ACTIVE', expiresAt: '2026-12-28', ackCount: 0, totalTargets: 1, studentName: '李想', token: 'priv_growth_li_xiang_token_x7k2' },
  { id: 'SC4', title: '王梓涵 · 个人成绩单', cardType: 'SCORE', visibility: 'PRIVATE', status: 'ACTIVE', expiresAt: '2026-12-27', ackCount: 1, totalTargets: 1, studentName: '王梓涵', token: 'priv_score_wang_zhihan_token_p9' },
]

export const REPORTS: GrowthReport[] = [
  { studentId: 'S02', studentName: '李想', className: '高二(3)班', scope: 'TERM', status: 'DRAFT', comment: '本学期课堂参与稳定，近期因病请假需关注复课后的节奏衔接。', attendance: '出勤率 93.4% · 病假 2 次', scoreTrend: '语文保持年级百分位 40%–50% 区间', percentileBand: '中游区间' },
  { studentId: 'S01', studentName: '王梓涵', className: '高二(3)班', scope: 'TERM', status: 'PUBLISHED', comment: '表达能力突出，建议继续保持阅读积累。', attendance: '出勤率 96.2% · 近 30 天请假 4 次', scoreTrend: '英语位于年级百分位 20%–30% 区间', percentileBand: '上游区间' },
]

export const NOTES: StickyNote[] = [
  { id: '1', text: '周四下午家长会签到表，周三前印好', done: false, tone: 'amber' },
  { id: '2', text: '高二(3)班语文作文已批完 32/45', done: false, tone: 'emerald' },
  { id: '3', text: '提醒李想补交病假条', done: true, tone: 'sky' },
  { id: '4', text: '教研组公开课：下周二第 3 节', done: false, tone: 'peach' },
]

export const TODOS: TodoItem[] = [
  { id: '1', text: '整理期中作文讲评 PPT', done: false },
  { id: '2', text: '提交 12 月课时核对表', done: false },
  { id: '3', text: '回访王梓涵家长', done: true },
  { id: '4', text: '准备周五班会主题材料', done: false },
]

export const SUBJECT_MATRIX = [
  { grade: '高一', subjects: ['语文', '数学', '英语', '物理', '化学', '生物', '政治', '历史', '地理'] },
  { grade: '高二', subjects: ['语文', '数学', '英语', '物理', '化学', '生物', '政治', '历史'] },
  { grade: '高三', subjects: ['语文', '数学', '英语', '物理', '化学', '生物'] },
]

export const TEACHING_GROUPS = [
  { name: '高中语文组', lead: '林清欢', members: 8, progress: '期末复习专题推进中' },
  { name: '高中数学组', lead: '沈明远', members: 9, progress: '导数应用同课异构' },
  { name: '高中英语组', lead: '何老师', members: 8, progress: '听力专项周测' },
]
