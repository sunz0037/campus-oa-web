import type { Classroom, Dorm, StaffMember, Student } from '../types'

function maskPhone(phone: string): string {
  return phone.length === 11 ? `${phone.slice(0, 3)}****${phone.slice(7)}` : phone
}

function student(partial: Omit<Student, 'guardianPhoneMasked' | 'idCardMasked'> & { idCardPlain: string }): Student {
  return {
    ...partial,
    guardianPhoneMasked: maskPhone(partial.guardianPhone),
    idCardMasked: `${partial.idCardPlain.slice(0, 4)}**********${partial.idCardPlain.slice(-4)}`,
  }
}

export const DORMS: Dorm[] = [
  { id: 'D305', building: '知行楼', room: '305', floor: '3 层', type: '女生宿舍', cap: 6 },
  { id: 'D306', building: '知行楼', room: '306', floor: '3 层', type: '男生宿舍', cap: 6 },
  { id: 'D307', building: '知行楼', room: '307', floor: '3 层', type: '女生宿舍', cap: 4 },
  { id: 'D201', building: '致远楼', room: '201', floor: '2 层', type: '男生宿舍', cap: 8 },
  { id: 'D202', building: '致远楼', room: '202', floor: '2 层', type: '男生宿舍', cap: 8 },
]

