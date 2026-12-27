'use client';

import { useEffect, useState } from 'react';
import { getMessages, addMessage, deleteMessage } from '@/lib/data';
import { supabase, hasSupabase } from '@/lib/supabase';

type Msg = { id: number; name: string; contact: string; message: string; created_at: string };

function esc(s: string) {
  return String(s || '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string)
  );
}

export default function GuestbookContent() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    getMessages().then((m) => { setMessages(m); setLoading(false); });
    if (hasSupabase && supabase) {
      supabase.auth.getUser().then(({ data }) => setLoggedIn(Boolean(data.user)));
    }
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSubmitting(true);
    const ok = await addMessage({ name: name.trim(), contact: contact.trim(), message: message.trim() });
    setSubmitting(false);
    if (ok) {
      setName(''); setContact(''); setMessage('');
      setNote('留言已提交，感谢！');
      const m = await getMessages();
      setMessages(m);
    } else {
      setNote('留言功能需要配置 Supabase 数据库后才能使用。');
    }
  }

  async function onDelete(id: number) {
    if (!window.confirm('确定删除这条留言？')) return;
    const ok = await deleteMessage(id);
    if (ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setNote('已删除该留言。');
    } else {
      setNote('删除失败，请稍后重试。');
    }
  }

  return (
    <div className="page">
      <div className="page-inner">
        <div className="page-head">
          <span className="path-badge">/guestbook</span>
          <h1>留言板</h1>
        </div>

        <div className="gb-layout">
          <div className="gb-box">
            <div className="icon">💬</div>
            <h2>找我聊</h2>
            <p>关于数学、量化、或者任何有趣的事，都欢迎来信。</p>
            <div className="contact">
              <a href="mailto:truematon94@126.com">📧 邮箱</a>
              <a href="https://github.com/truematon94-svg" target="_blank" rel="noopener">🐙 GitHub</a>
              <a href="https://www.xiaohongshu.com/user/profile/60bb880a000000002002b824" target="_blank" rel="noopener">📕 小红书</a>
            </div>
          </div>

          <div className="gb-form-card">
            <h2>在线留言</h2>
            <div className="hint">写下你想说的话，我会收到并回复。</div>
            <form className="gb-form" onSubmit={onSubmit}>
              <div className="row">
                <div>
                  <label htmlFor="gb-name">昵称</label>
                  <input type="text" id="gb-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="怎么称呼你" required />
                </div>
                <div>
                  <label htmlFor="gb-contact">联系方式（选填）</label>
                  <input type="text" id="gb-contact" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="邮箱 / 微信 / 小红书" />
                </div>
              </div>
              <div>
                <label htmlFor="gb-msg">留言</label>
                <textarea id="gb-msg" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="说点什么……" required />
              </div>
              <div className="actions">
                <button type="submit" className="gb-submit" disabled={submitting}>{submitting ? '提交中…' : '发送留言'}</button>
                <span className="gb-note">提交即表示你同意公开显示这条留言。</span>
              </div>
              {note ? <div className="gb-note" style={{ color: 'var(--accent)' }}>{note}</div> : null}
            </form>

            <div className="gb-list">
              {loading ? (
                <div className="gb-note" style={{ padding: '16px 0' }}>加载中…</div>
              ) : messages.length ? (
                messages.map((m) => (
                  <div className="gb-item" key={m.id}>
                    <div className="ava">{(m.name || '?').trim().charAt(0).toUpperCase()}</div>
                    <div className="body">
                      <div className="meta"><span className="who">{esc(m.name)}</span><span>{esc(m.created_at)}</span></div>
                      <div className="txt">{esc(m.message)}</div>
                    </div>
                    {loggedIn ? (
                      <button className="gb-del" onClick={() => onDelete(m.id)} title="删除留言">删除</button>
                    ) : null}
                  </div>
                ))
              ) : (
                <div className="gb-note" style={{ padding: '16px 0' }}>还没有留言，来做第一个吧。</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
