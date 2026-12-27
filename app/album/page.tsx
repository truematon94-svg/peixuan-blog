import Link from 'next/link';
import { getAlbumCategories, getAlbumPosts } from '@/lib/data';

export const dynamic = 'force-dynamic';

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
          <div className="card" data-i18n="album.noPhotos">还没有照片。</div>
        ) : (
          <div className="album-cats">
            {categories.map((c) => {
              const matched = posts.filter((p) => p.category_id === c.id);
              return (
                <section className="album-cat" key={c.id}>
                  <div className="album-cat-head">
                    <h2 className="album-cat-title">{c.name}</h2>
                    <span className="album-cat-count">{matched.length} 条</span>
                  </div>
                  {matched.length === 0 ? (
                    <div className="card album-empty">该分类下还没有动态。</div>
                  ) : (
                    <div className="album-card-grid">
                      {matched.map((p) => (
                        <Link className="album-card" key={p.id} href={`/album/${p.id}`}>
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
                </section>
              );
            })}

            {hasUncategorized ? (
              <section className="album-cat">
                <div className="album-cat-head">
                  <h2 className="album-cat-title">未分类</h2>
                </div>
                <div className="album-card-grid">
                  {posts.filter((p) => p.category_id == null).map((p) => (
                    <Link className="album-card" key={p.id} href={`/album/${p.id}`}>
                      {p.photos[0] ? (
                        <div className="album-card-cover">
                          <img src={p.photos[0].image} alt={p.caption || '相册'} loading="lazy" decoding="async" />
                          {p.photos.length > 1 ? <span className="album-card-badge">{p.photos.length} 张</span> : null}
                        </div>
                      ) : <div className="album-card-cover album-card-cover-empty">无图</div>}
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
              </section>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
