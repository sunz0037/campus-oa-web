import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageTabs, Panel } from '../components/ui/BizChrome'
import { WEEK_GRID } from '../mocks/ops'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import type { SwapRecord } from '../types'

export function TimetablePage() {
  const app = useApp()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'week'
  const [swaps, setSwaps] = useState<SwapRecord[]>([])
  useEffect(() => { void localApi.listSwaps().then(setSwaps) }, [])

  return (
    <div className="page-body">
      <PageTabs tabs={[['week', '我的课表'], ['school', '全校课表'], ['swap', '调代课申请与台账'], ['hours', '课时统计']]} value={tab} onChange={(id) => setParams({ tab: id })} />
      {(tab === 'week' || tab === 'school') && (
        <Panel title={tab === 'week' ? '本周课表 · 第 17 教学周' : '全校课表总览'} extra={<span className="xs muted">已叠加调代课与调休</span>}>
          <div className="week-grid">
            <div className="week-cell head">节次</div>
            {WEEK_GRID.map((d) => <div key={d.weekday} className="week-cell head">{d.weekday}</div>)}
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={{ display: 'contents' }}>
                <div className="week-cell head">第 {i + 1} 节</div>
                {WEEK_GRID.map((d) => <div key={d.weekday + i} className="week-cell">{tab === 'school' ? `${d.slots[i]} · 巡课` : d.slots[i]}</div>)}
              </div>
            ))}
          </div>
        </Panel>
      )}
      {tab === 'swap' && (
        <Panel title="调代课台账" extra={(app.role === 'TEACHER' || app.role === 'ACADEMIC_ADMIN' || app.role === 'SYS_ADMIN') ? <button className="btn btn-primary btn-sm" disabled={app.archived} onClick={() => app.toast('已发起调代课申请（本地模拟）')}>发起申请</button> : undefined}>
          <div className="biz-scroll">
            <table className="biz-table">
              <thead><tr><th>类型</th><th>摘要</th><th>申请人</th><th>日期</th><th>状态</th><th>操作</th></tr></thead>
              <tbody>
                {swaps.map((s) => (
                  <tr key={s.id}>
                    <td>{s.type === 'SWAP' ? '调课' : '代课'}</td>
                    <td>{s.summary}</td>
                    <td>{s.applicant}</td>
                    <td>{s.date}</td>
                    <td>{s.status}</td>
                    <td>
                      {(app.role === 'SUBJECT_LEAD' || app.role === 'ACADEMIC_ADMIN' || app.role === 'SYS_ADMIN') && s.status !== '已生效' && (
                        <button className="btn btn-primary btn-sm" disabled={app.archived} onClick={() => void localApi.confirmSwap(s.id, '已生效').then(setSwaps).then(() => app.toast('已审批生效'))}>审批通过</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
      {tab === 'hours' && (
        <Panel title="授课履历与课时统计">
          <div className="grid4">
            <div className="stat"><span className="v">42</span><span className="k">正课</span></div>
            <div className="stat"><span className="v warm-c">4</span><span className="k">代课</span></div>
            <div className="stat"><span className="v">2</span><span className="k">被代</span></div>
            <div className="stat"><span className="v accent-c">44</span><span className="k">净课时</span></div>
          </div>
          <div className="biz-scroll">
            <table className="biz-table">
              <thead><tr><th>日期</th><th>节次</th><th>班级</th><th>章节</th><th>类型</th></tr></thead>
              <tbody>
                <tr><td>12-18</td><td>第 1 节</td><td>高二(3)班</td><td>第 5 单元作文讲评</td><td>正课</td></tr>
                <tr><td>12-18</td><td>第 4 节</td><td>高二(3)班</td><td>代陈老师</td><td>代课</td></tr>
                <tr><td>12-17</td><td>第 2 节</td><td>高二(5)班</td><td>文言文复习</td><td>正课</td></tr>
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  )
}
