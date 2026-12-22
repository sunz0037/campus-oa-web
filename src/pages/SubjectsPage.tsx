import { SUBJECT_MATRIX, TEACHING_GROUPS } from '../mocks/ops'
import { Panel } from '../components/ui/BizChrome'
import { useApp } from '../store/AppContext'

export function SubjectsPage() {
  const app = useApp()
  return (
    <div className="page-body">
      <Panel title="学科教研组织" extra={(app.role === 'SUBJECT_LEAD' || app.role === 'ACADEMIC_ADMIN' || app.role === 'SYS_ADMIN') ? <button className="btn btn-subtle btn-sm" onClick={() => app.toast('已保存教研组说明（本地模拟）')}>维护本学科组织</button> : undefined}>
        <div className="zebra-list">
        {TEACHING_GROUPS.map((g) => (
          <div key={g.name} className="mini-row"><span><b>{g.name}</b> · 组长 {g.lead} · {g.members} 人</span><span className="xs muted">{g.progress}</span></div>
        ))}
        </div>
      </Panel>
      <Panel title="年级基准学科矩阵">
        <div className="biz-scroll">
          <table className="biz-table">
            <thead><tr><th>年级</th><th>开设学科</th></tr></thead>
            <tbody>{SUBJECT_MATRIX.map((r) => <tr key={r.grade}><td>{r.grade}</td><td>{r.subjects.join('、')}</td></tr>)}</tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
