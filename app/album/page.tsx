import { getAlbumPosts } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function Album() {
  const posts = await getAlbumPosts();

  return (
    <div className="page">
      <div className="page-inner">
        <div className="page-head">
          <h1 data-i18n="album.title">相册</h1>
        </div>

        {posts.length === 0 ? (
          <div className="card" data-i18n="album.noPhotos">还没有照片。</div>
        ) : (
          <div className="album-feed">
            {posts.map((p) => (
              <article className="card album-post" key={p.id}>
                {p.caption ? <p className="album-post-text">{p.caption}</p> : null}
                <div className={`album-post-grid ${p.photos.length === 1 ? 'single' : ''}`}>
                  {p.photos.map((ph) => (
                    <div className="album-post-photo" key={ph.id}>
                      <img src={ph.image} alt={p.caption || '相册照片'} loading="lazy" decoding="async" />
                    </div>
                  ))}
                </div>
                <div className="album-post-meta">
                  {(p.category || p.location || p.date_taken) ? (
                    <span>
                      {p.category ? <span className="album-meta-chip">{p.category}</span> : null}
                      {p.location ? <span>{p.location}</span> : null}
                      {p.date_taken ? <span>{p.date_taken}</span> : null}
                    </span>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
