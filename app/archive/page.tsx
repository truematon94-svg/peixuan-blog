'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { getArchive } from '@/lib/data';
import { formatDateDot } from '@/lib/render';
import type { ArchiveGroup } from '@/lib/data';
import BackButton from '@/components/BackButton';

export const dynamic = 'force-dynamic';

export default function ArchivePage() {
  const [groups, setGroups] = useState<ArchiveGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  useEffect(() => {
    (async () => {
      const g = await getArchive();
      setGroups(g);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    const kw = q.trim().toLowerCase();
    if (!kw) return groups;
    return groups
      .map((g) => ({
        year: g.year,
        posts: g.posts.filter((p) => {
          const hay = [p.title, p.category?.name || ''].join(' ').toLowerCase();
          return hay.includes(kw);
        }),
      }))
      .filter((g) => g.posts.length > 0);
  }, [groups, q]);

  return (
    <div className="page">
      <div className="page-inner narrow">
        <div className="page-head">
          <span className="path-badge">/archive</span>
          <h1>归档</h1>
        </div>

        <div className="archive-search">
          <input
            type="text"
            placeholder="搜索文章标题或分类…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="card" style={{ padding: '30px', color: 'var(--ink-3)' }}>加载中…</div>
        ) : filtered.length === 0 ? (
          <div className="card" style={{ padding: '30px', color: 'var(--ink-3)' }}>
            {q ? '没有匹配的文章。' : '还没有文章。'}
          </div>
        ) : (
          filtered.map((g) => (
            <div className="card archive-group reveal" key={g.year}>
              <div className="archive-year">
                {g.year}
                <span className="archive-count">{g.posts.length} 篇</span>
              </div>
              <div className="archive-list">
                {g.posts.map((p) => (
                  <Link className="archive-row" key={p.id} href={`/posts/${p.id}`}>
                    <span className="archive-date">{formatDateDot(p.date_added)}</span>
                    <span className="archive-title">{p.title}</span>
                    {p.category ? <span className="archive-cat">{p.category.name}</span> : null}
                  </Link>
                ))}
              </div>
            </div>
          ))
        )}

        <div style={{ marginTop: '16px' }}>
          <BackButton />
        </div>
      </div>
    </div>
  );
}
