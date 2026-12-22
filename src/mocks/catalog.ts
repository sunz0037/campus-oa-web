import type { LayoutItem, RoleCode, RoleProfile, WidgetDef } from '../types'

export const ALL_ROLES: RoleCode[] = [
  'TEACHER',
  'SUBJECT_LEAD',
  'GRADE_DIRECTOR',
  'ACADEMIC_ADMIN',
  'SCHOOL_LEADER',
  'SYS_ADMIN',
]

export const ROLES: Record<RoleCode, RoleProfile> = {
  TEACHER: {
    code: 'TEACHER',
    name: '林清欢',
    avatar: '林',
    title: '教师 · 班主任/任课同权',
    desc: '高二(3)班主责班主任兼语文任课 · 导航 7/8 · 组件 19/24',
    modules: ['workspace', 'attendance', 'timetable', 'exams', 'subjects', 'directory', 'system'],
    widgetCount: 19,
    navCount: 7,
  },
  SUBJECT_LEAD: {
    code: 'SUBJECT_LEAD',
    name: '沈明远',
    avatar: '沈',
    title: '学科负责人 · 数学组',
    desc: '高中数学学科组长（不含晨检）· 导航 6/8 · 组件 14/24',
    modules: ['workspace', 'timetable', 'exams', 'subjects', 'directory', 'system'],
    widgetCount: 14,
    navCount: 6,
  },
  GRADE_DIRECTOR: {
    code: 'GRADE_DIRECTOR',
    name: '周建国',
    avatar: '周',
    title: '年级主任 · 高二年级',
    desc: '高二年级横向管理 · 导航 8/8 · 组件 17/24',
    modules: ['workspace', 'attendance', 'timetable', 'exams', 'subjects', 'lifecycle', 'directory', 'system'],
    widgetCount: 17,
    navCount: 8,
  },
  ACADEMIC_ADMIN: {
    code: 'ACADEMIC_ADMIN',
    name: '陈婉仪',
    avatar: '陈',
    title: '教务行政 · 教务主任',
    desc: '全校排课排考与学籍异动 · 导航 8/8 · 组件 22/24',
    modules: ['workspace', 'attendance', 'timetable', 'exams', 'subjects', 'lifecycle', 'directory', 'system'],
    widgetCount: 22,
    navCount: 8,
  },
  SCHOOL_LEADER: {
    code: 'SCHOOL_LEADER',
    name: '顾长风',
    avatar: '顾',
    title: '校领导 · 终审统筹',
    desc: '全校只读统筹、用印与学籍异动终审 · 导航 8/8 · 组件 15/24',
    modules: ['workspace', 'attendance', 'timetable', 'exams', 'subjects', 'lifecycle', 'directory', 'system'],
    widgetCount: 15,
    navCount: 8,
  },
  SYS_ADMIN: {
    code: 'SYS_ADMIN',
    name: '赵启明',
    avatar: '赵',
    title: '系统管理员 · 全权兜底',
    desc: '全权限运维兜底（admin_assist=true）· 导航 8/8 · 组件 24/24',
    modules: ['workspace', 'attendance', 'timetable', 'exams', 'subjects', 'lifecycle', 'directory', 'system'],
    widgetCount: 24,
    navCount: 8,
  },
}

export const ROLE_SHORT: Record<RoleCode, string> = {
  TEACHER: '教师',
  SUBJECT_LEAD: '学科负责人',
  GRADE_DIRECTOR: '年级主任',
  ACADEMIC_ADMIN: '教务行政',
  SCHOOL_LEADER: '校领导',
  SYS_ADMIN: '系统管理员',
}

export const CATS: Record<string, string> = {
  base: '通用底座',
  teach: '教学教研',
  klass: '班级与家校',
  personal: '个人效率',
  ops: '教务运维',
}

