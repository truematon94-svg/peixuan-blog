'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase, hasSupabase } from '@/lib/supabase';
import { getCategories, getPost } from '@/lib/data';

type Cat = { id: number; name: string };

export default function EditPostPage() {
  const router = useRouter();
  const params = useParams();
  const id = parseInt(params.id as string, 10);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState<Cat[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategories().then(setCategories);
    if (!hasSupabase || !supabase) { setError('需要配置 Supabase 才能编辑。'); setLoading(false); return; }
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { router.push('/login'); return; }
      const { data: post } = await supabase.from('posts').select('*').eq('id', id).single();
      if (!post) { router.push('/'); return; }
      if (post.owner_id !== data.user.id) { setError('你没有权限编辑这篇文章。'); setLoading(false); return; }
      setTitle(post.title);
      setText(post.text);
      setCategoryId(post.category_id ? String(post.category_id) : '');
      setLoading(false);
    });
  }, [id, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    if (!hasSupabase || !supabase) return;
    const { error: updErr } = await supabase
      .from('posts')
      .update({ title, text, category_id: categoryId ? parseInt(categoryId) : null })
      .eq('id', id);
    setLoading(false);
    if (updErr) { setError(updErr.message); return; }
    router.push('/posts/' + id);
    router.refresh();
  }

  return (
    <div className="page">
      <div className="page-inner narrow">
        <div className="card form-card">
          <div className="page-head">
            <h1>编辑文章</h1>
            <div className="sub">支持 ## 标题、&gt; 引用、[[img:文件名]] 配图、$$公式。</div>
          </div>
          {loading && !error ? <div className="gb-note">加载中…</div> : null}
          {error ? <div className="gb-note" style={{ color: '#e11', marginBottom: '12px' }}>{error}</div> : null}
          {!loading && !error ? (
            <form onSubmit={onSubmit}>
              <div className="form-field">
                <label htmlFor="title">标题</label>
                <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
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
                <textarea id="text" value={text} onChange={(e) => setText(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>保存</button>
            </form>
          ) : null}
        </div>
      </div>
    </div>
  );
}
