'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { supabase, hasSupabase } from '@/lib/supabase';
import { uploadImage } from '@/lib/storage';
import {
  getPapers, upsertPaper, deletePaper,
  getTags, addTag, deleteTag,
  getNews, upsertNews, deleteNews,
  getEducations, upsertEducation, deleteEducation,
  getAlbumPosts, createAlbumPost, updateAlbumPost, deleteAlbumPost,
  getAlbumCategories, addAlbumCategory, deleteAlbumCategory,
  getSiteProfile, saveSiteProfile,
  getReadingStats,
  getMessages, deleteMessage, markMessageRead, markAllMessagesRead,
} from '@/lib/data';
import type { Paper, Tag, News, Education, AlbumPost, AlbumCategory, SiteProfile, ReadingStat, Message } from '@/lib/data';

type Tab = 'intro' | 'edu' | 'paper' | 'tag' | 'news' | 'photo' | 'stats' | 'msg';

export default function AdminPage() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>('intro');
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState('');

  const [educations, setEducations] = useState<Education[]>([]);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [albumPosts, setAlbumPosts] = useState<AlbumPost[]>([]);
  const [albumCategories, setAlbumCategories] = useState<AlbumCategory[]>([]);
  const [profile, setProfile] = useState<SiteProfile | null>(null);
  const [readingStats, setReadingStats] = useState<ReadingStat[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);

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
    const [e, p, t, n, al, ac, pr, rs, ms] = await Promise.all([getEducations(), getPapers(), getTags(), getNews(), getAlbumPosts(), getAlbumCategories(), getSiteProfile(), getReadingStats(), getMessages(true)]);
    setEducations(e); setPapers(p); setTags(t); setNews(n); setAlbumPosts(al); setAlbumCategories(ac); setProfile(pr); setReadingStats(rs); setMessages(ms);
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
          {([['intro', '首页介绍'], ['edu', '教育经历'], ['paper', '论文与研究'], ['tag', '标签云'], ['news', '个人新闻'], ['photo', '照片'], ['msg', '留言管理'], ['stats', '阅读统计']] as [Tab, string][]).map(([k, label]) => {
            const unread = k === 'msg' ? messages.filter((m) => !m.is_read).length : 0;
            return (
              <button key={k} className={tab === k ? 'admin-tab active' : 'admin-tab'} onClick={() => setTab(k)}>
                {label}
                {unread > 0 ? <span className="admin-unread">{unread}</span> : null}
              </button>
            );
          })}
        </div>

        {note ? <div className="gb-note" style={{ color: 'var(--accent)', margin: '10px 0' }}>{note}</div> : null}

        {loading ? <div className="card" style={{ padding: '30px' }}>加载中…</div> : (
          <>
            {tab === 'intro' && <IntroManager profile={profile} onReload={loadAll} flash={flash} />}
            {tab === 'edu' && <EduManager items={educations} onReload={loadAll} flash={flash} />}
            {tab === 'paper' && <PaperManager items={papers} onReload={loadAll} flash={flash} />}
            {tab === 'tag' && <TagManager items={tags} onReload={loadAll} flash={flash} />}
            {tab === 'news' && <NewsManager items={news} onReload={loadAll} flash={flash} />}
            {tab === 'photo' && <AlbumManager items={albumPosts} categories={albumCategories} onReload={loadAll} flash={flash} />}
            {tab === 'msg' && <MessageManager items={messages} onReload={loadAll} flash={flash} />}
            {tab === 'stats' && <ReadingStatsManager items={readingStats} onReload={loadAll} />}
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

/* ---------- 个人新闻 ---------- */
function NewsManager({ items, onReload, flash }: { items: News[]; onReload: () => void; flash: (m: string) => void }) {
  const empty = { title: '', tag: '', date: '', descr: '', link: '' };
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<number | null>(null);

  function set(f: string, v: string) { setForm((s) => ({ ...s, [f]: v })); }
  function reset() { setForm(empty); setEditId(null); }

  async function save() {
    if (!form.title.trim()) { flash('请填写新闻标题'); return; }
    const ok = await upsertNews(editId ? { ...form, id: editId } : form);
    flash(ok ? '已保存' : '保存失败');
    if (ok) { reset(); onReload(); }
  }

  return (
    <div className="card admin-panel">
      <h3 className="admin-panel-title">{editId ? '编辑新闻' : '新增新闻'}</h3>
      <div className="admin-hint">记录奖学金、实习、竞赛获奖、留学 offer 等个人进展，会展示在主页「个人新闻」板块。</div>
      <div className="admin-grid">
        <input placeholder="标题（必填，如 获得国家奖学金）" value={form.title} onChange={(e) => set('title', e.target.value)} />
        <input placeholder="类型（如 奖学金 / 竞赛获奖 / 实习 / 留学 offer）" value={form.tag} onChange={(e) => set('tag', e.target.value)} />
        <input placeholder="日期（如 2026.11）" value={form.date} onChange={(e) => set('date', e.target.value)} />
        <input placeholder="链接（选填，如证书 / 报道链接）" value={form.link} onChange={(e) => set('link', e.target.value)} />
      </div>
      <textarea className="admin-textarea" placeholder="一句话说明（选填）" value={form.descr} onChange={(e) => set('descr', e.target.value)} />
      <div className="admin-actions">
        <button className="btn btn-primary" onClick={save}>{editId ? '保存修改' : '添加'}</button>
        {editId ? <button className="btn-ghost" onClick={reset}>取消</button> : null}
      </div>

      <div className="admin-list">
        {items.map((n) => (
          <div className="admin-row" key={n.id}>
            <div className="admin-row-main">
              <strong>{n.title}</strong>
              <span className="admin-row-sub">{n.tag}{n.date ? '　' + n.date : ''}</span>
            </div>
            <div className="admin-row-btns">
              <button className="btn-ghost" onClick={() => { setEditId(n.id); setForm({ title: n.title, tag: n.tag, date: n.date, descr: n.descr, link: n.link }); }}>编辑</button>
              <button className="btn-ghost admin-del" onClick={async () => { if (confirm('删除这条新闻？')) { await deleteNews(n.id); flash('已删除'); onReload(); } }}>删除</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 留言管理（查看/删除/标记已读） ---------- */
function MessageManager({ items, onReload, flash }: { items: Message[]; onReload: () => void; flash: (m: string) => void }) {
  const unread = items.filter((m) => !m.is_read).length;

  async function onMarkRead(id: number) {
    const ok = await markMessageRead(id);
    if (ok) { flash('已标记为已读'); onReload(); }
  }

  async function onMarkAll() {
    const ok = await markAllMessagesRead();
    if (ok) { flash('已全部标记为已读'); onReload(); }
  }

  async function onDelete(id: number) {
    if (!window.confirm('确定删除这条留言？')) return;
    const ok = await deleteMessage(id);
    if (ok) { flash('已删除'); onReload(); } else { flash('删除失败'); }
  }

  const sorted = [...items].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <div className="card admin-panel">
      <h3 className="admin-panel-title">留言管理</h3>
      <div className="admin-hint">
        共 {items.length} 条留言{unread > 0 ? `，其中 ${unread} 条未读` : '，全部已读'}。这里能看到包括「仅博主可见」在内的所有留言。
      </div>

      <div className="admin-actions" style={{ marginTop: '10px' }}>
        <button className="btn-ghost" onClick={onReload}>刷新</button>
        <button className="btn-ghost" onClick={onMarkAll} disabled={unread === 0}>全部标记已读</button>
      </div>

      {sorted.length === 0 ? (
        <div className="admin-hint" style={{ marginTop: '16px' }}>还没有留言。</div>
      ) : (
        <div className="admin-list">
          {sorted.map((m) => (
            <div className="admin-row" key={m.id} style={!m.is_read ? { background: 'var(--accent-soft)', borderRadius: '8px' } : undefined}>
              <div className="admin-row-main">
                <strong>
                  {m.is_author ? '👑 ' : ''}{m.name || '匿名'}
                  {m.private ? <span className="gb-private-tag" style={{ marginLeft: '6px' }}>私密</span> : null}
                  {!m.is_read ? <span style={{ marginLeft: '6px', fontSize: '.7rem', color: '#e11', fontWeight: 600 }}>● 未读</span> : null}
                </strong>
                <span className="admin-row-sub">
                  {m.parent_id ? '↳ 回复：' : ''}{m.message}
                  {m.contact ? <em>（联系方式：{m.contact}）</em> : null}
                </span>
                <span className="admin-row-sub" style={{ fontSize: '.72rem', color: 'var(--ink-3)' }}>
                  {new Date(m.created_at).toLocaleString('zh-CN')} · {m.like_count} 赞
                </span>
              </div>
              <div className="admin-row-btns">
                {!m.is_read ? <button className="btn-ghost" onClick={() => onMarkRead(m.id)}>标记已读</button> : null}
                <button className="btn-ghost" onClick={() => onDelete(m.id)}>删除</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- 阅读统计（管理员查看读者停留时长） ---------- */
function fmtDur(s: number): string {
  if (s < 60) return s + ' 秒';
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return sec > 0 ? m + ' 分 ' + sec + ' 秒' : m + ' 分钟';
}

function ReadingStatsManager({ items, onReload }: { items: ReadingStat[]; onReload: () => void }) {
  const totalCount = items.reduce((a, s) => a + s.count, 0);
  const totalSeconds = items.reduce((a, s) => a + s.total_seconds, 0);

  return (
    <div className="card admin-panel">
      <h3 className="admin-panel-title">阅读统计</h3>
      <div className="admin-hint">记录读者在每篇文章的停留时长（匿名）。仅你可见，普通读者看不到。</div>

      <div className="stats-overview">
        <div className="stats-overview-item"><div className="stats-num">{items.length}</div><div className="stats-label">有记录的文章</div></div>
        <div className="stats-overview-item"><div className="stats-num">{totalCount}</div><div className="stats-label">总阅读次数</div></div>
        <div className="stats-overview-item"><div className="stats-num">{fmtDur(totalSeconds)}</div><div className="stats-label">累计总时长</div></div>
      </div>

      <div className="admin-actions" style={{ marginTop: '10px' }}>
        <button className="btn-ghost" onClick={onReload}>刷新</button>
      </div>

      {items.length === 0 ? (
        <div className="admin-hint" style={{ marginTop: '16px' }}>暂无阅读记录。读者访问文章并停留后，数据会出现在这里。</div>
      ) : (
        <div className="admin-list">
          {items.sort((a, b) => b.total_seconds - a.total_seconds).map((s) => (
            <div className="admin-row" key={s.post_id}>
              <div className="admin-row-main">
                <strong>{s.title}</strong>
                <span className="admin-row-sub">阅读 {s.count} 次 · 平均 {fmtDur(s.avg_seconds)} · 总 {fmtDur(s.total_seconds)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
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

/* ---------- 相册动态（朋友圈风格） ---------- */
function AlbumManager({ items, categories, onReload, flash }: { items: AlbumPost[]; categories: AlbumCategory[]; onReload: () => void; flash: (m: string) => void }) {
  const [caption, setCaption] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [location, setLocation] = useState('');
  const [dateTaken, setDateTaken] = useState('');
  // 待发布的图列表（按顺序，存 URL）
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadCount, setUploadCount] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [newCat, setNewCat] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  function resetForm() {
    setCaption(''); setCategoryId(''); setLocation(''); setDateTaken('');
    setImages([]); setEditId(null);
  }

  function startEdit(p: AlbumPost) {
    setEditId(p.id);
    setCaption(p.caption);
    setCategoryId(p.category_id != null ? String(p.category_id) : '');
    setLocation(p.location);
    setDateTaken(p.date_taken);
    setImages(p.photos.map((ph) => ph.image));
  }

  async function onPickFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    setUploading(true);
    const uploaded: string[] = [];
    for (let i = 0; i < files.length; i++) {
      setUploadCount(i + 1);
      const url = await uploadImage(files[i], 'album');
      if (url) uploaded.push(url);
    }
    setUploading(false);
    setUploadCount(0);
    if (!uploaded.length) { flash('上传失败，请确认已创建 blog-images 桶并配置权限'); return; }
    setImages((prev) => [...prev, ...uploaded]);
    flash(`已上传 ${uploaded.length} 张，可在下方调整顺序`);
  }

  function moveImage(index: number, dir: -1 | 1) {
    setImages((prev) => {
      const next = [...prev];
      const j = index + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  async function publish() {
    if (!images.length) { flash('请先上传至少一张图片'); return; }
    setPublishing(true);
    const payload = {
      caption: caption.trim(),
      category_id: categoryId ? Number(categoryId) : null,
      location: location.trim(),
      date_taken: dateTaken.trim(),
    };
    const ok = editId
      ? await updateAlbumPost(editId, { ...payload, images })
      : await createAlbumPost({ ...payload, images });
    setPublishing(false);
    flash(ok ? '已发布' : '发布失败');
    if (ok) { resetForm(); onReload(); }
  }

  async function addCat() {
    if (!newCat.trim()) { flash('请输入分类名'); return; }
    const ok = await addAlbumCategory(newCat.trim());
    flash(ok ? '已添加分类' : '添加失败');
    if (ok) { setNewCat(''); onReload(); }
  }

  return (
    <div className="card admin-panel">
      <h3 className="admin-panel-title">相册分类</h3>
      <div className="admin-hint">动态按分类归档，相册页与主页会按分类分栏展示。</div>
      <div className="admin-inline">
        <input placeholder="新分类名（如 活动 / 生活 / 旅行）" value={newCat} onChange={(e) => setNewCat(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addCat()} />
        <button className="btn btn-primary" onClick={addCat}>添加分类</button>
      </div>
      <div className="tags" style={{ marginTop: '12px' }}>
        {categories.map((c) => (
          <span className="tag admin-tag" key={c.id}>
            {c.name}
            <button className="tag-x" onClick={async () => { if (confirm(`删除分类「${c.name}」？该分类下的动态会变为未分类。`)) { await deleteAlbumCategory(c.id); flash('已删除'); onReload(); } }} title="删除">×</button>
          </span>
        ))}
        {categories.length === 0 ? <span className="admin-hint" style={{ margin: 0 }}>还没有分类，先添加一个。</span> : null}
      </div>

      <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid var(--border)' }} />

      <h3 className="admin-panel-title">{editId ? '编辑动态' : '发布新动态'}</h3>
      <label className="admin-label">文字（这条动态的文案，整组共用）</label>
      <textarea className="admin-textarea" style={{ minHeight: '72px' }} placeholder="写点什么…（如：广州阿那亚的一天）" value={caption} onChange={(e) => setCaption(e.target.value)} />

      <div className="admin-grid" style={{ marginTop: '10px' }}>
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">选择分类…</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input placeholder="地点（选填）" value={location} onChange={(e) => setLocation(e.target.value)} />
        <input placeholder="时间（如 2026.09，选填）" value={dateTaken} onChange={(e) => setDateTaken(e.target.value)} />
      </div>

      <div className="admin-actions">
        <button className="btn btn-primary" type="button" onClick={() => fileRef.current?.click()} disabled={uploading}>
          {uploading ? `上传中 ${uploadCount}…` : '＋ 批量选图'}
        </button>
        <button className="btn btn-primary" type="button" onClick={publish} disabled={publishing || uploading}>
          {publishing ? '发布中…' : editId ? '保存修改' : '发布动态'}
        </button>
        {editId ? <button className="btn-ghost" type="button" onClick={resetForm}>取消</button> : null}
        <input ref={fileRef} type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={onPickFiles} />
      </div>

      {images.length ? (
        <div className="album-sort">
          <div className="admin-label" style={{ marginTop: '12px' }}>待发布图片（点击 ← → 调整顺序，共 {images.length} 张）</div>
          <div className="album-sort-grid">
            {images.map((img, i) => (
              <div className="album-sort-item" key={i}>
                <img src={img} alt={`图${i + 1}`} />
                <div className="album-sort-bar">
                  <button className="btn-ghost" onClick={() => moveImage(i, -1)} disabled={i === 0} title="前移">←</button>
                  <span className="album-sort-idx">{i + 1}</span>
                  <button className="btn-ghost" onClick={() => moveImage(i, 1)} disabled={i === images.length - 1} title="后移">→</button>
                  <button className="btn-ghost admin-del" onClick={() => removeImage(i)} title="移除">×</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="admin-list">
        {items.length === 0 ? <div className="admin-hint" style={{ margin: 0 }}>还没有动态。</div> : items.map((p) => (
          <div className="admin-row" key={p.id}>
            {p.photos[0] ? <img className="admin-thumb" src={p.photos[0].image} alt="" /> : null}
            <div className="admin-row-main">
              <strong>{p.caption || (p.location || p.date_taken ? '（未填文案）' : '')}</strong>
              <span className="admin-row-sub">{p.photos.length} 张{p.category_name ? ' · ' + p.category_name : ''}{p.location ? ' · ' + p.location : ''}{p.date_taken ? ' · ' + p.date_taken : ''}</span>
            </div>
            <div className="admin-row-btns">
              <button className="btn-ghost" onClick={() => startEdit(p)}>编辑</button>
              <button className="btn-ghost admin-del" onClick={async () => { if (confirm('删除这条动态？')) { await deleteAlbumPost(p.id); flash('已删除'); onReload(); } }}>删除</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
