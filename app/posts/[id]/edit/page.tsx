'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase, hasSupabase } from '@/lib/supabase';
import { getCategories } from '@/lib/data';
import PostEditor from '@/components/PostEditor';

type Cat = { id: number; name: string };

export default function EditPostPage() {
  const router = useRouter();
  const params = useParams();
  const id = parseInt(params.id as string, 10);
  const [categories, setCategories] = useState<Cat[]>([]);
  const [initial, setInitial] = useState<{ title: string; text: string; categoryId: string; cover: string; date: string; tags: string; visibility: string } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getCategories().then(setCategories);
    if (!hasSupabase || !supabase) { setError('需要配置 Supabase 才能编辑。'); setLoading(false); return; }
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { router.push('/login'); return; }
      const { data: post } = await supabase.from('posts').select('*').eq('id', id).single();
      if (!post) { router.push('/'); return; }
      if (post.owner_id !== data.user.id) { setError('你没有权限编辑这篇文章。'); setLoading(false); return; }
      setInitial({
        title: post.title,
        text: post.text,
        categoryId: post.category_id ? String(post.category_id) : '',
        cover: post.cover || '',
        date: post.date_added ? String(post.date_added).slice(0, 10) : '',
        tags: post.tags || '',
        visibility: post.visibility || 'public',
      });
      setLoading(false);
    });
  }, [id, router]);

  async function handleSubmit(payload: { title: string; text: string; categoryId: string; cover: string; date: string; tags: string; visibility: string }) {
    setError('');
    setSaving(true);
    if (!hasSupabase || !supabase) return;
    const updateRow: Record<string, unknown> = {
      title: payload.title,
      text: payload.text,
      cover: payload.cover,
      category_id: payload.categoryId ? parseInt(payload.categoryId) : null,
      tags: payload.tags || '',
      visibility: payload.visibility || 'public',
    };
    if (payload.date) {
      updateRow.date_added = new Date(payload.date + 'T12:00:00').toISOString();
    }
    const { error: updErr } = await supabase
      .from('posts')
      .update(updateRow)
      .eq('id', id);
    setSaving(false);
    if (updErr) { setError(updErr.message); return; }
    router.push('/posts/' + id);
    router.refresh();
  }

  return (
    <div className="page">
      <div className="page-inner">
        <div className="card form-card form-card-wide">
          <div className="page-head">
            <h1>编辑文章</h1>
          </div>
          {loading && !error ? <div className="gb-note">加载中…</div> : null}
          {error && !initial ? <div className="gb-note" style={{ color: '#e11', marginBottom: '12px' }}>{error}</div> : null}
          {!loading && initial ? (
            <PostEditor
              initialTitle={initial.title}
              initialText={initial.text}
              initialCategoryId={initial.categoryId}
              initialCover={initial.cover}
              initialDate={initial.date}
              initialTags={initial.tags}
              initialVisibility={initial.visibility}
              categories={categories}
              submitting={saving}
              submitLabel="保存"
              onSubmit={handleSubmit}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
