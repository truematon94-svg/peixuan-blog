'use client';

import { useEffect, useState } from 'react';
import { getFriendLinks, addFriendLink } from '@/lib/data';
import type { FriendLink } from '@/lib/data';
import BackButton from '@/components/BackButton';

export default function Friends() {
  const [links, setLinks] = useState<FriendLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', url: '', descr: '', avatar: '' });
  const [submitting, setSubmitting] = useState(false);
  const [note, setNote] = useState('');
  const [applyOpen, setApplyOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const data = await getFriendLinks(true);
      setLinks(data);
      setLoading(false);
    })();
  }, []);

  function set(f: string, v: string) { setForm((s) => ({ ...s, [f]: v })); }

  async function submit() {
    if (!form.name.trim() || !form.url.trim()) { setNote('请至少填写站名和网址'); return; }
    // 简单校验 URL
    let url = form.url.trim();
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    setSubmitting(true);
    const ok = await addFriendLink({ name: form.name.trim(), url, descr: form.descr.trim(), avatar: form.avatar.trim() });
    setSubmitting(false);
    setNote(ok ? '申请已提交，博主审核通过后就会展示，感谢交换友链 ^^' : '提交失败，请稍后再试');
    if (ok) {
      setForm({ name: '', url: '', descr: '', avatar: '' });
      setTimeout(() => setApplyOpen(false), 1200);
    }
  }

  return (
    <div className="page">
      <div className="page-inner narrow">
        <div className="page-head">
          <span className="path-badge">/friends</span>
          <h1>友链</h1>
        </div>

        {loading ? (
          <div className="card" style={{ padding: '30px', color: 'var(--ink-3)' }}>加载中…</div>
        ) : (
          <div className="friend-list">
            <a className="friend" href="https://github.com/AbelTomato/AbelTomato.github.io" target="_blank" rel="noopener">
              <div className="avatar"><img src="/static/blogs/img/abel-avatar.png" alt="AbelTomato" /></div>
              <div className="info">
                <div className="n">AbelTomato</div>
                <div className="d">朋友的博客。</div>
              </div>
              <span className="go">→</span>
            </a>
            {links.map((l) => (
              <a className="friend" key={l.id} href={l.url} target="_blank" rel="noopener">
                <div className="avatar">
                  {l.avatar ? <img src={l.avatar} alt={l.name} /> : <span className="friend-avatar-fallback">{l.name.slice(0, 1)}</span>}
                </div>
                <div className="info">
                  <div className="n">{l.name}</div>
                  {l.descr ? <div className="d">{l.descr}</div> : null}
                </div>
                <span className="go">→</span>
              </a>
            ))}
          </div>
        )}

        <div className="friend-apply-entry">
          <button className="btn btn-primary" onClick={() => setApplyOpen(true)}>申请友链</button>
        </div>

        {applyOpen ? (
          <div className="card friend-apply">
            <div className="friend-apply-head">
              <div className="card-title">申请友链</div>
              <button className="friend-apply-close" onClick={() => setApplyOpen(false)} aria-label="关闭">×</button>
            </div>
            <div className="admin-hint" style={{ marginBottom: '12px' }}>填写你的站点信息，提交后等博主审核通过即会展示。</div>
            <div className="admin-grid">
              <input placeholder="站名（必填）" value={form.name} onChange={(e) => set('name', e.target.value)} />
              <input placeholder="网址（必填，如 example.com）" value={form.url} onChange={(e) => set('url', e.target.value)} />
              <input placeholder="头像 URL（选填）" value={form.avatar} onChange={(e) => set('avatar', e.target.value)} />
              <input placeholder="一句话描述（选填）" value={form.descr} onChange={(e) => set('descr', e.target.value)} />
            </div>
            <div className="admin-actions">
              <button className="btn btn-primary" onClick={submit} disabled={submitting}>{submitting ? '提交中…' : '提交申请'}</button>
            </div>
            {note ? <div className="gb-note" style={{ marginTop: '10px' }}>{note}</div> : null}
          </div>
        ) : null}

        <div style={{ marginTop: '16px' }}>
          <BackButton />
        </div>
      </div>
    </div>
  );
}
