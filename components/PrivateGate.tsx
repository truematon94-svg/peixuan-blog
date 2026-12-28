'use client';

// 私密文章访问门：未登录访客访问私密文章时，显示"无权限"提示
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase, hasSupabase } from '@/lib/supabase';

export default function PrivateGate({ isPrivate, children }: { isPrivate: boolean; children: React.ReactNode }) {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isPrivate) { setAuthed(true); return; }
    if (hasSupabase && supabase) {
      supabase.auth.getUser().then(({ data }) => setAuthed(Boolean(data.user)));
    } else {
      setAuthed(false);
    }
  }, [isPrivate]);

  // 非私密文章，或已登录，正常显示
  if (!isPrivate || authed === true) return <>{children}</>;

  // 还在判断登录态
  if (authed === null) {
    return <div className="page"><div className="page-inner"><div className="gb-note" style={{ padding: '40px 0' }}>加载中…</div></div></div>;
  }

  // 未登录访问私密文章
  return (
    <div className="page">
      <div className="page-inner" style={{ textAlign: 'center', paddingTop: '80px' }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔒</div>
        <h1 style={{ marginBottom: '12px' }}>这篇文章是私密的</h1>
        <p style={{ color: 'var(--ink-3)', marginBottom: '24px' }}>作者暂未公开这篇文章，或仅限自己查看。</p>
        <Link className="btn" href="/articles">← 返回博客</Link>
      </div>
    </div>
  );
}
