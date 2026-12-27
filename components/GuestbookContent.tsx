'use client';

import { useEffect, useState } from 'react';
import { getMessages, addMessage, deleteMessage } from '@/lib/data';
import { supabase, hasSupabase } from '@/lib/supabase';
import { useLanguage } from '@/lib/i18n';

type Msg = { id: number; name: string; contact: string; message: string; created_at: string };

function esc(s: string) {
  return String(s || '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string)
  );
}

export default function GuestbookContent() {
  const [lang, t] = useLanguage();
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
          <h1>{t('留言板', 'Guestbook')}</h1>
        </div>

        <div className="gb-layout">
          <div className="gb-box">
            <div className="icon">💬</div>
            <h2>{t('找我聊', 'Say hi')}</h2>
            <p>{t('关于数学、量化、或者任何有趣的事，都欢迎来信。', 'About maths, quant, or anything interesting — feel free to reach out.')}</p>
            <div className="contact">
              <a href="mailto:truematon94@126.com">{t('📧 邮箱', '📧 Email')}</a>
              <a href="https://github.com/truematon94-svg" target="_blank" rel="noopener">🐙 GitHub</a>
              <a href="https://www.xiaohongshu.com/user/profile/60bb880a000000002002b824" target="_blank" rel="noopener">{t('📕 小红书', '📕 Xiaohongshu')}</a>
            </div>
          </div>

          <div className="gb-form-card">
            <h2>{t('在线留言', 'Leave a message')}</h2>
            <div className="hint">{t('写下你想说的话，我会收到并回复。', 'Write something down — I will read and reply.')}</div>
            <form className="gb-form" onSubmit={onSubmit}>
              <div className="row">
                <div>
                  <label htmlFor="gb-name">{t('昵称', 'Name')}</label>
                  <input type="text" id="gb-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('怎么称呼你', 'How should I call you')} required />
                </div>
                <div>
                  <label htmlFor="gb-contact">{t('联系方式（选填）', 'Contact (optional)')}</label>
                  <input type="text" id="gb-contact" value={contact} onChange={(e) => setContact(e.target.value)} placeholder={t('邮箱 / 微信 / 小红书', 'Email / WeChat / Xiaohongshu')} />
                </div>
              </div>
              <div>
                <label htmlFor="gb-msg">{t('留言', 'Message')}</label>
                <textarea id="gb-msg" value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t('说点什么……', 'Say something…')} required />
              </div>
              <div className="actions">
                <button type="submit" className="gb-submit" disabled={submitting}>{submitting ? t('提交中…', 'Submitting…') : t('发送留言', 'Send')}</button>
                <span className="gb-note">{t('提交即表示你同意公开显示这条留言。', 'By submitting you agree to make this message public.')}</span>
              </div>
              {note ? <div className="gb-note" style={{ color: 'var(--accent)' }}>{note}</div> : null}
            </form>

            <div className="gb-list">
              {loading ? (
                <div className="gb-note" style={{ padding: '16px 0' }}>{t('加载中…', 'Loading…')}</div>
              ) : messages.length ? (
                messages.map((m) => (
                  <div className="gb-item" key={m.id}>
                    <div className="ava">{(m.name || '?').trim().charAt(0).toUpperCase()}</div>
                    <div className="body">
                      <div className="meta"><span className="who">{esc(m.name)}</span><span>{esc(m.created_at)}</span></div>
                      <div className="txt">{esc(m.message)}</div>
                    </div>
                    {loggedIn ? (
                      <button className="gb-del" onClick={() => onDelete(m.id)} title={t('删除留言', 'Delete')}>{t('删除', 'Delete')}</button>
                    ) : null}
                  </div>
                ))
              ) : (
                <div className="gb-note" style={{ padding: '16px 0' }}>{t('还没有留言，来做第一个吧。', 'No messages yet — be the first.')}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