export const WIDGETS: WidgetDef[] = [
  { id: 'calendar', cat: 'base', icon: '🌤️', name: '校历与天气', desc: '教学周次、天气与铃声倒计时 / 完整月历', sizes: ['1x1', '1x2', '2x2', '1x3'], def: '1x2', roles: ALL_ROLES, route: '/system' },
  { id: 'notes', cat: 'base', icon: '🗒️', name: '物理便签墙', desc: '粉彩便签随手记，归档期享个人偏好白名单豁免', sizes: ['1x2', '2x2', '1x3'], def: '1x3', roles: ALL_ROLES },
  { id: 'shortcuts', cat: 'base', icon: '⚡', name: '快捷入口', desc: '自选高频模块与一键信息卡片分享直达', sizes: ['1x1', '1x2', '2x2'], def: '1x1', roles: ALL_ROLES },
  { id: 'notices', cat: 'base', icon: '🔔', name: '校务通知速览', desc: '置顶通知、分类筛选与行内已读签收', sizes: ['1x2', '2x2', '1x3'], def: '2x2', roles: ALL_ROLES, route: '/notices' },
  { id: 'docs', cat: 'teach', icon: '📑', name: '中央公文堆', desc: '2x3 三层物理叠纸拟物盖章；2x2 极速审批列表', sizes: ['2x2', '2x3'], def: '2x3', roles: ALL_ROLES, lock: ['TEACHER', 'SUBJECT_LEAD', 'GRADE_DIRECTOR', 'ACADEMIC_ADMIN', 'SCHOOL_LEADER'], route: '/documents' },
  { id: 'timetable', cat: 'teach', icon: '🗓️', name: '今日 / 本周课表', desc: '叠加调代课与调休后的真实课表', sizes: ['1x2', '2x2', '1x3'], def: '2x2', roles: ['TEACHER', 'SUBJECT_LEAD', 'GRADE_DIRECTOR', 'ACADEMIC_ADMIN', 'SYS_ADMIN'], lock: ['TEACHER'], route: '/timetable' },
  { id: 'progress', cat: 'teach', icon: '📚', name: '授课进度与课时', desc: '所授班级进度条、本月净授课时汇总', sizes: ['1x2', '2x2'], def: '2x2', roles: ['TEACHER', 'SUBJECT_LEAD', 'ACADEMIC_ADMIN', 'SYS_ADMIN'], route: '/timetable?tab=hours' },
  { id: 'exams', cat: 'teach', icon: '📝', name: '考务与成绩概览', desc: '最近考试场次、录入率与排座/成长报告入口', sizes: ['1x2', '2x2', '2x3'], def: '2x2', roles: ALL_ROLES, route: '/exams' },
  { id: 'countdown', cat: 'teach', icon: '⏳', name: '重大节点倒计时', desc: '期末统考、成长报告发布、寒假离校倒数', sizes: ['1x1', '1x2', '2x2'], def: '1x1', roles: ALL_ROLES },
  { id: 'swap', cat: 'teach', icon: '🔁', name: '调代课动态卡', desc: '本周调代课变更记录与待确认快捷办理', sizes: ['1x2', '2x2'], def: '2x2', roles: ['TEACHER', 'SUBJECT_LEAD', 'ACADEMIC_ADMIN', 'SYS_ADMIN'], route: '/timetable?tab=swap' },
  { id: 'compare', cat: 'teach', icon: '📊', name: '班际成绩横向对比', desc: '最近大考各班均分对比与多学科百分位矩阵', sizes: ['2x2', '2x3'], def: '2x2', roles: ALL_ROLES, route: '/exams?tab=scores' },
  { id: 'attendance', cat: 'klass', icon: '✅', name: '每日晨检', desc: 'N对N强校验（迟到与中途离校不扣实到）与一键催办', sizes: ['1x2', '2x2', '1x3'], def: '1x3', roles: ['TEACHER', 'GRADE_DIRECTOR', 'ACADEMIC_ADMIN', 'SCHOOL_LEADER', 'SYS_ADMIN'], lock: ['GRADE_DIRECTOR', 'ACADEMIC_ADMIN'], route: '/attendance' },
  { id: 'leave', cat: 'klass', icon: '🚪', name: '在途请假与返校板', desc: '移动端 H5 家长假条回流：今日请假、明日将请假、返校销假', sizes: ['1x2', '2x2', '2x3'], def: '2x2', roles: ['TEACHER', 'GRADE_DIRECTOR', 'ACADEMIC_ADMIN', 'SYS_ADMIN'], route: '/attendance?tab=leave' },
  { id: 'focus', cat: 'klass', icon: '🎯', name: '重点关注学生', desc: '退步预警、高频缺勤名单与 360° 档案直达', sizes: ['1x2', '2x2', '1x3'], def: '1x3', roles: ['TEACHER', 'GRADE_DIRECTOR', 'ACADEMIC_ADMIN', 'SYS_ADMIN'], route: '/directory' },
  { id: 'birthday', cat: 'klass', icon: '🎂', name: '学生生日提醒', desc: '本周/本月学生寿星提醒（仅展示月/日）', sizes: ['1x1', '1x2', '2x2'], def: '1x2', roles: ['TEACHER', 'GRADE_DIRECTOR', 'SYS_ADMIN'] },
  { id: 'contacts', cat: 'klass', icon: '📞', name: '高频联系人速查', desc: '家校/教工脱敏速查，支持 10 秒审计解密', sizes: ['1x2', '2x2', '1x3'], def: '1x3', roles: ['TEACHER', 'GRADE_DIRECTOR', 'ACADEMIC_ADMIN', 'SYS_ADMIN'], route: '/directory' },
  { id: 'checklist', cat: 'personal', icon: '☑️', name: '个人待办清单', desc: '轻量个人勾选清单，支持行内新增', sizes: ['1x2', '2x2', '1x3'], def: '1x3', roles: ALL_ROLES },
  { id: 'links', cat: 'personal', icon: '🔗', name: '常用外链 / 工具箱', desc: '智慧教育平台、校本题库、打印模板中心直达', sizes: ['1x1', '1x2', '2x2'], def: '1x1', roles: ALL_ROLES },
  { id: 'pomodoro', cat: 'personal', icon: '🍅', name: '专注番茄钟', desc: '25 分钟备课 / 阅卷专注计时器', sizes: ['1x1', '1x2', '2x2'], def: '1x1', roles: ALL_ROLES },
  { id: 'radar', cat: 'ops', icon: '📡', name: '空闲教室实时雷达', desc: '当前节次空闲教室与全校占用热力矩阵', sizes: ['1x2', '2x2', '2x3'], def: '2x2', roles: ['ACADEMIC_ADMIN', 'SCHOOL_LEADER', 'SYS_ADMIN'], route: '/directory?tab=rooms' },
  { id: 'pulse', cat: 'ops', icon: '🌈', name: '全校今日运行晴雨表', desc: '全校出勤率、课务、用印与系统健康四象限', sizes: ['1x2', '2x2', '2x3'], def: '2x2', roles: ['ACADEMIC_ADMIN', 'SCHOOL_LEADER', 'SYS_ADMIN'], lock: ['SCHOOL_LEADER'], route: '/attendance' },
  { id: 'conflict', cat: 'ops', icon: '🚧', name: '教室维修与冲突预警', desc: '维修教室受影响课表/考场实时冲突提示', sizes: ['1x2', '2x2'], def: '2x2', roles: ['ACADEMIC_ADMIN', 'SYS_ADMIN'], route: '/directory?tab=rooms' },
  { id: 'transfer', cat: 'ops', icon: '🔀', name: '学籍异动概览', desc: '转入/休学/复学/转出待校领导终审概览', sizes: ['1x1', '1x2', '2x2'], def: '1x1', roles: ['ACADEMIC_ADMIN', 'SCHOOL_LEADER', 'SYS_ADMIN'], route: '/lifecycle?tab=enroll' },
  { id: 'audit', cat: 'ops', icon: '🛡️', name: '审计与 30 分钟快照', desc: '实时审计流（高亮 admin_assist=true）与一键回滚', sizes: ['2x2', '2x3'], def: '2x3', roles: ['SYS_ADMIN'], lock: ['SYS_ADMIN'], route: '/system?tab=audit' },
]

