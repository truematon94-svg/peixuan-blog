'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, hasSupabase } from '@/lib/supabase';
import { getCategories } from '@/lib/data';

type Cat = { id: number; name: string };

export default function NewPostPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState<Cat[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
              <textarea id="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="在这里写正文……" required />
            </div>
            {error ? <div className="gb-note" style={{ color: '#e11', marginBottom: '12px' }}>{error}</div> : null}
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? '发布中…' : '发布'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
