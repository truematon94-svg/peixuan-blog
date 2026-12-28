'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, hasSupabase } from '@/lib/supabase';
import { getCategories } from '@/lib/data';
import PostEditor from '@/components/PostEditor';

type Cat = { id: number; name: string };

export default function NewPostPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Cat[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getCategories().then(setCategories);
    if (!hasSupabase || !supabase) {
      setError('需要配置 Supabase 才能写文章。');
      return;
    }
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push('/login');
    });
  }, [router]);

  async function handleSubmit(payload: { title: string; text: string; categoryId: string; cover: string; date: string; tags: string; visibility: string }) {
    setError('');
    setLoading(true);
    if (!hasSupabase || !supabase) { setError('需要配置 Supabase 才能写文章。'); setLoading(false); return; }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push('/login'); return; }
    const insertRow: Record<string, unknown> = {
      title: payload.title,
      text: payload.text,
      cover: payload.cover,
      owner_id: user.id,
      category_id: payload.categoryId ? parseInt(payload.categoryId) : null,
      tags: payload.tags || '',
      visibility: payload.visibility || 'public',
    };
    if (payload.date) {
      insertRow.date_added = new Date(payload.date + 'T12:00:00').toISOString();
    }
    const { error: insErr } = await supabase
      .from('posts')
      .insert(insertRow);
    setLoading(false);
    if (insErr) { setError(insErr.message); return; }
    router.push('/');
    router.refresh();
  }

  return (
    <div className="page">
      <div className="page-inner">
        <div className="card form-card form-card-wide">
          <div className="page-head">
            <h1>写文章</h1>
          </div>
          {error ? <div className="gb-note" style={{ color: '#e11', marginBottom: '12px' }}>{error}</div> : null}
          <PostEditor
            categories={categories}
            submitting={loading}
            submitLabel="发布"
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
}
