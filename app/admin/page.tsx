'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { supabase, hasSupabase } from '@/lib/supabase';
import { uploadImage } from '@/lib/storage';
import {
  getPapers, upsertPaper, deletePaper,
  getTags, addTag, deleteTag,
  getEducations, upsertEducation, deleteEducation,
  getPhotos, upsertPhoto, deletePhoto,
  getSiteProfile, saveSiteProfile,
} from '@/lib/data';
import type { Paper, Tag, Education, Photo, SiteProfile } from '@/lib/data';

type Tab = 'intro' | 'edu' | 'paper' | 'tag' | 'photo';

export default function AdminPage() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>('intro');
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState('');

  const [educations, setEducations] = useState<Education[]>([]);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [profile, setProfile] = useState<SiteProfile | null>(null);

  // 登录态
  useEffect(() => {
    if (hasSupabase && supabase) {
      supabase.auth.getUser().then(({ data }) => setLoggedIn(Boolean(data.user)));
    } else {
      setLoggedIn(false);
    }
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    const [e, p, t, ph, pr] = await Promise.all([getEducations(), getPapers(), getTags(), getPhotos(), getSiteProfile()]);
    setEducations(e); setPapers(p); setTags(t); setPhotos(ph); setProfile(pr);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (loggedIn) loadAll();
  }, [loggedIn, loadAll]);

  function flash(msg: string) {
    setNote(msg);
    setTimeout(() => setNote(''), 2500);
  }

  if (loggedIn === null) {
    return <div className="page"><div className="page-inner narrow"><div className="card" style={{ padding: '40px' }}>加载中…</div></div></div>;
  }

  if (!loggedIn) {
    return (
      <div className="page">
        <div className="page-inner narrow">
          <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
            <h1 style={{ marginBottom: '12px' }}>需要登录</h1>
            <p style={{ color: 'var(--ink-2)', marginBottom: '20px' }}>这是站主管理后台，请先登录。</p>
            <Link className="btn btn-primary" href="/login">去登录</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-inner narrow">
        <div className="page-head">
          <h1>内容管理</h1>
          <div className="sub" style={{ color: 'var(--ink-3)', fontSize: '.85rem' }}>管理首页的教育经历、论文、标签与照片，修改后即时生效。</div>
        </div>

        <div className="admin-tabs">
          {([['intro', '首页介绍'], ['edu', '教育经历'], ['paper', '论文与研究'], ['tag', '标签云'], ['photo', '照片']] as [Tab, string][]).map(([k, label]) => (
            <button key={k} className={tab === k ? 'admin-tab active' : 'admin-tab'} onClick={() => setTab(k)}>{label}</button>
          ))}
        </div>

        {note ? <div className="gb-note" style={{ color: 'var(--accent)', margin: '10px 0' }}>{note}</div> : null}

        {loading ? <div className="card" style={{ padding: '30px' }}>加载中…</div> : (
          <>
            {tab === 'intro' && <IntroManager profile={profile} onReload={loadAll} flash={flash} />}
            {tab === 'edu' && <EduManager items={educations} onReload={loadAll} flash={flash} />}
            {tab === 'paper' && <PaperManager items={papers} onReload={loadAll} flash={flash} />}
            {tab === 'tag' && <TagManager items={tags} onReload={loadAll} flash={flash} />}
            {tab === 'photo' && <PhotoManager items={photos} onReload={loadAll} flash={flash} />}
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- 首页介绍 ---------- */
function IntroManager({ profile, onReload, flash }: { profile: SiteProfile | null; onReload: () => void; flash: (m: string) => void }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  // 数据加载后回填表单
  useEffect(() => {
    if (profile) {
      setTitle(profile.title);
      setBody(profile.body);
    }
  }, [profile]);

  async function save() {
    if (!title.trim()) { flash('请填写大标题'); return; }
    const ok = await saveSiteProfile({ title: title.trim(), body });
    flash(ok ? '已保存' : '保存失败');
    if (ok) onReload();
  }

  return (
    <div className="card admin-panel">
      <h3 className="admin-panel-title">首页介绍</h3>
      <div className="admin-hint">大标题 + 正文介绍，正文用空行分段，保存后首页即时生效。</div>
      <label className="admin-label">大标题</label>
      <input placeholder="大标题（如 你好，我是李沛轩。）" value={title} onChange={(e) => setTitle(e.target.value)} />
      <label className="admin-label">正文介绍（空行分段）</label>
      <textarea
        className="admin-textarea"
        style={{ minHeight: '240px' }}
        placeholder="自我介绍正文，用空行分隔不同段落…"
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <div className="admin-actions">
        <button className="btn btn-primary" onClick={save}>保存</button>
      </div>
    </div>
  );
}

/* ---------- 教育经历 ---------- */
function EduManager({ items, onReload, flash }: { items: Education[]; onReload: () => void; flash: (m: string) => void }) {
  const empty = { school: '', college: '', major: '', degree: '', start_date: '', end_date: '', description: '' };
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<number | null>(null);

  function set(f: string, v: string) { setForm((s) => ({ ...s, [f]: v })); }
  function reset() { setForm(empty); setEditId(null); }

  async function save() {
    if (!form.school.trim()) { flash('请填写学校名称'); return; }
    const ok = await upsertEducation(editId ? { ...form, id: editId } : form);
    flash(ok ? '已保存' : '保存失败');
    if (ok) { reset(); onReload(); }
  }

  return (
    <div className="card admin-panel">
      <h3 className="admin-panel-title">{editId ? '编辑教育经历' : '新增教育经历'}</h3>
      <div className="admin-grid">
        <input placeholder="学校（必填）" value={form.school} onChange={(e) => set('school', e.target.value)} />
        <input placeholder="学院" value={form.college} onChange={(e) => set('college', e.target.value)} />
        <input placeholder="专业" value={form.major} onChange={(e) => set('major', e.target.value)} />
        <input placeholder="学位（如 本科 · 经济学学士）" value={form.degree} onChange={(e) => set('degree', e.target.value)} />
        <input placeholder="开始时间（如 2025.09）" value={form.start_date} onChange={(e) => set('start_date', e.target.value)} />
        <input placeholder="结束时间（如 2029.06）" value={form.end_date} onChange={(e) => set('end_date', e.target.value)} />
        <input placeholder="描述（选填）" value={form.description} onChange={(e) => set('description', e.target.value)} />
      </div>
      <div className="admin-actions">
        <button className="btn btn-primary" onClick={save}>{editId ? '保存修改' : '添加'}</button>
        {editId ? <button className="btn-ghost" onClick={reset}>取消</button> : null}
      </div>

      <div className="admin-list">
        {items.map((e) => (
          <div className="admin-row" key={e.id}>
            <div className="admin-row-main">
              <strong>{e.school}</strong>
              <span className="admin-row-sub">{e.major}{e.degree ? ' · ' + e.degree : ''}　{e.start_date} — {e.end_date}</span>
            </div>
            <div className="admin-row-btns">
              <button className="btn-ghost" onClick={() => { setEditId(e.id); setForm({ school: e.school, college: e.college, major: e.major, degree: e.degree, start_date: e.start_date, end_date: e.end_date, description: e.description }); }}>编辑</button>
              <button className="btn-ghost admin-del" onClick={async () => { if (confirm('删除这条教育经历？')) { await deleteEducation(e.id); flash('已删除'); onReload(); } }}>删除</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 论文与研究 ---------- */
function PaperManager({ items, onReload, flash }: { items: Paper[]; onReload: () => void; flash: (m: string) => void }) {
  const empty = { title: '', tag: '', period: '', abstract: '', link: '' };
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<number | null>(null);

  function set(f: string, v: string) { setForm((s) => ({ ...s, [f]: v })); }
  function reset() { setForm(empty); setEditId(null); }

  async function save() {
    if (!form.title.trim()) { flash('请填写项目标题'); return; }
    const ok = await upsertPaper(editId ? { ...form, id: editId } : form);
    flash(ok ? '已保存' : '保存失败');
    if (ok) { reset(); onReload(); }
  }

  return (
    <div className="card admin-panel">
      <h3 className="admin-panel-title">{editId ? '编辑研究项目' : '新增研究项目'}</h3>
      <div className="admin-grid">
        <input placeholder="标题（必填）" value={form.title} onChange={(e) => set('title', e.target.value)} />
        <input placeholder="标签（如 个人项目）" value={form.tag} onChange={(e) => set('tag', e.target.value)} />
        <input placeholder="时间（如 2026.11 至今）" value={form.period} onChange={(e) => set('period', e.target.value)} />
        <input placeholder="链接（GitHub 等，选填）" value={form.link} onChange={(e) => set('link', e.target.value)} />
      </div>
      <textarea className="admin-textarea" placeholder="项目摘要" value={form.abstract} onChange={(e) => set('abstract', e.target.value)} />
      <div className="admin-actions">
        <button className="btn btn-primary" onClick={save}>{editId ? '保存修改' : '添加'}</button>
        {editId ? <button className="btn-ghost" onClick={reset}>取消</button> : null}
      </div>

      <div className="admin-list">
        {items.map((p) => (
          <div className="admin-row" key={p.id}>
            <div className="admin-row-main">
              <strong>{p.title}</strong>
              <span className="admin-row-sub">{p.tag}{p.period ? '　' + p.period : ''}</span>
            </div>
            <div className="admin-row-btns">
              <button className="btn-ghost" onClick={() => { setEditId(p.id); setForm({ title: p.title, tag: p.tag, period: p.period, abstract: p.abstract, link: p.link }); }}>编辑</button>
              <button className="btn-ghost admin-del" onClick={async () => { if (confirm('删除这个研究项目？')) { await deletePaper(p.id); flash('已删除'); onReload(); } }}>删除</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 标签云 ---------- */
function TagManager({ items, onReload, flash }: { items: Tag[]; onReload: () => void; flash: (m: string) => void }) {
  const [name, setName] = useState('');

  async function add() {
    if (!name.trim()) { flash('请输入标签名'); return; }
    const ok = await addTag(name.trim());
    flash(ok ? '已添加' : '添加失败');
    if (ok) { setName(''); onReload(); }
  }

  return (
    <div className="card admin-panel">
      <h3 className="admin-panel-title">标签云</h3>
      <div className="admin-inline">
        <input placeholder="新标签名" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button className="btn btn-primary" onClick={add}>添加标签</button>
      </div>
      <div className="tags" style={{ marginTop: '14px' }}>
        {items.map((t) => (
          <span className="tag admin-tag" key={t.id}>
            {t.name}
            <button className="tag-x" onClick={async () => { await deleteTag(t.id); flash('已删除'); onReload(); }} title="删除">×</button>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- 照片 ---------- */
function PhotoManager({ items, onReload, flash }: { items: Photo[]; onReload: () => void; flash: (m: string) => void }) {
  const empty = { title: '', image: '', caption: '', location: '', date_taken: '', category: '' };
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function set(f: string, v: string) { setForm((s) => ({ ...s, [f]: v })); }
  function reset() { setForm(empty); setEditId(null); }

  async function save() {
    if (!form.image.trim()) { flash('请上传图片或填写图片地址'); return; }
    const ok = await upsertPhoto(editId ? { ...form, id: editId } : form);
    flash(ok ? '已保存' : '保存失败');
    if (ok) { reset(); onReload(); }
  }

  async function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    const url = await uploadImage(file, 'photos');
    setUploading(false);
    if (!url) { flash('上传失败，请确认已创建 blog-images 桶并配置权限'); return; }
    set('image', url);
    flash('上传成功，地址已填入');
  }

  return (
    <div className="card admin-panel">
      <h3 className="admin-panel-title">{editId ? '编辑照片' : '新增照片'}</h3>
      <div className="admin-grid">
        <input placeholder="标题" value={form.title} onChange={(e) => set('title', e.target.value)} />
        <div className="admin-upload">
          <input
            placeholder="图片地址（自动填入或手动粘贴）"
            value={form.image}
            onChange={(e) => set('image', e.target.value)}
          />
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? '上传中…' : '上传图片'}
          </button>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onPickPhoto} />
        </div>
        <input placeholder="文案/说明" value={form.caption} onChange={(e) => set('caption', e.target.value)} />
        <input placeholder="分组（如 山野 / 深圳 / 旅行，留空归入未分组）" value={form.category} onChange={(e) => set('category', e.target.value)} />
        <input placeholder="地点" value={form.location} onChange={(e) => set('location', e.target.value)} />
        <input placeholder="拍摄时间（如 2026）" value={form.date_taken} onChange={(e) => set('date_taken', e.target.value)} />
      </div>
      <div className="admin-actions">
        <button className="btn btn-primary" onClick={save}>{editId ? '保存修改' : '添加'}</button>
        {editId ? <button className="btn-ghost" onClick={reset}>取消</button> : null}
      </div>

      <div className="admin-list">
        {items.map((p) => (
          <div className="admin-row" key={p.id}>
            {p.image ? <img className="admin-thumb" src={p.image} alt={p.title} /> : null}
            <div className="admin-row-main">
              <strong>{p.title || p.caption || '（无标题）'}</strong>
              <span className="admin-row-sub">{p.category ? p.category + ' · ' : ''}{p.location}{p.date_taken ? ' · ' + p.date_taken : ''}</span>
            </div>
            <div className="admin-row-btns">
              <button className="btn-ghost" onClick={() => { setEditId(p.id); setForm({ title: p.title, image: p.image, caption: p.caption, location: p.location, date_taken: p.date_taken, category: p.category || '' }); }}>编辑</button>
              <button className="btn-ghost admin-del" onClick={async () => { if (confirm('删除这张照片？')) { await deletePhoto(p.id); flash('已删除'); onReload(); } }}>删除</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
