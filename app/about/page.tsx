'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getSiteProfile, getTags, saveSiteProfile } from '@/lib/data';
import type { SiteProfile, Tag } from '@/lib/data';
import { supabase, hasSupabase } from '@/lib/supabase';
import BackButton from '@/components/BackButton';

export const dynamic = 'force-dynamic';

export default function AboutPage() {
  const [profile, setProfile] = useState<SiteProfile | null>(null);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState('');

  // 表单字段
  const [fAvatar, setFAvatar] = useState('');
  const [fSignature, setFSignature] = useState('');
  const [fTags, setFTags] = useState('');
  const [fAboutSite, setFAboutSite] = useState('');
  const [fAboutMe, setFAboutMe] = useState('');

  useEffect(() => {
    (async () => {
      const [p, t] = await Promise.all([getSiteProfile(), getTags()]);
      setProfile(p);
      setTags(t);
      setLoading(false);
    })();
    if (hasSupabase && supabase) {
      supabase.auth.getUser().then(({ data }) => setLoggedIn(Boolean(data.user)));
    }
  }, []);

  function startEdit() {
    if (!profile) return;
    setFAvatar(profile.avatar || '');
    setFSignature(profile.signature || '');
    setFTags(profile.about_tags || '');
    setFAboutSite(profile.about_site || '');
    setFAboutMe(profile.about_me || '');
    setEditing(true);
  }

  async function save() {
    setSaving(true);
    const ok = await saveSiteProfile({
      avatar: fAvatar.trim(),
      signature: fSignature.trim(),
      about_tags: fTags.trim(),
      about_site: fAboutSite,
      about_me: fAboutMe,
    });
    setSaving(false);
    setNote(ok ? '已保存' : '保存失败');
    if (ok) {
      const p = await getSiteProfile();
      setProfile(p);
      setEditing(false);
    }
  }

  if (loading) {
    return (
      <div className="page"><div className="page-inner"><div className="card" style={{ padding: '30px', color: 'var(--ink-3)' }}>加载中…</div></div></div>
    );
  }

  const aboutTags = (profile?.about_tags || '').split(/[,，]/).map((t) => t.trim()).filter(Boolean);

  return (
    <div className="page">
      <div className="page-inner">
        <div className="page-head">
          <span className="path-badge">/about</span>
          <h1>关于我</h1>
          {loggedIn ? (
            <button className="btn-ghost about-edit-btn" onClick={() => (editing ? setEditing(false) : startEdit())}>
              {editing ? '取消编辑' : '编辑'}
            </button>
          ) : null}
        </div>

        <div className="about-layout">
          {/* 左栏：名片 + 个人标签 */}
          <aside className="about-side">
            <div className="card about-card">
              <img className="avatar" src={profile?.avatar || '/static/blogs/img/avatar.jpg'} alt="Peixuan Li" />
              <div className="name">Peixuan Li<span className="zh">（李沛轩）</span></div>
              {profile?.signature ? <div className="sign">{profile.signature}</div> : null}
              <div className="about-socials">
                <a href="https://github.com/truematon94-svg" target="_blank" rel="noopener" title="GitHub">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" /></svg>
                </a>
                <a className="xhs" href="https://www.xiaohongshu.com/user/profile/60bb880a000000002002b824" target="_blank" rel="noopener" title="小红书">
                  <span className="xhs-word">红</span>
                </a>
                <a className="copy-email" href="mailto:truematon94@126.com" title="邮箱">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
                </a>
              </div>
            </div>

            <div className="card about-card">
              <div className="card-title">个人标签</div>
              {aboutTags.length ? (
                <div className="tags">
                  {aboutTags.map((t) => <span className="tag" key={t}>{t}</span>)}
                </div>
              ) : tags.length ? (
                <div className="tags">
                  {tags.map((t) => <span className="tag" key={t.id}>{t.name}</span>)}
                </div>
              ) : (
                <div className="about-empty">还没设置标签。</div>
              )}
            </div>
          </aside>

          {/* 右栏：关于本站 + 关于我 */}
          <div className="about-main">
            {editing ? (
              <div className="card about-section about-edit-panel">
                <h2 className="about-section-title">编辑名片与介绍</h2>
                <label className="admin-label">头像图片 URL</label>
                <input value={fAvatar} onChange={(e) => setFAvatar(e.target.value)} placeholder="/static/blogs/img/avatar.jpg" />
                <label className="admin-label">个性签名</label>
                <input value={fSignature} onChange={(e) => setFSignature(e.target.value)} placeholder="一句话签名" />
                <label className="admin-label">个人标签（逗号分隔）</label>
                <input value={fTags} onChange={(e) => setFTags(e.target.value)} placeholder="量化金融,机器学习,Python" />
                <label className="admin-label">关于本站（空行分段）</label>
                <textarea className="admin-textarea" style={{ minHeight: '100px' }} value={fAboutSite} onChange={(e) => setFAboutSite(e.target.value)} />
                <label className="admin-label">关于我（空行分段）</label>
                <textarea className="admin-textarea" style={{ minHeight: '180px' }} value={fAboutMe} onChange={(e) => setFAboutMe(e.target.value)} />
                <div className="admin-actions">
                  <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? '保存中…' : '保存'}</button>
                </div>
                {note ? <div className="gb-note" style={{ marginTop: '10px' }}>{note}</div> : null}
              </div>
            ) : (
              <>
                <div className="card about-section">
                  <h2 className="about-section-title">关于本站</h2>
                  {profile?.about_site ? (
                    profile.about_site.split(/\n+/).filter((p) => p.trim()).map((para, i) => (
                      <p key={i}>{para.trim()}</p>
                    ))
                  ) : (
                    <div className="about-empty">还没有填写关于本站的介绍。</div>
                  )}
                </div>

                <div className="card about-section">
                  <h2 className="about-section-title">关于我</h2>
                  {profile?.about_me ? (
                    profile.about_me.split(/\n+/).filter((p) => p.trim()).map((para, i) => (
                      <p key={i}>{para.trim()}</p>
                    ))
                  ) : (
                    <div className="about-empty">还没有填写个人介绍。</div>
                  )}
                </div>

                <div className="about-actions">
                  <Link className="btn btn-primary" href="/cv">查看简历</Link>
                  <Link className="btn" href="/stack">技术栈</Link>
                </div>
              </>
            )}
          </div>
        </div>

        <div style={{ marginTop: '16px' }}>
          <BackButton />
        </div>
      </div>
    </div>
  );
}
