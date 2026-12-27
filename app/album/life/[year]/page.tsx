import Link from 'next/link';
import type { CSSProperties } from 'react';
import { getAlbumPosts } from '@/lib/data';
import type { AlbumPost } from '@/lib/data';

export const dynamic = 'force-dynamic';

function extractYear(date: string): string | null {
  const m = date.match(/(20\d{2})/);
  return m ? m[1] : null;
}

export default async function LifeYear({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  const posts = await getAlbumPosts();

  // 生活分类 + 该年份的动态
  const lifePosts = posts.filter((p) => {
    // 分类名是「生活」（category_name 来自关联查询）
    if (p.category_name !== '生活') return false;
    return extractYear(p.date_taken) === year;
  });

  // 按日期倒序排（同一年内，日期越新越靠前）
  const sorted = [...lifePosts].sort((a, b) => (b.date_taken || '').localeCompare(a.date_taken || ''));

  return (
    <div className="page">
      <div className="page-inner album-year-page">
        <div className="page-head">
          <Link className="back-link" href="/album">← 返回相册</Link>
        </div>

        <div className="album-cat-head">
          <h1 className="album-cat-title">{year} · 生活</h1>
          <span className="album-cat-count">{sorted.length} 条</span>
        </div>

        {sorted.length === 0 ? (
          <div className="card album-empty">这一年还空着，作者睡醒就来更新啦 ^^</div>
        ) : (
          <div className="album-card-grid">
            {sorted.map((p: AlbumPost, idx: number) => (
              <Link className="album-card album-card-enter" style={{ '--d': idx } as CSSProperties} key={p.id} href={`/album/${p.id}`}>
                {p.photos[0] ? (
                  <div className="album-card-cover">
                    <img src={p.photos[0].image} alt={p.caption || '相册'} loading="lazy" decoding="async" />
                    {p.photos.length > 1 ? <span className="album-card-badge">{p.photos.length} 张</span> : null}
                  </div>
                ) : (
                  <div className="album-card-cover album-card-cover-empty">无图</div>
                )}
                <div className="album-card-body">
                  {p.caption ? <div className="album-card-text">{p.caption}</div> : null}
                  <div className="album-card-meta">
                    {p.location ? <span>{p.location}</span> : null}
                    {p.date_taken ? <span>{p.date_taken}</span> : null}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
