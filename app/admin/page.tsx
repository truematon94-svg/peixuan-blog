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
  getChangelogs, upsertChangelog, deleteChangelog,
  getCollections, upsertCollection, deleteCollection,
  getFriendLinks, setFriendLinkStatus, deleteFriendLink,
} from '@/lib/data';
import type { Paper, Tag, News, Education, AlbumPost, AlbumCategory, SiteProfile, ReadingStat, Changelog, CollectionItem, FriendLink } from '@/lib/data';

type Tab = 'intro' | 'edu' | 'paper' | 'news' | 'photo' | 'stats' | 'log' | 'collect' | 'friend';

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
  const [changelogs, setChangelogs] = useState<Changelog[]>([]);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [friendLinks, setFriendLinks] = useState<FriendLink[]>([]);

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
    const [e, p, t, n, al, ac, pr, rs, cl, co, fl] = await Promise.all([getEducations(), getPapers(), getTags(), getNews(), getAlbumPosts(), getAlbumCategories(), getSiteProfile(), getReadingStats(), getChangelogs(), getCollections(), getFriendLinks(false)]);
    setEducations(e); setPapers(p); setTags(t); setNews(n); setAlbumPosts(al); setAlbumCategories(ac); setProfile(pr); setReadingStats(rs); setChangelogs(cl); setCollections(co); setFriendLinks(fl);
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
          {([['intro', '首页·关于我'], ['edu', '教育经历'], ['paper', '论文与研究'], ['news', '个人新闻'], ['photo', '照片'], ['log', '版本更新'], ['collect', '书斋·个人空间'], ['friend', '友链审核'], ['stats', '阅读统计']] as [Tab, string][]).map(([k, label]) => {
            const pendingLinks = k === 'friend' ? friendLinks.filter((f) => f.status === 'pending').length : 0;
            return (
              <button key={k} className={tab === k ? 'admin-tab active' : 'admin-tab'} onClick={() => setTab(k)}>
                {label}
                {pendingLinks > 0 ? <span className="admin-unread">{pendingLinks}</span> : null}
              </button>
            );
          })}
        </div>

        {note ? <div className="gb-note" style={{ color: 'var(--accent)', margin: '10px 0' }}>{note}</div> : null}

        {loading ? <div className="card" style={{ padding: '30px' }}>加载中…</div> : (
          <>
            {tab === 'intro' && <IntroManager profile={profile} tags={tags} onReload={loadAll} flash={flash} />}
            {tab === 'edu' && <EduManager items={educations} onReload={loadAll} flash={flash} />}
            {tab === 'paper' && <PaperManager items={papers} onReload={loadAll} flash={flash} />}
            {tab === 'news' && <NewsManager items={news} onReload={loadAll} flash={flash} />}
            {tab === 'photo' && <AlbumManager items={albumPosts} categories={albumCategories} onReload={loadAll} flash={flash} />}
            {tab === 'log' && <ChangelogManager items={changelogs} onReload={loadAll} flash={flash} />}
            {tab === 'collect' && <CollectionManager items={collections} onReload={loadAll} flash={flash} />}
            {tab === 'friend' && <FriendLinkManager items={friendLinks} onReload={loadAll} flash={flash} />}
            {tab === 'stats' && <ReadingStatsManager items={readingStats} onReload={loadAll} />}
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- 首页介绍（含标签云） ---------- */
function IntroManager({ profile, tags, onReload, flash }: { profile: SiteProfile | null; tags: Tag[]; onReload: () => void; flash: (m: string) => void }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [avatar, setAvatar] = useState('');
  const [signature, setSignature] = useState('');
  const [aboutSite, setAboutSite] = useState('');
  const [aboutTags, setAboutTags] = useState('');
  const [newTag, setNewTag] = useState('');

  // 数据加载后回填表单
  useEffect(() => {
    if (profile) {
      setTitle(profile.title);
      setBody(profile.body);
      setAvatar(profile.avatar || '');
      setSignature(profile.signature || '');
      setAboutSite(profile.about_site || '');
      setAboutTags(profile.about_tags || '');
    }
  }, [profile]);

  async function save() {
    if (!title.trim()) { flash('请填写大标题'); return; }
    const ok = await saveSiteProfile({
      title: title.trim(),
      body,
      avatar: avatar.trim(),
      signature: signature.trim(),
      about_site: aboutSite,
      about_tags: aboutTags.trim(),
    });
    flash(ok ? '已保存' : '保存失败');
    if (ok) onReload();
  }

  async function handleAddTag() {
    if (!newTag.trim()) { flash('请输入标签名'); return; }
    const ok = await addTag(newTag.trim());
    flash(ok ? '已添加' : '添加失败');
    if (ok) { setNewTag(''); onReload(); }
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

      <hr style={{ margin: '24px 0', border: 'none', borderTop: '1px solid var(--border)' }} />

      <h3 className="admin-panel-title">关于我页 · 名片与站点介绍</h3>
      <div className="admin-hint">这些内容会展示在「关于我」页面（导航左上角入口）。</div>

      <label className="admin-label">头像图片 URL</label>
      <input placeholder="头像图片地址（默认 /static/blogs/img/avatar.jpg）" value={avatar} onChange={(e) => setAvatar(e.target.value)} />

      <label className="admin-label">个性签名</label>
      <input placeholder="一句话签名，如：What the model misses is where I look." value={signature} onChange={(e) => setSignature(e.target.value)} />

      <label className="admin-label">关于本站（空行分段）</label>
      <textarea
        className="admin-textarea"
        style={{ minHeight: '120px' }}
        placeholder="介绍这个网站是做什么的…"
        value={aboutSite}
        onChange={(e) => setAboutSite(e.target.value)}
      />

      <label className="admin-label">个人标签（逗号分隔）</label>
      <input placeholder="多个标签用逗号分隔，如：量化金融,机器学习,Python" value={aboutTags} onChange={(e) => setAboutTags(e.target.value)} />

      <div className="admin-actions">
        <button className="btn btn-primary" onClick={save}>保存</button>
      </div>

      <hr style={{ margin: '24px 0', border: 'none', borderTop: '1px solid var(--border)' }} />

      <h3 className="admin-panel-title">标签云</h3>
      <div className="admin-hint">展示在首页介绍下方的个人标签。</div>
      <div className="admin-inline">
        <input placeholder="新标签名" value={newTag} onChange={(e) => setNewTag(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddTag()} />
        <button className="btn btn-primary" onClick={handleAddTag}>添加标签</button>
      </div>
      <div className="tags" style={{ marginTop: '14px' }}>
        {tags.map((t) => (
          <span className="tag admin-tag" key={t.id}>
            {t.name}
            <button className="tag-x" onClick={async () => { await deleteTag(t.id); flash('已删除'); onReload(); }} title="删除">×</button>
          </span>
        ))}
        {tags.length === 0 ? <span className="admin-hint" style={{ margin: 0 }}>还没有标签，添加一个吧。</span> : null}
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

/* ---------- 版本更新说明 ---------- */
function ChangelogManager({ items, onReload, flash }: { items: Changelog[]; onReload: () => void; flash: (m: string) => void }) {
  const empty = { version: '', title: '', date: '', body: '' };
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<number | null>(null);

  function set(f: string, v: string) { setForm((s) => ({ ...s, [f]: v })); }
  function reset() { setForm(empty); setEditId(null); }

  async function save() {
    if (!form.version.trim() || !form.title.trim()) { flash('请填写版本号和标题'); return; }
    const ok = await upsertChangelog(editId ? { ...form, id: editId } : form);
    flash(ok ? '已保存' : '保存失败');
    if (ok) { reset(); onReload(); }
  }

  return (
    <div className="card admin-panel">
      <h3 className="admin-panel-title">{editId ? '编辑更新说明' : '新增更新说明'}</h3>
      <div className="admin-hint">发布新版本后，这里新增一条更新说明；用户首次打开首页会弹出展示（看过一次后不再弹，直到下一条）。</div>
      <div className="admin-grid">
        <input placeholder="版本号（如 1.2.0）" value={form.version} onChange={(e) => set('version', e.target.value)} />
        <input placeholder="标题（如 新增书斋与个人空间）" value={form.title} onChange={(e) => set('title', e.target.value)} />
        <input placeholder="日期（如 2026.12.28）" value={form.date} onChange={(e) => set('date', e.target.value)} />
      </div>
      <textarea className="admin-textarea" style={{ minHeight: '120px' }} placeholder="更新内容（空行分隔多条，只写用户端可见的更新）" value={form.body} onChange={(e) => set('body', e.target.value)} />
      <div className="admin-actions">
        <button className="btn btn-primary" onClick={save}>{editId ? '保存修改' : '添加'}</button>
        {editId ? <button className="btn-ghost" onClick={reset}>取消</button> : null}
      </div>

      <div className="admin-list">
        {items.length === 0 ? <div className="admin-hint" style={{ margin: 0 }}>还没有更新说明。</div> : items.map((c) => (
          <div className="admin-row" key={c.id}>
            <div className="admin-row-main">
              <strong>v{c.version} · {c.title}</strong>
              <span className="admin-row-sub">{c.date}</span>
            </div>
            <div className="admin-row-btns">
              <button className="btn-ghost" onClick={() => { setEditId(c.id); setForm({ version: c.version, title: c.title, date: c.date, body: c.body }); }}>编辑</button>
              <button className="btn-ghost admin-del" onClick={async () => { if (confirm('删除这条更新说明？')) { await deleteChangelog(c.id); flash('已删除'); onReload(); } }}>删除</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 个性化收藏（书斋/片单/歌单/心动墙/足迹/追剧） ---------- */
const COLLECT_TYPES: { key: string; label: string }[] = [
  { key: 'book', label: '书斋' },
  { key: 'movie', label: '片单' },
  { key: 'music', label: '歌单' },
  { key: 'star', label: '心动墙' },
  { key: 'travel', label: '足迹' },
  { key: 'drama', label: '追剧' },
];

function CollectionManager({ items, onReload, flash }: { items: CollectionItem[]; onReload: () => void; flash: (m: string) => void }) {
  const empty = { type: 'book', title: '', subtitle: '', category: '', note: '', cover: '', link: '', rating: '' };
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<number | null>(null);

  function set(f: string, v: string) { setForm((s) => ({ ...s, [f]: v })); }
  function reset() { setForm(empty); setEditId(null); }

  async function save() {
    if (!form.title.trim()) { flash('请填写标题'); return; }
    const ok = await upsertCollection(editId ? { ...form, id: editId } : form);
    flash(ok ? '已保存' : '保存失败');
    if (ok) { reset(); onReload(); }
  }

  return (
    <div className="card admin-panel">
      <h3 className="admin-panel-title">{editId ? '编辑收藏' : '新增收藏'}</h3>
      <div className="admin-hint">书斋里的书籍，以及个人空间里的片单/歌单/心动墙/足迹/追剧，都从这里维护。图片用外链 URL，不占数据库空间。</div>
      <div className="admin-grid">
        <select value={form.type} onChange={(e) => set('type', e.target.value)}>
          {COLLECT_TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
        </select>
        <input placeholder="标题（书名/片名/歌名/地名等，必填）" value={form.title} onChange={(e) => set('title', e.target.value)} />
        <input placeholder="副标题（作者/导演/歌手/领域，选填）" value={form.subtitle} onChange={(e) => set('subtitle', e.target.value)} />
        <input placeholder="分类（书斋可填，如 数学/文学）" value={form.category} onChange={(e) => set('category', e.target.value)} />
        <input placeholder="封面图 URL（选填）" value={form.cover} onChange={(e) => set('cover', e.target.value)} />
        <input placeholder="跳转链接（选填）" value={form.link} onChange={(e) => set('link', e.target.value)} />
        <input placeholder="评分（选填，如 ★★★★★ 或 9.0）" value={form.rating} onChange={(e) => set('rating', e.target.value)} />
      </div>
      <textarea className="admin-textarea" placeholder="一句话点评（选填）" value={form.note} onChange={(e) => set('note', e.target.value)} />
      <div className="admin-actions">
        <button className="btn btn-primary" onClick={save}>{editId ? '保存修改' : '添加'}</button>
        {editId ? <button className="btn-ghost" onClick={reset}>取消</button> : null}
      </div>

      <div className="admin-list">
        {items.length === 0 ? <div className="admin-hint" style={{ margin: 0 }}>还没有收藏内容。</div> : items.map((it) => (
          <div className="admin-row" key={it.id}>
            {it.cover ? <img className="admin-thumb" src={it.cover} alt="" /> : null}
            <div className="admin-row-main">
              <strong>{COLLECT_TYPES.find((t) => t.key === it.type)?.label || it.type} · {it.title}</strong>
              <span className="admin-row-sub">{it.subtitle}{it.category ? ' · ' + it.category : ''}</span>
            </div>
            <div className="admin-row-btns">
              <button className="btn-ghost" onClick={() => { setEditId(it.id); setForm({ type: it.type, title: it.title, subtitle: it.subtitle, category: it.category, note: it.note, cover: it.cover, link: it.link, rating: it.rating }); }}>编辑</button>
              <button className="btn-ghost admin-del" onClick={async () => { if (confirm('删除这条收藏？')) { await deleteCollection(it.id); flash('已删除'); onReload(); } }}>删除</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 友链审核 ---------- */
function FriendLinkManager({ items, onReload, flash }: { items: FriendLink[]; onReload: () => void; flash: (m: string) => void }) {
  async function approve(id: number) {
    const ok = await setFriendLinkStatus(id, 'approved');
    flash(ok ? '已通过' : '操作失败');
    if (ok) onReload();
  }
  async function reject(id: number) {
    const ok = await setFriendLinkStatus(id, 'pending');
    flash(ok ? '已设为待审核' : '操作失败');
    if (ok) onReload();
  }
  async function del(id: number) {
    if (!window.confirm('删除这条友链？')) return;
    const ok = await deleteFriendLink(id);
    flash(ok ? '已删除' : '删除失败');
    if (ok) onReload();
  }

  const pending = items.filter((f) => f.status === 'pending');
  const approved = items.filter((f) => f.status === 'approved');

  return (
    <div className="card admin-panel">
      <h3 className="admin-panel-title">友链审核</h3>
      <div className="admin-hint">访客提交的友链申请在这里审核，通过后才会展示在友链页。</div>

      <h4 style={{ margin: '16px 0 8px', fontSize: '.95rem' }}>待审核（{pending.length}）</h4>
      <div className="admin-list">
        {pending.length === 0 ? <div className="admin-hint" style={{ margin: 0 }}>没有待审核的申请。</div> : pending.map((f) => (
          <div className="admin-row" key={f.id}>
            <div className="admin-row-main">
              <strong>{f.name}</strong>
              <span className="admin-row-sub">{f.url}{f.descr ? ' · ' + f.descr : ''}</span>
            </div>
            <div className="admin-row-btns">
              <button className="btn-ghost" onClick={() => approve(f.id)}>通过</button>
              <button className="btn-ghost admin-del" onClick={() => del(f.id)}>删除</button>
            </div>
          </div>
        ))}
      </div>

      <h4 style={{ margin: '20px 0 8px', fontSize: '.95rem' }}>已通过（{approved.length}）</h4>
      <div className="admin-list">
        {approved.length === 0 ? <div className="admin-hint" style={{ margin: 0 }}>还没有已通过的友链。</div> : approved.map((f) => (
          <div className="admin-row" key={f.id}>
            <div className="admin-row-main">
              <strong>{f.name}</strong>
              <span className="admin-row-sub">{f.url}{f.descr ? ' · ' + f.descr : ''}</span>
            </div>
            <div className="admin-row-btns">
              <button className="btn-ghost" onClick={() => reject(f.id)}>撤回</button>
              <button className="btn-ghost admin-del" onClick={() => del(f.id)}>删除</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