export const WIDGET_MAP = Object.fromEntries(WIDGETS.map((w) => [w.id, w])) as Record<string, WidgetDef>

export const DEFAULT_LAYOUTS: Record<RoleCode, LayoutItem[]> = {
  TEACHER: [
    { id: 'docs', size: '2x3' },
    { id: 'attendance', size: '1x3' },
    { id: 'calendar', size: '1x2' },
    { id: 'countdown', size: '1x1' },
    { id: 'timetable', size: '2x2' },
    { id: 'leave', size: '2x2' },
  ],
  SUBJECT_LEAD: [
    { id: 'docs', size: '2x3' },
    { id: 'calendar', size: '1x3' },
    { id: 'swap', size: '1x2' },
    { id: 'countdown', size: '1x1' },
    { id: 'compare', size: '2x2' },
    { id: 'progress', size: '2x2' },
  ],
  GRADE_DIRECTOR: [
    { id: 'docs', size: '2x3' },
    { id: 'attendance', size: '1x3' },
    { id: 'focus', size: '1x3' },
    { id: 'compare', size: '2x2' },
    { id: 'leave', size: '2x2' },
  ],
  ACADEMIC_ADMIN: [
    { id: 'docs', size: '2x3' },
    { id: 'attendance', size: '1x3' },
    { id: 'calendar', size: '1x2' },
    { id: 'transfer', size: '1x1' },
    { id: 'pulse', size: '2x2' },
    { id: 'radar', size: '2x2' },
  ],
  SCHOOL_LEADER: [
    { id: 'docs', size: '2x3' },
    { id: 'pulse', size: '2x3' },
    { id: 'attendance', size: '2x2' },
    { id: 'notices', size: '2x2' },
  ],
  SYS_ADMIN: [
    { id: 'audit', size: '2x3' },
    { id: 'pulse', size: '2x3' },
    { id: 'conflict', size: '2x2' },
    { id: 'notices', size: '2x2' },
  ],
}

