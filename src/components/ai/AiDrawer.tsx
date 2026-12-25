import { useEffect, useMemo, useState } from 'react'
import { answerQuestion, promptFor, roleScopeBadge, scenesForRole, SCENE_PROMPTS, type AiAnswer, type AiScene } from '../../ai/campusAi'
import { localApi } from '../../services/localApi'
import { useAi } from '../../store/AiContext'
import { useApp } from '../../store/AppContext'

interface Turn {
  id: number
  question: string
  contextLabel?: string
  answer?: AiAnswer
  loading?: boolean
  degraded?: boolean
}

export function AiDrawer() {
  const app = useApp()
  const ai = useAi()
  const [input, setInput] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  const [drafts, setDrafts] = useState<Record<number, string>>({})
  const chips = useMemo(() => SCENE_PROMPTS.filter((item) => scenesForRole(app.role).includes(item.scene)), [app.role])

  const run = (question: string, scene?: AiScene, contextLabel?: string) => {
    const id = Date.now()
    setTurns((prev) => [...prev, { id, question, contextLabel, loading: true }])
    void localApi.recordAiAudit(app.role, question, scene ? `场景 ${scene}` : '自由提问', !ai.online)
    window.setTimeout(() => {
      if (!ai.online) {
        setTurns((prev) => prev.map((turn) => (turn.id === id ? { ...turn, loading: false, degraded: true } : turn)))
        return
      }
      const answer = answerQuestion(app.role, question, ai.launch?.context ?? {}, scene)
      setTurns((prev) => prev.map((turn) => (turn.id === id ? { ...turn, loading: false, answer } : turn)))
      if (answer.draft) setDrafts((prev) => ({ ...prev, [id]: answer.draft ?? '' }))
    }, 420)
  }

  useEffect(() => {
    if (!ai.open) return
    setTurns([])
    setInput('')
    if (ai.launch?.prompt || ai.launch?.scene) {
      const scene = ai.launch.scene
      const question = ai.launch.prompt || (scene ? promptFor(app.role, scene) : '')
      if (question) run(question, scene, ai.launch.contextLabel)
    }
    // launch changes only when a page button opens the drawer
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ai.open, ai.launch])

  useEffect(() => {
    if (!ai.open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') ai.closeAi() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [ai])

  if (!ai.open) return null

  const copyReport = async (answer: AiAnswer) => {
    const text = [answer.title, ...answer.metrics.map((item) => `${item.label} ${item.value}`), ...answer.points].join('\n')
    try { await navigator.clipboard.writeText(text) } catch { /* clipboard may be unavailable */ }
    app.toast('报告已复制')
  }

  return (
    <div className="ai-mask" onClick={() => ai.closeAi()}>
      <aside className="ai-drawer" onClick={(e) => e.stopPropagation()}>
        <header className="ai-head">
          <div>
            <div className="b">校园 AI 助手</div>
            <div className="ai-badges">
              <span className="badge badge-accent">{roleScopeBadge(app.role)}</span>
              <button type="button" className={`ai-pill ${ai.online ? 'on' : 'off'}`} onClick={() => ai.setOnline(!ai.online)}>
                {ai.online ? '本地模型 · 校内推理（在线）' : '本地推理节点暂不可用'}
              </button>
            </div>
          </div>
          <button className="btn btn-subtle btn-sm" onClick={() => ai.closeAi()}>关闭</button>
        </header>
        {!ai.online && <div className="ai-degraded">本地推理节点暂不可用。OA 其他功能不受影响，请稍后再试。</div>}
        <div className="ai-body">
          {turns.length === 0 && <div className="xs muted">选择快捷提问，或直接输入要查询的内容。回答中的数字由本地成绩与晨检数据计算。</div>}
          {turns.map((turn) => (
            <div key={turn.id} className="ai-turn">
              <div className="ai-q">{turn.question}</div>
              {turn.contextLabel && <div className="xs muted">当前：{turn.contextLabel}</div>}
              {turn.loading && <div className="ai-stream">正在按当前权限整理本地数据…</div>}
              {turn.degraded && <div className="ai-card"><b>本地推理节点暂不可用</b><p>晨检、课表、成绩和通知仍可正常使用。</p></div>}
              {turn.answer && (
                <div className={`ai-card ${turn.answer.refused ? 'refused' : ''}`}>
                  <div className="b">{turn.answer.title}</div>
                  {turn.answer.metrics.length > 0 && (
                    <div className="ai-metrics">
                      {turn.answer.metrics.map((item) => <div key={item.label}><span className="xs muted">{item.label}</span><b>{item.value}</b></div>)}
                    </div>
                  )}
                  {turn.answer.rows.length > 0 && (
                    <table className="biz-table">
                      <thead><tr>{turn.answer.columns.map((col) => <th key={col}>{col}</th>)}</tr></thead>
                      <tbody>{turn.answer.rows.map((row) => <tr key={row.join('-')}>{row.map((cell, index) => <td key={`${cell}-${index}`}>{cell}</td>)}</tr>)}</tbody>
                    </table>
                  )}
                  <ul>{turn.answer.points.map((point) => <li key={point}>{point}</li>)}</ul>
                  <div className="xs muted">{turn.answer.scope}</div>
                  {!turn.answer.refused && (
                    <div className="row wrap-gap">
                      <button className="btn btn-subtle btn-sm" onClick={() => void copyReport(turn.answer!)}>复制报告</button>
                    </div>
                  )}
                  {turn.answer.draft && (
                    <div className="ai-draft">
                      <textarea className="field" rows={3} value={drafts[turn.id] ?? turn.answer.draft} disabled={app.archived} onChange={(e) => setDrafts((prev) => ({ ...prev, [turn.id]: e.target.value }))} />
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={app.archived || ai.sentNotices.includes(turn.answer.noticeId ?? '')}
                        onClick={() => {
                          if (!turn.answer?.noticeId) return
                          ai.markSent(turn.answer.noticeId)
                          app.toast('提醒已确认发送（模拟）')
                        }}
                      >
                        {ai.sentNotices.includes(turn.answer.noticeId ?? '') ? '已确认发送' : '确认发送'}
                      </button>
                      {app.archived && <span className="xs muted">历史学期只读，不能发送提醒</span>}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="ai-chips">
          {chips.map((chip) => (
            <button key={chip.scene} className="chip-btn" onClick={() => run(promptFor(app.role, chip.scene), chip.scene)}>{chip.label}</button>
          ))}
        </div>
        <form className="ai-input" onSubmit={(e) => { e.preventDefault(); if (!input.trim()) return; run(input.trim()); setInput('') }}>
          <input className="field" value={input} onChange={(e) => setInput(e.target.value)} placeholder="例如：诊断高二(3)班语文成绩" />
          <button className="btn btn-primary btn-sm" type="submit">发送</button>
        </form>
      </aside>
    </div>
  )
}
