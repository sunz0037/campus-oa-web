import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ModeBadge } from '../components/ui/BizChrome'
import { canDecrypt, canViewStudent, canViewStudentContacts } from '../permissions/rbac'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import { useAi } from '../store/AiContext'
import type { Dorm, EnrollmentChange, LeaveRecord, Student } from '../types'
import { APPROVAL_STATUS_LABEL, CHANGE_TYPE_LABEL, leaveStatusLabel } from '../utils/labels'

export function StudentProfilePage() {
  const { id = '' } = useParams()
  const app = useApp()
  const ai = useAi()
  const nav = useNavigate()
  const [stu, setStu] = useState<Student | null>(null)
  const [dorms, setDorms] = useState<Dorm[]>([])
  const [mates, setMates] = useState<Student[]>([])
  const [leaves, setLeaves] = useState<LeaveRecord[]>([])
  const [changes, setChanges] = useState<EnrollmentChange[]>([])
  const [plainPhone, setPlainPhone] = useState('')
  const [plainId, setPlainId] = useState('')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setLoaded(false)
    setPlainPhone('')
    setPlainId('')
    void Promise.all([localApi.getStudent(id), localApi.listDorms(), localApi.listStudents(), localApi.listLeaves(), localApi.listChanges()]).then(([s, d, all, lv, ch]) => {
      setStu(s)
      setDorms(d)
      setMates(all.filter((x) => s?.dormId && x.dormId === s.dormId && canViewStudent(app.role, x)))
      setLeaves(lv.filter((x) => x.studentId === id))
      setChanges(ch.filter((x) => x.studentId === id))
      setLoaded(true)
    })
  }, [id, app.role])

  if (!loaded) return <div className="glass biz-panel">正在载入学生档案…</div>
  if (!stu) return <div className="glass biz-panel">未找到该学生档案</div>
  if (!canViewStudent(app.role, stu)) {
    return (
      <div className="glass biz-panel">
        <div className="b">无权查看该学生档案</div>
        <div className="xs muted" style={{ marginTop: 8 }}>当前角色仅可查看权限范围内的学生信息。</div>
        <button className="btn btn-subtle btn-sm" style={{ marginTop: 12 }} onClick={() => nav('/directory')}>返回名录</button>
      </div>
    )
  }
  const dorm = dorms.find((d) => d.id === stu.dormId)
  const boarding = app.settings.boardingEnabled
  const contactsOk = canViewStudentContacts(app.role, stu)
  const decryptOk = contactsOk && canDecrypt(app.role, stu.status === 'ENROLLED')

  const reveal = async (field: 'phone' | 'idCard') => {
    try {
      const res = await localApi.decryptField(stu.id, field, app.role)
      if (field === 'phone') setPlainPhone(res.plain)
      else setPlainId(res.plain)
      window.setTimeout(() => { setPlainPhone(''); setPlainId('') }, 10000)
      app.toast('已解密 10 秒，操作写入审计日志')
    } catch (e) {
      app.toast(e instanceof Error ? e.message : '解密失败')
    }
  }

  return (
    <div className="page-body">
      <div className="glass biz-panel">
        <div className="between">
          <div className="row">
            <span className="avatar-s" style={{ width: 46, height: 46, fontSize: 18 }}>{stu.name[0]}</span>
            <div>
              <div className="b" style={{ fontSize: 18 }}>{stu.name}</div>
              <div className="xs muted">{stu.className} · 学号 {stu.studentNo} · {stu.gender}</div>
            </div>
            {boarding && <ModeBadge mode={stu.mode} />}
            <span className="badge badge-accent">{stu.status === 'ENROLLED' ? '在读' : stu.status === 'SUSPENDED' ? '休学' : '转出'}</span>
            {stu.mobileAccess === 'HISTORY_READONLY' && <span className="badge badge-amber">家长移动端：保留历史，仅查看</span>}
          </div>
          <div className="row">
            {stu && canViewStudent(app.role, stu) && (
              <button className="btn btn-subtle btn-sm" onClick={() => ai.openAi({ scene: 3, context: { studentId: stu.id, className: stu.className }, contextLabel: `${stu.name} · 家长沟通提纲` })}>AI 家长沟通提纲</button>
            )}
            <button className="btn btn-subtle btn-sm" onClick={() => nav('/directory')}>返回名录</button>
          </div>
        </div>
      </div>

      <div className="profile-grid">
        <div className="glass biz-panel">
          <div className="b">基本信息</div>
          <div className="facts">
            <div className="fact"><span className="k">身份证</span><span className="v">{plainId || stu.idCardMasked}</span></div>
            {contactsOk ? (
              <>
                <div className="fact"><span className="k">监护人</span><span className="v">{stu.guardianName}（{stu.guardianRelation}）</span></div>
                <div className="fact"><span className="k">手机</span><span className="v">{plainPhone || stu.guardianPhoneMasked}</span></div>
              </>
            ) : (
              <div className="fact"><span className="k">学生联系人</span><span className="v muted">当前身份不可查看学生联系人</span></div>
            )}
            <div className="fact"><span className="k">生日</span><span className="v">{stu.birthday}</span></div>
          </div>
          {decryptOk ? (
            <div className="row">
              <button className="btn btn-subtle btn-sm" onClick={() => void reveal('phone')}>解密手机 10 秒</button>
              <button className="btn btn-subtle btn-sm" onClick={() => void reveal('idCard')}>解密身份证 10 秒</button>
            </div>
          ) : <div className="xs muted">当前角色仅可查看脱敏信息{stu.status !== 'ENROLLED' ? '；休学/转出后原教师解密权已收回' : ''}</div>}

          {boarding && (
            <div className="stu-dorm">
              <div className="b sm">就读方式与宿舍</div>
              {stu.mode === '寄宿' && dorm ? (
                <>
                  <div className="between"><ModeBadge mode="寄宿" /><button className="xs accent-c b" onClick={() => nav('/directory?tab=dorms')}>查看该宿舍 ›</button></div>
                  <div className="grid3">
                    <div className="stat"><span className="v" style={{ fontSize: 15 }}>{dorm.building} {dorm.room}</span><span className="k">对应宿舍</span></div>
                    <div className="stat"><span className="v">{dorm.cap}</span><span className="k">宿舍可容纳</span></div>
                    <div className="stat"><span className="v accent-c">{mates.length}</span><span className="k">宿舍已入住</span></div>
                  </div>
                  <div className="xs muted">{dorm.floor} · {dorm.type} · 同宿舍学生：{mates.map((m) => m.name).join('、')}</div>
                </>
              ) : (
                <><ModeBadge mode="走读" /><div className="xs muted">走读（非寄宿），无对应宿舍。</div></>
              )}
            </div>
          )}
        </div>

        <div className="glass biz-panel">
          <div className="b">请假与晨检记录</div>
          <div className="grid3">
            <div className="stat"><span className="v">{stu.attendanceRate}%</span><span className="k">本学期出勤</span></div>
            <div className="stat"><span className="v">{stu.leaveCount30d}</span><span className="k">近30天请假</span></div>
            <div className="stat"><span className="v">{leaves.length}</span><span className="k">本学期假条</span></div>
          </div>
          <div className="zebra-list">
          {leaves.map((l) => (
            <div key={l.id} className="mini-row"><span>{l.studentName} · {l.type === 'SICK' ? '病假' : '事假'} · {l.startDate}</span><span className="badge badge-muted">{leaveStatusLabel(l.status, l.returned)}</span></div>
          ))}
          </div>
          {leaves.length === 0 && <div className="xs muted">暂无请假记录</div>}
          <div className="b" style={{ marginTop: 8 }}>成绩与成长报告</div>
          <div className="xs muted">成绩以百分位区间呈现，缺考/缓考不显示为 0 分。</div>
          <Link className="btn btn-primary btn-sm" to={`/reports/${stu.id}`} style={{ alignSelf: 'flex-start' }}>预览学期成长报告</Link>
          <div className="b" style={{ marginTop: 8 }}>学籍异动历史</div>
          <div className="zebra-list">
          {changes.map((c) => (
            <div key={c.id} className="mini-row"><span>{CHANGE_TYPE_LABEL[c.changeType]} · {c.effectiveDate}</span><span className="badge badge-warm">{APPROVAL_STATUS_LABEL[c.approvalStatus]}</span></div>
          ))}
          </div>
          {changes.length === 0 && <div className="xs muted">暂无异动流水</div>}
        </div>
      </div>
    </div>
  )
}