export const STUDENTS: Student[] = [
  student({ id: 'S01', studentNo: '20260301', name: '王梓涵', gender: '女', grade: '高二', className: '高二(3)班', classId: 'C23', mode: '寄宿', dormId: 'D305', status: 'ENROLLED', birthday: '03-12', idCardPlain: '310101200903120028', guardianName: '王先生', guardianRelation: '父亲', guardianPhone: '13816770021', mobileAccess: 'ACTIVE', attendanceRate: 96.2, leaveCount30d: 4 }),
  student({ id: 'S02', studentNo: '20260302', name: '李想', gender: '男', grade: '高二', className: '高二(3)班', classId: 'C23', mode: '走读', dormId: null, status: 'ENROLLED', birthday: '12-18', idCardPlain: '310101200812180031', guardianName: '李女士', guardianRelation: '母亲', guardianPhone: '15902138877', mobileAccess: 'ACTIVE', attendanceRate: 93.4, leaveCount30d: 2 }),
  student({ id: 'S03', studentNo: '20260303', name: '陈一诺', gender: '女', grade: '高二', className: '高二(3)班', classId: 'C23', mode: '寄宿', dormId: 'D305', status: 'ENROLLED', birthday: '07-02', idCardPlain: '310101200907020046', guardianName: '陈女士', guardianRelation: '母亲', guardianPhone: '13621990018', mobileAccess: 'ACTIVE', attendanceRate: 97.1, leaveCount30d: 1 }),
  student({ id: 'S04', studentNo: '20260304', name: '周雨桐', gender: '女', grade: '高二', className: '高二(3)班', classId: 'C23', mode: '走读', dormId: null, status: 'ENROLLED', birthday: '01-09', idCardPlain: '310101200901090022', guardianName: '周先生', guardianRelation: '父亲', guardianPhone: '13701882210', mobileAccess: 'ACTIVE', attendanceRate: 98.0, leaveCount30d: 1 }),
  student({ id: 'S05', studentNo: '20260305', name: '孙嘉树', gender: '男', grade: '高二', className: '高二(3)班', classId: 'C23', mode: '寄宿', dormId: 'D306', status: 'ENROLLED', birthday: '05-21', idCardPlain: '310101200905210017', guardianName: '孙女士', guardianRelation: '母亲', guardianPhone: '15800991122', mobileAccess: 'ACTIVE', attendanceRate: 95.5, leaveCount30d: 0 }),
  student({ id: 'S06', studentNo: '20260306', name: '吴欣怡', gender: '女', grade: '高二', className: '高二(3)班', classId: 'C23', mode: '寄宿', dormId: 'D307', status: 'ENROLLED', birthday: '09-30', idCardPlain: '310101200909300044', guardianName: '吴先生', guardianRelation: '父亲', guardianPhone: '13917665501', mobileAccess: 'ACTIVE', attendanceRate: 99.1, leaveCount30d: 0 }),
  student({ id: 'S07', studentNo: '20260501', name: '赵子墨', gender: '男', grade: '高二', className: '高二(5)班', classId: 'C25', mode: '寄宿', dormId: 'D306', status: 'ENROLLED', birthday: '12-18', idCardPlain: '310101200812180055', guardianName: '赵女士', guardianRelation: '母亲', guardianPhone: '13501778890', mobileAccess: 'ACTIVE', attendanceRate: 94.8, leaveCount30d: 1 }),
  student({ id: 'S08', studentNo: '20260502', name: '郑浩然', gender: '男', grade: '高二', className: '高二(5)班', classId: 'C25', mode: '走读', dormId: null, status: 'ENROLLED', birthday: '04-16', idCardPlain: '310101200904160019', guardianName: '郑先生', guardianRelation: '父亲', guardianPhone: '13601660033', mobileAccess: 'ACTIVE', attendanceRate: 97.6, leaveCount30d: 0 }),
  student({ id: 'S09', studentNo: '20260503', name: '林语汐', gender: '女', grade: '高二', className: '高二(5)班', classId: 'C25', mode: '寄宿', dormId: 'D305', status: 'ENROLLED', birthday: '11-08', idCardPlain: '310101200811080028', guardianName: '林女士', guardianRelation: '母亲', guardianPhone: '13801994412', mobileAccess: 'ACTIVE', attendanceRate: 98.4, leaveCount30d: 0 }),
  student({ id: 'S10', studentNo: '20260504', name: '黄俊杰', gender: '男', grade: '高二', className: '高二(5)班', classId: 'C25', mode: '寄宿', dormId: 'D201', status: 'ENROLLED', birthday: '02-27', idCardPlain: '310101200902270013', guardianName: '黄先生', guardianRelation: '父亲', guardianPhone: '13701990076', mobileAccess: 'ACTIVE', attendanceRate: 96.0, leaveCount30d: 0 }),
  student({ id: 'S11', studentNo: '20260505', name: '许梦琪', gender: '女', grade: '高二', className: '高二(5)班', classId: 'C25', mode: '走读', dormId: null, status: 'ENROLLED', birthday: '08-14', idCardPlain: '310101200808140026', guardianName: '许女士', guardianRelation: '母亲', guardianPhone: '15901883321', mobileAccess: 'ACTIVE', attendanceRate: 99.0, leaveCount30d: 0 }),
  student({ id: 'S12', studentNo: '20260506', name: '何宇航', gender: '男', grade: '高二', className: '高二(5)班', classId: 'C25', mode: '寄宿', dormId: 'D201', status: 'ENROLLED', birthday: '06-03', idCardPlain: '310101200906030015', guardianName: '何先生', guardianRelation: '父亲', guardianPhone: '13601887745', mobileAccess: 'ACTIVE', attendanceRate: 97.2, leaveCount30d: 0 }),
  student({ id: 'S13', studentNo: '20260401', name: '陆明远', gender: '男', grade: '高二', className: '高二(4)班', classId: 'C24', mode: '寄宿', dormId: 'D202', status: 'ENROLLED', birthday: '10-11', idCardPlain: '310101200810110037', guardianName: '陆女士', guardianRelation: '母亲', guardianPhone: '13817660019', mobileAccess: 'ACTIVE', attendanceRate: 91.0, leaveCount30d: 3 }),
  student({ id: 'S14', studentNo: '20260108', name: '苏晴', gender: '女', grade: '高二', className: '高二(1)班', classId: 'C21', mode: '走读', dormId: null, status: 'ENROLLED', birthday: '12-20', idCardPlain: '310101200812200042', guardianName: '苏先生', guardianRelation: '父亲', guardianPhone: '13901772208', mobileAccess: 'ACTIVE', attendanceRate: 98.8, leaveCount30d: 0 }),
  student({ id: 'S15', studentNo: '20250318', name: '韩沐辰', gender: '男', grade: '高一', className: '高一(2)班', classId: 'C12', mode: '寄宿', dormId: 'D202', status: 'SUSPENDED', birthday: '03-18', idCardPlain: '310101201003180011', guardianName: '韩女士', guardianRelation: '母亲', guardianPhone: '13701661190', mobileAccess: 'HISTORY_READONLY', attendanceRate: 88.0, leaveCount30d: 0 }),
  student({ id: 'S16', studentNo: '20240722', name: '唐可欣', gender: '女', grade: '高三', className: '高三(2)班', classId: 'C32', mode: '走读', dormId: null, status: 'TRANSFERRED_OUT', birthday: '07-22', idCardPlain: '310101200707220048', guardianName: '唐先生', guardianRelation: '父亲', guardianPhone: '13601990054', mobileAccess: 'HISTORY_READONLY', attendanceRate: 95.0, leaveCount30d: 0 }),
]

