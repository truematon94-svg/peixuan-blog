import Link from 'next/link';
import { getAlbumCategories, getAlbumPosts } from '@/lib/data';
import type { AlbumPost } from '@/lib/data';
import BackButton from '@/components/BackButton';

export const dynamic = 'force-dynamic';

// 从 date_taken 提取年份（如 "2024.05.29" → 2024）
function extractYear(date: string): string | null {
  const m = date.match(/(20\d{2})/);
  return m ? m[1] : null;
}

function PostCard({ p }: { p: AlbumPost }) {
  return (
    <Link className="album-card" href={`/album/${p.id}`}>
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
  );
}

export default async function Album() {
  const [categories, posts] = await Promise.all([getAlbumCategories(), getAlbumPosts()]);

  // 未分类的动态也展示
  const hasUncategorized = posts.some((p) => p.category_id == null);

  return (
    <div className="page">
      <div className="page-inner">
        <div className="page-head">
          <h1 data-i18n="album.title">相册</h1>
        </div>

        {categories.length === 0 && posts.length === 0 ? (
          <div className="card" data-i18n="album.noPhotos">作者还没更新呢，睡一觉起来就发啦 ^^</div>
        ) : (
          <div className="album-cats">
            {categories.map((c) => {
              const matched = posts.filter((p) => p.category_id === c.id);
              const isLife = c.name.trim() === '生活';
              return (
                <section className="album-cat" key={c.id}>
                  <div className="album-cat-head">
                    <h2 className="album-cat-title">{c.name}</h2>
                    <span className="album-cat-count">{matched.length} 条</span>
                  </div>

                  {isLife ? (
                    /* 生活分类：按年份分层，显示年份入口 */
                    <YearEntries posts={matched} />
                  ) : matched.length === 0 ? (
                    <div className="card album-empty">这个分类还空着，作者睡醒就来填啦 ^^</div>
                  ) : (
                    <div className="album-card-grid">
                      {matched.map((p) => <PostCard key={p.id} p={p} />)}
                    </div>
                  )}
                </section>
              );
            })}

            {hasUncategorized ? (
              <section className="album-cat">
                <div className="album-cat-head">
                  <h2 className="album-cat-title">未分类</h2>
                </div>
                <div className="album-card-grid">
                  {posts.filter((p) => p.category_id == null).map((p) => <PostCard key={p.id} p={p} />)}
                </div>
              </section>
            ) : null}
          </div>
        )}
        <div style={{ marginTop: '16px' }}>
          <BackButton />
        </div>
      </div>
    </div>
  );
}

function YearEntries({ posts }: { posts: AlbumPost[] }) {
  // 按年份聚合，年份倒序
  const yearMap = new Map<string, AlbumPost[]>();
  const uncounted: AlbumPost[] = [];
  for (const p of posts) {
    const y = extractYear(p.date_taken);
    if (y) {
      if (!yearMap.has(y)) yearMap.set(y, []);
      yearMap.get(y)!.push(p);
    } else {
      uncounted.push(p);
    }
  }
  const years = Array.from(yearMap.entries()).sort((a, b) => Number(b[0]) - Number(a[0]));

  if (years.length === 0 && uncounted.length === 0) {
    return <div className="card album-empty">这个分类还空着，作者睡醒就来填啦 ^^</div>;
  }

  return (
    <div className="album-year-grid">
      {years.map(([year, list]) => {
        // 取该年份最近的 3 条动态封面图做拍立得叠放
        const covers = list
          .map((p) => p.photos[0]?.image || '')
          .filter(Boolean)
          .slice(0, 3);
        return (
          <Link className="album-year-card" key={year} href={`/album/life/${year}`}>
            <div className="album-year-cover">
              {covers.length === 0 ? (
                <span className="album-year-noimg">无图</span>
              ) : (
                <div className="album-year-polaroids">
                  {covers.map((img, i) => (
                    <div className="album-year-pola" data-i={i} key={i}>
                      <img src={img} alt={`${year} 封面 ${i + 1}`} loading="lazy" decoding="async" />
                    </div>
                  ))}
                </div>
              )}
              <span className="album-year-label">{year}</span>
              <span className="album-year-count">{list.length} 条</span>
            </div>
          </Link>
        );
      })}
      {/* 无日期的动态直接平铺展示，避免丢失 */}
      {uncounted.map((p) => <PostCard key={p.id} p={p} />)}
    </div>
  );
}
