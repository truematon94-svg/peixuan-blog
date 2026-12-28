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
  const [activeTag, setActiveTag] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const g = await getArchive();
      setGroups(g);
      setLoading(false);
    })();
  }, []);

  // 标签云：统计每篇文章 tags 里每个标签的出现次数
  const tagCloud = useMemo(() => {
    const map = new Map<string, number>();
    for (const g of groups) {
      for (const p of g.posts) {
        for (const t of (p.tags || '').split(/[,，]/)) {
          const name = t.trim();
          if (name) map.set(name, (map.get(name) || 0) + 1);
        }
      }
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [groups]);

  const filtered = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return groups
      .map((g) => ({
        year: g.year,
        posts: g.posts.filter((p) => {
          const tagOk = !activeTag || (p.tags || '').split(/[,，]/).map((t) => t.trim()).includes(activeTag);
          if (!tagOk) return false;
          if (!kw) return true;
          const hay = [p.title, p.category?.name || ''].join(' ').toLowerCase();
          return hay.includes(kw);
        }),
      }))
      .filter((g) => g.posts.length > 0);
  }, [groups, q, activeTag]);

  return (
    <div className="page">
      <div className="page-inner">
        <div className="page-head archive-head">
          <div className="archive-head-left">
            <span className="path-badge">/archive</span>
            <h1>归档</h1>
          </div>
          <div className="archive-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input
              type="text"
              placeholder="搜索标题或分类…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>

        <div className="archive-layout">
          {/* 左栏：标签云 */}
          <aside className="archive-side">
            <div className="card tag-cloud-card">
              <div className="card-title">标签云</div>
              {tagCloud.length ? (
                <div className="tag-cloud">
                  {tagCloud.map((t) => (
                    <button
                      key={t.name}
                      className={`tag-cloud-item${activeTag === t.name ? ' on' : ''}`}
                      onClick={() => setActiveTag(activeTag === t.name ? null : t.name)}
                      style={{ fontSize: `${Math.min(1.15, 0.82 + t.count * 0.06)}rem` }}
                    >
                      <span className="tc-name">{t.name}</span>
                      <span className="tc-count">{t.count}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="about-empty">还没有标签。</div>
              )}
              {activeTag ? (
                <button className="tag-cloud-clear" onClick={() => setActiveTag(null)}>清除筛选</button>
              ) : null}
            </div>
          </aside>

          {/* 右栏：文章列表 */}
          <div className="archive-main">
            {loading ? (
              <div className="card" style={{ padding: '30px', color: 'var(--ink-3)' }}>加载中…</div>
            ) : filtered.length === 0 ? (
              <div className="card" style={{ padding: '30px', color: 'var(--ink-3)' }}>
                {q || activeTag ? '没有匹配的文章。' : '还没有文章。'}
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
          </div>
        </div>

        <div style={{ marginTop: '16px' }}>
          <BackButton />
        </div>
      </div>
    </div>
  );
}
