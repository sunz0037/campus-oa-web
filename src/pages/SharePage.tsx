import { useEffect, useState } from 'react'
import { PageTabs, Panel } from '../components/ui/BizChrome'
import { localApi } from '../services/localApi'
import { useApp } from '../store/AppContext'
import type { ShareCard } from '../types'
import { SHARE_CARD_TYPE_LABEL, SHARE_STATUS_LABEL, SHARE_VISIBILITY_LABEL } from '../utils/labels'

export function SharePage() {
  const app = useApp()
  const [tab, setTab] = useState('list')
  const [cards, setCards] = useState<ShareCard[]>([])
  const [token, setToken] = useState('priv_growth_li_xiang_token_x7k2')
  const [name, setName] = useState('李想')
  const [last4, setLast4] = useState('8877')
  const [verifyMsg, setVerifyMsg] = useState('')
  const reload = () => { void localApi.listShares().then(setCards) }
  useEffect(() => { reload() }, [])

  return (
    <div className="page-body">
      <PageTabs tabs={[['list', '分享记录'], ['create', '新建卡片'], ['verify', '私密卡核验演示']]} value={tab} onChange={setTab} />
      {tab === 'list' && (
        <Panel title="公开群发卡与私密个人卡">
          <div className="zebra-list">
          {cards.map((c) => (
            <div key={c.id} className="occ-card">
              <div style={{ flex: 1 }}>
                <div className="b">{c.title}</div>
                <div className="xs muted">{SHARE_VISIBILITY_LABEL[c.visibility]} · {SHARE_CARD_TYPE_LABEL[c.cardType] ?? c.cardType} · 签收 {c.ackCount}/{c.totalTargets} · 到期 {c.expiresAt}</div>
              </div>
              <span className={`badge ${c.status === 'ACTIVE' ? 'badge-accent' : 'badge-muted'}`}>{SHARE_STATUS_LABEL[c.status]}</span>
              {c.status === 'ACTIVE' && <button className="btn btn-subtle btn-sm" onClick={() => void localApi.revokeShare(c.id).then(setCards).then(() => app.toast('已撤回，H5 链接立即失效'))}>撤回</button>}
            </div>
          ))}
          </div>
        </Panel>
      )}
      {tab === 'create' && (
        <Panel title="创建分享卡片">
          <div className="xs muted">公开卡禁止携带学生名单与手机号；私密卡默认 7 天、最长 30 天。</div>
          <button className="btn btn-primary" onClick={() => void localApi.createShare({ title: '高二期末假期安排', cardType: 'CALENDAR', visibility: 'PUBLIC', expiresAt: '2027-01-30', totalTargets: 45, token: `pub_${Date.now()}` }).then(() => { app.toast('公开卡已生成'); reload(); setTab('list') })}>生成公开假期安排卡</button>
          <button className="btn btn-subtle" onClick={() => void localApi.createShare({ title: '王梓涵 · 个人成绩单', cardType: 'SCORE', visibility: 'PRIVATE', expiresAt: '2026-12-29', totalTargets: 1, studentName: '王梓涵', token: `priv_${Date.now()}` }).then(() => { app.toast('私密卡已生成'); reload(); setTab('list') })}>生成私密成绩单</button>
        </Panel>
      )}
      {tab === 'verify' && (
        <Panel title="私密卡片两步核验演示">
          <div className="xs muted">第一步仅返回需核验提示；第二步提交学生姓名 + 监护人手机后 4 位。李想后 4 位为 8877。</div>
          <input className="field" value={token} onChange={(e) => setToken(e.target.value)} />
          <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="学生姓名" />
          <input className="field" value={last4} onChange={(e) => setLast4(e.target.value)} placeholder="手机后 4 位" />
          <button className="btn btn-primary" onClick={() => void localApi.verifyPrivateShare(token, name, last4).then((r) => setVerifyMsg(r.summary)).catch((e: Error) => setVerifyMsg(e.message))}>提交核验</button>
          {verifyMsg && <div className="tile">{verifyMsg}</div>}
        </Panel>
      )}
    </div>
  )
}
