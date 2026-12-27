'use client';

// 管理员工具栏：登录后显示，提供文章编辑/删除等操作
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase, hasSupabase } from '@/lib/supabase';
import { deletePost } from '@/lib/data';
import { useLanguage } from '@/lib/i18n';

export default function AdminBar({ postId }: { postId?: number }) {
  const router = useRouter();
  const [lang, t] = useLanguage();
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    if (hasSupabase && supabase) {
      supabase.auth.getUser().then(({ data }) => setLoggedIn(Boolean(data.user)));
    }
  }, []);

  if (!loggedIn) return null;

  async function onDelete() {
    if (!postId) return;
    if (!window.confirm(t('确定删除这篇文章？此操作不可恢复。', 'Delete this post? This cannot be undone.'))) return;
    const ok = await deletePost(postId);
    if (!ok) {
      window.alert(t('删除失败，请稍后重试。', 'Delete failed, please try again.'));
      return;
    }
    router.push('/articles');
    router.refresh();
  }

  return (
    <div className="admin-bar">
      <Link className="admin-btn" href="/posts/new">{t('＋ 写文章', '＋ New post')}</Link>
      {postId ? (
        <>
          <Link className="admin-btn" href={`/posts/${postId}/edit`}>{t('✎ 编辑', '✎ Edit')}</Link>
          <button className="admin-btn admin-del" onClick={onDelete}>{t('🗑 删除', '🗑 Delete')}</button>
        </>
      ) : null}
    </div>
  );
}
