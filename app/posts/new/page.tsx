'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, hasSupabase } from '@/lib/supabase';
import { getCategories } from '@/lib/data';
import { uploadImage } from '@/lib/storage';

type Cat = { id: number; name: string };

export default function NewPostPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState<Cat[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // 上传图片并插入到光标处
  async function onPickImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    const url = await uploadImage(file, 'posts');
    setUploading(false);
    if (!url) { setError('图片上传失败，请确认已创建 blog-images 桶并配置权限。'); return; }
    const ta = textRef.current;
    const insert = `![图片](${url})`;
    if (ta) {
      const start = ta.selectionStart ?? text.length;
      const end = ta.selectionEnd ?? text.length;
      const next = text.slice(0, start) + '\n\n' + insert + '\n\n' + text.slice(end);
      setText(next);
      requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = start + insert.length + 4; });
    } else {
      setText((prev) => (prev ? prev + '\n\n' : '') + insert + '\n\n');
    }
  }

  useEffect(() => {
    getCategories().then(setCategories);
    // 检查登录
    if (!hasSupabase || !supabase) {
      setError('需要配置 Supabase 才能写文章。');
      return;
    }
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push('/login');
    });
  }, [router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    if (!hasSupabase || !supabase) {
      setError('需要配置 Supabase 才能写文章。');
      setLoading(false);
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push('/login'); return; }
    const { error: insErr } = await supabase
      .from('posts')
      .insert({ title, text, owner_id: user.id, category_id: categoryId ? parseInt(categoryId) : null });
    setLoading(false);
    if (insErr) { setError(insErr.message); return; }
    router.push('/');
    router.refresh();
  }

  return (
    <div className="page">
      <div className="page-inner narrow">
        <div className="card form-card">
          <div className="page-head">
            <h1>写文章</h1>
            <div className="sub">支持 ## 标题、&gt; 引用、[[img:文件名]] 配图、$$公式。</div>
          </div>
          <form onSubmit={onSubmit}>
            <div className="form-field">
              <label htmlFor="title">标题</label>
              <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="文章标题" required />
            </div>
            <div className="form-field">
              <label htmlFor="category">分类</label>
              <select id="category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">（无分类）</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="text">正文</label>
              <textarea id="text" ref={textRef} value={text} onChange={(e) => setText(e.target.value)} placeholder="在这里写正文……" required />
              <div className="editor-toolbar">
                <button type="button" className="btn-ghost" onClick={() => fileRef.current?.click()} disabled={uploading}>
                  {uploading ? '上传中…' : '🖼 插入图片'}
                </button>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onPickImage} />
                <span className="gb-note">支持 `![描述](图片地址)` 或 `[[img:文件名]]` 配图、$$公式。</span>
              </div>
            </div>
            {error ? <div className="gb-note" style={{ color: '#e11', marginBottom: '12px' }}>{error}</div> : null}
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? '发布中…' : '发布'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
