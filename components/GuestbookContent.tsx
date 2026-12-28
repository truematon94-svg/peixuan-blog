'use client';

import { useEffect, useState, useRef } from 'react';
import { getMessages, addMessage, deleteMessage, toggleLike, getLikedMessageIds, Message } from '@/lib/data';
import { supabase, hasSupabase } from '@/lib/supabase';
import { useLanguage } from '@/lib/i18n';
import { formatDateCn } from '@/lib/render';
import BackButton from '@/components/BackButton';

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

// 常用 emoji 列表
// emoji 分组：默认折叠，展开显示全部
const EMOJI_GROUPS: { title: string; list: string[] }[] = [
  { title: '笑脸', list: ['😀', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😍', '🥰', '😘', '😋', '🤗', '🤔', '🤨', '😐', '😑', '😶', '🙄', '😏', '😌', '😴', '😪', '😷', '🤒', '🤕', '🥺', '😢', '😭', '😤', '😠', '😡', '🤯', '😱', '😳', '🥵', '🥶'] },
  { title: '手势', list: ['👍', '👎', '👌', '✌️', '🤞', '🤟', '🤘', '👏', '🙌', '👐', '🤲', '🙏', '💪', '🤝', '👊', '✊', '🤙', '🫶'] },
  { title: '爱心', list: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '💔', '❤️‍🔥', '💖', '💘', '💝', '💕', '💞', '💓'] },
  { title: '情绪', list: ['🔥', '💯', '✨', '⭐', '🌟', '💫', '⚡', '💥', '🎉', '🎊', '🎈', '🎁', '🏆', '🥇', '💡', '🌈', '☀️', '🌙', '☕', '🍀', '🌸', '🌺'] },
  { title: '动物', list: ['🐱', '🐶', '🐰', '🐻', '🐼', '🐨', '🦊', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🦄', '🐳', '🦋'] },
  { title: '食物', list: ['🍎', '🍓', '🍉', '🍇', '🍑', '🍊', '🍋', '🍰', '🎂', '🍦', '🍫', '🍬', '🍔', '🍟', '🍕', '🍜', '🍣', '🥤'] },
  { title: '符号', list: ['✅', '❌', '❓', '❗', '💬', '📌', '🔒', '🔑', '🎯', '📚', '✏️', '📖', '💻', '📱', '🚀', '🎵', '🎶', '💰'] },
];
const EMOJIS = EMOJI_GROUPS.flatMap((g) => g.list);
const EMOJI_PREVIEW_COUNT = 10; // 折叠时显示前 N 个

// 获取/生成访客标识（用于点赞去重，存 localStorage）
function getVisitorKey(): string {
  const KEY = 'gb_visitor_key';
  try {
    let k = localStorage.getItem(KEY);
    if (!k) {
      k = 'v_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
      localStorage.setItem(KEY, k);
    }
    return k;
  } catch {
    return 'v_' + Date.now().toString(36);
  }
}

// 防刷屏记录（存 localStorage，跨刷新保留）
function getFloodRecord(): { count: number; lastTime: number } {
  try {
    const raw = localStorage.getItem('gb_flood');
    if (raw) {
      const r = JSON.parse(raw);
      if (typeof r.count === 'number' && typeof r.lastTime === 'number') return r;
    }
  } catch {}
  return { count: 0, lastTime: 0 };
}
function setFloodRecord(r: { count: number; lastTime: number }) {
  try { localStorage.setItem('gb_flood', JSON.stringify(r)); } catch {}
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

  // 回复状态
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [replyName, setReplyName] = useState('');
  const [replyMsg, setReplyMsg] = useState('');
  const [replyPrivate, setReplyPrivate] = useState(false);
  const [replySubmitting, setReplySubmitting] = useState(false);

  // 排序 / 点赞 / emoji
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [likedIds, setLikedIds] = useState<number[]>([]);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [replyEmojiOpen, setReplyEmojiOpen] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const msgRef = useRef<HTMLTextAreaElement>(null);

  const AUTHOR_NAME = 'Peixuan Li';

  async function reload() {
    const m = await getMessages(loggedIn, sortOrder);
    setMessages(m);
  }

  useEffect(() => {
    setLoading(true);
    let authed = false;
    const visitorKey = getVisitorKey();
    if (hasSupabase && supabase) {
      supabase.auth.getUser().then(({ data }) => {
        authed = Boolean(data.user);
        setLoggedIn(authed);
        Promise.all([getMessages(authed, sortOrder), getLikedMessageIds(visitorKey)]).then(([m, ids]) => {
          setMessages(m);
          setLikedIds(ids);
          setLoading(false);
        });
      });
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 切换排序时重新加载
  useEffect(() => {
    if (loading) return;
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortOrder]);

  function checkFlood(): boolean {
    const r = getFloodRecord();
    const now = Date.now();
    // 10 秒间隔
    if (now - r.lastTime < 10000) {
      return false;
    }
    return true;
  }

  function onFloodBlocked() {
    const r = getFloodRecord();
    if (r.count >= 2) {
      // 连续 3 次（第 3 次触发）
      alert(t('检测到坏蛋在刷屏，你是想冲烂这个留言板吗 (╥﹏╥)', 'Hey, stop spamming — are you trying to flood the guestbook? (╥﹏╥)'));
      setFloodRecord({ count: 0, lastTime: Date.now() });
    } else {
      setFloodRecord({ count: r.count + 1, lastTime: r.lastTime });
      setNote(t('发送太快啦，休息一下再发吧～', 'Sending too fast — take a breath.'));
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    if (!checkFlood()) { onFloodBlocked(); return; }
    setSubmitting(true);
    const ok = await addMessage({
      name: name.trim(),
      contact: contact.trim(),
      message: message.trim(),
      private: isPrivate,
      is_author: loggedIn,
    });
    setSubmitting(false);
    if (ok) {
      setName(''); setContact(''); setMessage(''); setIsPrivate(false);
      // 记录成功发送
      setFloodRecord({ count: 0, lastTime: Date.now() });
      setNote(t('留言已提交，感谢！', 'Submitted, thanks!'));
      await reload();
    } else {
      setNote(t('留言功能需要配置 Supabase 数据库后才能使用。', 'Guestbook requires Supabase.'));
    }
  }

  async function onReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyMsg.trim() || replyTo == null) return;
    if (!loggedIn && !replyName.trim()) return;
    if (!checkFlood()) { onFloodBlocked(); return; }
    setReplySubmitting(true);
    const ok = await addMessage({
      name: loggedIn ? AUTHOR_NAME : replyName.trim(),
      contact: '',
      message: replyMsg.trim(),
      private: replyPrivate,
      parent_id: replyTo,
      is_author: loggedIn,
    });
    setReplySubmitting(false);
    if (ok) {
      setReplyName(''); setReplyMsg(''); setReplyPrivate(false); setReplyTo(null);
      setFloodRecord({ count: 0, lastTime: Date.now() });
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

  async function onLike(id: number) {
    const visitorKey = getVisitorKey();
    const res = await toggleLike(id, visitorKey);
    if (!res) return;
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, like_count: res.count } : m)));
    setLikedIds((prev) => (res.liked ? [...prev, id] : prev.filter((x) => x !== id)));
  }

  function insertEmoji(target: 'main' | 'reply', emoji: string) {
    if (target === 'main') {
      const ta = msgRef.current;
      if (ta) {
        const start = ta.selectionStart ?? message.length;
        const end = ta.selectionEnd ?? message.length;
        const next = message.slice(0, start) + emoji + message.slice(end);
        setMessage(next);
        requestAnimationFrame(() => { ta.focus(); ta.selectionStart = ta.selectionEnd = start + emoji.length; });
      } else {
        setMessage((p) => p + emoji);
      }
    }
  }

  // 构建评论树（带楼层号，按当前排序）
  function renderTree() {
    // 排序后的顶级留言
    let ordered = [...messages];
    const top = ordered.filter((m) => m.parent_id == null);
    const repliesOf = (id: number) => ordered.filter((m) => m.parent_id === id);

    // 楼层号：按时间正序编号（第 1 楼是最早的顶级留言）
    const topChrono = [...top].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    const floorMap = new Map<number, number>();
    topChrono.forEach((m, i) => floorMap.set(m.id, i + 1));

    function renderNode(m: Message, depth: number) {
      const replies = repliesOf(m.id);
      const canReply = !m.private || loggedIn;
      const isAuthor = Boolean(m.is_author);
      const floor = depth === 0 ? floorMap.get(m.id) : undefined;
      return (
        <div className="gb-item" key={m.id} style={depth > 0 ? { marginLeft: Math.min(depth * 24, 96) + 'px' } : undefined}>
          {depth > 0 ? <span className="gb-reply-arrow" /> : null}
          <div className={isAuthor ? 'ava gb-ava-author' : 'ava'}>{(m.name || '?').trim().charAt(0).toUpperCase()}</div>
          <div className="body">
            <div className="meta">
              <span className="who">{esc(m.name)}</span>
              {isAuthor ? <span className="gb-author-badge">{t('作者', 'Author')}</span> : null}
              {m.private ? <span className="gb-private-tag">{t('私密', 'Private')}</span> : null}
              <span className="time">{timeAgo(m.created_at, t)}</span>
              {floor ? <span className="gb-floor">#{floor}</span> : null}
            </div>
            <div className="txt">{esc(m.message)}</div>
            <div className="gb-actions">
              {canReply ? (
                <button className="gb-reply-btn" onClick={() => setReplyTo(replyTo === m.id ? null : m.id)}>
                  {replyTo === m.id ? t('取消回复', 'Cancel') : t('回复', 'Reply')}
                </button>
              ) : null}
              <button
                className={likedIds.includes(m.id) ? 'gb-like-btn liked' : 'gb-like-btn'}
                onClick={() => onLike(m.id)}
              >
                {likedIds.includes(m.id) ? '❤️' : '🤍'} {m.like_count > 0 ? m.like_count : ''}
              </button>
              {loggedIn ? (
                <button className="gb-del" onClick={() => onDelete(m.id)}>{t('删除', 'Delete')}</button>
              ) : null}
            </div>

            {replyTo === m.id ? (
              <form className="gb-reply-form" onSubmit={onReply}>
                {!loggedIn ? (
                  <input
                    type="text"
                    value={replyName}
                    onChange={(e) => setReplyName(e.target.value)}
                    placeholder={t('你的昵称', 'Your name')}
                    required
                  />
                ) : null}
                <textarea
                  value={replyMsg}
                  onChange={(e) => setReplyMsg(e.target.value)}
                  placeholder={t('回复 @' + m.name + '……', 'Reply to @' + m.name + '…')}
                  required
                />
                <EmojiPicker open={replyEmojiOpen} onToggle={() => setReplyEmojiOpen((v) => !v)} onPick={(em) => setReplyMsg((p) => p + em)} />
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
                  <input type="text" id="gb-name" ref={nameRef} value={name} onChange={(e) => setName(e.target.value)} placeholder={t('怎么称呼你', 'How should I call you')} required />
                </div>
                <div>
                  <label htmlFor="gb-contact">{t('联系方式（选填）', 'Contact (optional)')}</label>
                  <input type="text" id="gb-contact" value={contact} onChange={(e) => setContact(e.target.value)} placeholder={t('邮箱 / 微信 / 小红书', 'Email / WeChat / Xiaohongshu')} />
                </div>
              </div>
              <div>
                <label htmlFor="gb-msg">{t('留言', 'Message')}</label>
                <EmojiPicker open={emojiOpen} onToggle={() => setEmojiOpen((v) => !v)} onPick={(em) => insertEmoji('main', em)} />
                <textarea id="gb-msg" ref={msgRef} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t('说点什么……', 'Say something…')} required />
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
              <div className="gb-sort-bar">
                <span>{t('排序', 'Sort')}</span>
                <button className={sortOrder === 'desc' ? 'gb-sort-btn active' : 'gb-sort-btn'} onClick={() => setSortOrder('desc')}>{t('最新优先', 'Newest')}</button>
                <button className={sortOrder === 'asc' ? 'gb-sort-btn active' : 'gb-sort-btn'} onClick={() => setSortOrder('asc')}>{t('最早优先', 'Oldest')}</button>
              </div>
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
        <div style={{ marginTop: '16px' }}>
          <BackButton />
        </div>
      </div>
    </div>
  );
}

// emoji 选择器：默认折叠显示常用几个，点击「展开」显示全部分组
function EmojiPicker({ open, onToggle, onPick }: { open: boolean; onToggle: () => void; onPick: (emoji: string) => void }) {
  return (
    <div className="gb-emoji-picker">
      <div className="gb-emoji-bar">
        {open ? (
          // 展开：按分组展示全部
          EMOJI_GROUPS.map((g) => (
            <div className="gb-emoji-group" key={g.title}>
              <div className="gb-emoji-group-title">{g.title}</div>
              <div className="gb-emoji-grid">
                {g.list.map((em) => (
                  <button key={em} type="button" className="gb-emoji-btn" onClick={() => onPick(em)}>{em}</button>
                ))}
              </div>
            </div>
          ))
        ) : (
          // 折叠：只显示前几个 + 展开按钮
          <>
            {EMOJIS.slice(0, EMOJI_PREVIEW_COUNT).map((em) => (
              <button key={em} type="button" className="gb-emoji-btn" onClick={() => onPick(em)}>{em}</button>
            ))}
          </>
        )}
        <button type="button" className="gb-emoji-toggle" onClick={onToggle}>
          {open ? '收起 ▲' : '展开 ▼'}
        </button>
      </div>
    </div>
  );
}
