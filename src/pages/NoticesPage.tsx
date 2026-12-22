import { useEffect, useState } from 'react'
import { Panel } from '../components/ui/BizChrome'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import type { NoticeItem } from '../types'

export function NoticesPage() {
  const app = useApp()
  const [list, setList] = useState<NoticeItem[]>([])
  const [cur, setCur] = useState<NoticeItem | null>(null)
  useEffect(() => { void localApi.listNotices().then(setList) }, [])
  return (
    <div className="page-body">
      <Panel title="校务通知列表">
        <div className="zebra-list">
        {list.map((n) => (
          <button key={n.id} className="mini-row" style={{ width: '100%', textAlign: 'left' }} onClick={() => setCur(n)}>
            <span className="li-main"><span className={`badge ${n.tag === '置顶' ? 'badge-warm' : 'badge-muted'}`}>{n.tag}</span><span className={n.unread ? 'b' : ''}>{n.title}</span></span>
            <span className="xs muted">{n.time} · {n.acked ? '已签收' : '未签收'}</span>
          </button>
        ))}
        </div>
      </Panel>
      {cur && (
        <Panel title={cur.title} extra={<button className="btn btn-primary btn-sm" onClick={() => void localApi.ackNotice(cur.id).then((next) => { setList(next); setCur({ ...cur, acked: true, unread: false }); app.toast('已签收') })}>签收</button>}>
          <p style={{ lineHeight: 1.6 }}>{cur.content}</p>
        </Panel>
      )}
    </div>
  )
}