export const QUICK_ENTRIES: Record<RoleCode, [string, string, string, string][]> = {
  TEACHER: [['✅', '每日晨检', 'N对N 强校验', '/attendance'], ['🗓️', '本周课表', '含调代课', '/timetable'], ['👥', '学生名录', '360° 档案', '/directory'], ['📤', '分享卡片', 'H5 通知', '/share']],
  SUBJECT_LEAD: [['📖', '教研组织', '高中数学组', '/subjects'], ['🔁', '调课审批', '待审 2', '/timetable?tab=swap'], ['📈', '学情趋势', '班际对比', '/exams?tab=scores'], ['📤', '分享卡片', '学科通知', '/share']],
  GRADE_DIRECTOR: [['✅', '年级晨检', '12 班矩阵', '/attendance?tab=matrix'], ['🎯', '退步预警', '重点关注', '/exams?tab=scores'], ['🔀', '分班结果', '本年级查阅', '/lifecycle?tab=assign'], ['📤', '分享卡片', '年级群发', '/share']],
  ACADEMIC_ADMIN: [['🏫', '教室资源', '空闲 14 间', '/directory?tab=rooms'], ['🔀', '学籍异动', '发起登记', '/lifecycle?tab=enroll'], ['📥', '模板中心', '最新模板', '/lifecycle?tab=intake'], ['📅', '校历作息', '第 17 周', '/system']],
  SCHOOL_LEADER: [['🌈', '运行晴雨表', '全校总览', '/attendance'], ['📑', '异动终审', '待终审 1', '/lifecycle?tab=enroll'], ['✅', '全校晨检', '98.6%', '/attendance?tab=matrix'], ['📤', '分享卡片', '全校公告', '/share']],
  SYS_ADMIN: [['🛡️', '审计日志', 'admin_assist', '/system?tab=audit'], ['⏱️', '快照回滚', '30m 窗口', '/system?tab=audit'], ['👥', '全权兜底', '6 类角色', '/system?tab=matrix'], ['⚙️', '底层配置', '寄宿开关', '/system?tab=settings']],
}
