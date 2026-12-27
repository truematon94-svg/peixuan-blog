'use client';

import { useEffect, useState } from 'react';
import { getMessages, addMessage, deleteMessage, Message } from '@/lib/data';
import { supabase, hasSupabase } from '@/lib/supabase';
import { useLanguage } from '@/lib/i18n';
import { formatDateCn } from '@/lib/render';

function esc(s: string) {
  return String(s || '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string)
  );
}

function timeAgo(iso: string, t: (zh: string, en: string) => string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const diff = Date.now() - d.getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return t('刚刚', 'just now');
  if (min < 60) return t(`${min} 分钟前`, `${min} min ago`);
  const hr = Math.floor(min / 60);
  if (hr < 24) return t(`${hr} 小时前`, `${hr} h ago`);
  const day = Math.floor(hr / 24);
  if (day < 7) return t(`${day} 天前`, `${day} d ago`);
  return formatDateCn(iso);
}

export default function GuestbookContent() {
  const [lang, t] = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [note, setNote] = useState('');

  // 回复状态：replyTo = 正在回复的留言 id；replying = 回复框是否展开
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [replyName, setReplyName] = useState('');
  const [replyMsg, setReplyMsg] = useState('');
  const [replyPrivate, setReplyPrivate] = useState(false);
  const [replySubmitting, setReplySubmitting] = useState(false);

  async function reload() {
    const m = await getMessages(loggedIn);
    setMessages(m);
  }

  useEffect(() => {
    setLoading(true);
    let authed = false;
    if (hasSupabase && supabase) {
      supabase.auth.getUser().then(({ data }) => {
        authed = Boolean(data.user);
        setLoggedIn(authed);
        getMessages(authed).then((m) => { setMessages(m); setLoading(false); });
      });
    } else {
      setLoading(false);
    }
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSubmitting(true);
    const ok = await addMessage({ name: name.trim(), contact: contact.trim(), message: message.trim(), private: isPrivate });
    setSubmitting(false);
    if (ok) {
      setName(''); setContact(''); setMessage(''); setIsPrivate(false);
      setNote(t('留言已提交，感谢！', 'Submitted, thanks!'));
      await reload();
    } else {
      setNote(t('留言功能需要配置 Supabase 数据库后才能使用。', 'Guestbook requires Supabase.'));
    }
  }

  async function onReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyName.trim() || !replyMsg.trim() || replyTo == null) return;
    setReplySubmitting(true);
    const ok = await addMessage({ name: replyName.trim(), contact: '', message: replyMsg.trim(), private: replyPrivate, parent_id: replyTo });
    setReplySubmitting(false);
    if (ok) {
      setReplyName(''); setReplyMsg(''); setReplyPrivate(false); setReplyTo(null);
      await reload();
    } else {
      setNote(t('回复失败，请稍后重试。', 'Reply failed, try again.'));
    }
  }

  async function onDelete(id: number) {
    if (!window.confirm(t('确定删除这条留言？', 'Delete this message?'))) return;
    const ok = await deleteMessage(id);
    if (ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setNote(t('已删除该留言。', 'Deleted.'));
    } else {
      setNote(t('删除失败，请稍后重试。', 'Delete failed, try again.'));
    }
  }

  // 构建评论树：顶级留言 + 各自回复
  function renderTree() {
    const top = messages.filter((m) => m.parent_id == null);
    const repliesOf = (id: number) => messages.filter((m) => m.parent_id === id);

    function renderNode(m: Message, depth: number) {
      const replies = repliesOf(m.id);
      const canReply = !m.private || loggedIn; // 私密留言普通访客不能回复
      return (
        <div className="gb-item" key={m.id} style={depth > 0 ? { marginLeft: Math.min(depth * 24, 96) + 'px' } : undefined}>
          {depth > 0 ? <span className="gb-reply-arrow" /> : null}
          <div className="ava">{(m.name || '?').trim().charAt(0).toUpperCase()}</div>
          <div className="body">
            <div className="meta">
              <span className="who">{esc(m.name)}</span>
              {m.private ? <span className="gb-private-tag">{t('私密', 'Private')}</span> : null}
              <span className="time">{timeAgo(m.created_at, t)}</span>
            </div>
            <div className="txt">{esc(m.message)}</div>
            <div className="gb-actions">
              {canReply ? (
                <button className="gb-reply-btn" onClick={() => setReplyTo(replyTo === m.id ? null : m.id)}>
                  {replyTo === m.id ? t('取消回复', 'Cancel') : t('回复', 'Reply')}
                </button>
              ) : null}
              {loggedIn ? (
                <button className="gb-del" onClick={() => onDelete(m.id)}>{t('删除', 'Delete')}</button>
              ) : null}
            </div>

            {replyTo === m.id ? (
              <form className="gb-reply-form" onSubmit={onReply}>
                <input
                  type="text"
                  value={replyName}
                  onChange={(e) => setReplyName(e.target.value)}
                  placeholder={t('你的昵称', 'Your name')}
                  required
                />
                <textarea
                  value={replyMsg}
                  onChange={(e) => setReplyMsg(e.target.value)}
                  placeholder={t('回复 @' + m.name + '……', 'Reply to @' + m.name + '…')}
                  required
                />
                <label className="gb-private-opt">
                  <input type="checkbox" checked={replyPrivate} onChange={(e) => setReplyPrivate(e.target.checked)} />
                  {t('仅博主可见', 'Only visible to the author')}
                </label>
                <div className="gb-reply-form-actions">
                  <button type="submit" className="gb-submit" disabled={replySubmitting}>
                    {replySubmitting ? t('提交中…', 'Sending…') : t('回复', 'Reply')}
                  </button>
                </div>
              </form>
            ) : null}

            {replies.length ? (
              <div className="gb-replies">{replies.map((r) => renderNode(r, depth + 1))}</div>
            ) : null}
          </div>
        </div>
      );
    }

    return top.map((m) => renderNode(m, 0));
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
                <label className="gb-private-opt">
                  <input type="checkbox" checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} />
                  {t('仅博主可见', 'Only visible to the author')}
                </label>
                <button type="submit" className="gb-submit" disabled={submitting}>{submitting ? t('提交中…', 'Submitting…') : t('发送留言', 'Send')}</button>
              </div>
              {note ? <div className="gb-note" style={{ color: 'var(--accent)' }}>{note}</div> : null}
            </form>

            <div className="gb-list">
              {loading ? (
                <div className="gb-note" style={{ padding: '16px 0' }}>{t('加载中…', 'Loading…')}</div>
              ) : messages.length ? (
                renderTree()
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