export const STAFF: StaffMember[] = [
  { id: 'T01', name: '林清欢', title: '语文教师 / 高二(3)班班主任', dept: '语文组', phoneMasked: '138****1201', phone: '13800001201', roles: ['TEACHER'] },
  { id: 'T02', name: '陈志远', title: '数学教师', dept: '数学组', phoneMasked: '139****2208', phone: '13900002208', roles: ['TEACHER'] },
  { id: 'T03', name: '沈明远', title: '数学学科负责人', dept: '数学组', phoneMasked: '136****3310', phone: '13600003310', roles: ['SUBJECT_LEAD', 'TEACHER'] },
  { id: 'T04', name: '周建国', title: '高二年级主任', dept: '年级组', phoneMasked: '137****4412', phone: '13700004412', roles: ['GRADE_DIRECTOR'] },
  { id: 'T05', name: '陈婉仪', title: '教务主任', dept: '教务处', phoneMasked: '135****5503', phone: '13500005503', roles: ['ACADEMIC_ADMIN'] },
  { id: 'T06', name: '顾长风', title: '副校长', dept: '校办', phoneMasked: '138****6607', phone: '13800006607', roles: ['SCHOOL_LEADER'] },
  { id: 'T07', name: '赵启明', title: '信息中心主任', dept: '信息中心', phoneMasked: '139****7701', phone: '13900007701', roles: ['SYS_ADMIN'] },
  { id: 'T08', name: '刘芳', title: '数学教师', dept: '数学组', phoneMasked: '136****8804', phone: '13600008804', roles: ['TEACHER'] },
]

export const CLASSROOMS: Classroom[] = [
  { id: 'R302', name: '博学楼 302', building: '博学楼', dailyCapacity: 48, examCapacity: 30, status: 'AVAILABLE', note: '高二(3)班固定教室' },
  { id: 'R305', name: '博学楼 305', building: '博学楼', dailyCapacity: 48, examCapacity: 30, status: 'AVAILABLE', note: '高二(5)班固定教室' },
  { id: 'R203', name: '实验楼 B203', building: '实验楼', dailyCapacity: 40, examCapacity: 24, status: 'MAINTENANCE', note: '维修停用至 12 月 22 日' },
  { id: 'RA101', name: 'A101', building: '博学楼', dailyCapacity: 48, examCapacity: 30, status: 'AVAILABLE', note: '多媒体教室' },
  { id: 'RHALL', name: '报告厅', building: '行政楼', dailyCapacity: 300, examCapacity: 180, status: 'AVAILABLE', note: '大型活动场地' },
  { id: 'RC302', name: 'C302 机房', building: '实验楼', dailyCapacity: 40, examCapacity: 36, status: 'AVAILABLE', note: '信息技术教室' },
]

export const CLASSES = [
  { id: 'C21', name: '高二(1)班', grade: '高二', homeroom: '徐老师', count: 44 },
  { id: 'C23', name: '高二(3)班', grade: '高二', homeroom: '林清欢', count: 45 },
  { id: 'C24', name: '高二(4)班', grade: '高二', homeroom: '陈志远', count: 44 },
  { id: 'C25', name: '高二(5)班', grade: '高二', homeroom: '刘芳', count: 43 },
  { id: 'C12', name: '高一(2)班', grade: '高一', homeroom: '未分配', count: 42 },
  { id: 'C32', name: '高三(2)班', grade: '高三', homeroom: '马老师', count: 41 },
]
