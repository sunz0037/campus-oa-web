import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageTabs, Panel } from '../components/ui/BizChrome'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import type { DocItem } from '../types'
import { DOC_STATUS_LABEL } from '../utils/labels'

export function DocumentsPage() {
  const app = useApp()
  const nav = useNavigate()
  const [tab, setTab] = useState<'PENDING' | 'PROCESSED' | 'INITIATED'>('PENDING')
  const [docs, setDocs] = useState<DocItem[]>([])
  const [current, setCurrent] = useState<DocItem | null>(null)
  const reload = () => { void localApi.listDocs(app.role).then(setDocs) }
  useEffect(() => { reload() }, [app.role])
  const list = docs.filter((d) => tab === 'INITIATED' ? d.who.includes(app.role === 'TEACHER' ? '林' : '') || d.tab === 'PENDING' : d.tab === tab || (tab === 'PENDING' && d.status === 'PENDING'))

  return (
    <div className="page-body">
      <PageTabs tabs={[['PENDING', '待我处理'], ['PROCESSED', '我已办理'], ['INITIATED', '我发起的']]} value={tab} onChange={(id) => setTab(id as typeof tab)} />
      <Panel title="公文流转台账">
        <div className="biz-scroll">
          <table className="biz-table">
            <thead><tr><th>单号</th><th>类型</th><th>标题</th><th>申请人</th><th>状态</th><th>操作</th></tr></thead>
            <tbody>
              {(tab === 'PENDING' ? docs.filter((d) => d.status === 'PENDING') : tab === 'PROCESSED' ? docs.filter((d) => d.status !== 'PENDING') : docs.slice(0, 3)).map((d) => (
                <tr key={d.id}>
                  <td className="mono">{d.code}</td>
                  <td>{d.tag}</td>
                  <td>{d.title}</td>
                  <td>{d.who}</td>
                  <td><span className={`badge ${d.status === 'PENDING' ? 'badge-warm' : d.status === 'APPROVED' ? 'badge-accent' : 'badge-danger'}`}>{DOC_STATUS_LABEL[d.status]}</span></td>
                  <td><button className="btn btn-subtle btn-sm" onClick={() => setCurrent(d)}>处理</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      {current && (
        <div className="drawer-mask open" onClick={() => setCurrent(null)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="between"><b>{current.title}</b><button className="btn btn-subtle btn-sm" onClick={() => setCurrent(null)}>关闭</button></div>
            <div className="xs muted">{current.code} · {current.flow}</div>
            <p>{current.desc}</p>
            {current.studentId && <button className="link-stu" onClick={() => nav(`/students/${current.studentId}`)}>打开 {current.studentName} 360° 档案</button>}
            {current.status === 'PENDING' && (
              <div className="row">
                <button className="btn btn-primary" disabled={app.archived} onClick={() => void localApi.actDoc(current.id, 'APPROVE', app.role).then(() => { app.toast('已同意'); setCurrent(null); reload() })}>盖章同意</button>
                <button className="btn btn-subtle" disabled={app.archived} onClick={() => void localApi.actDoc(current.id, 'REJECT', app.role).then(() => { app.toast('已退回'); setCurrent(null); reload() })}>退回</button>
              </div>
            )}
          </div>
        </div>
      )}
      <span hidden>{list.length}</span>
    </div>
  )
}
