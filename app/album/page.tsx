import { getPhotos } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function Album() {
  const photos = await getPhotos();

  // 按分组聚合：保持 getPhotos 返回顺序（order 降序），同一分组的照片归到一起
  const groups: { category: string; items: typeof photos }[] = [];
  const index = new Map<string, number>();
  for (const ph of photos) {
    const key = ph.category && ph.category.trim() ? ph.category.trim() : '未分组';
    let gi = index.get(key);
    if (gi === undefined) {
      gi = groups.length;
      index.set(key, gi);
      groups.push({ category: key, items: [] });
    }
    groups[gi].items.push(ph);
  }

  return (
    <div className="page">
      <div className="page-inner">
        <div className="page-head">
          <h1 data-i18n="album.title">相册</h1>
        </div>

        {photos.length === 0 ? (
          <div className="card" data-i18n="album.noPhotos">还没有照片。</div>
        ) : (
          <div className="album-timeline">
            {groups.map((g) => (
              <section className="album-group" key={g.category}>
                <div className="album-group-head">
                  <h2 className="album-group-title">{g.category}</h2>
                  <span className="album-group-count">{g.items.length} 张</span>
                </div>
                <div className="photo-grid">
                  {g.items.map((ph) => (
                    <div className="photo-item" key={ph.id}>
                      <img src={ph.image} alt={ph.title} loading="lazy" decoding="async" />
                      <div className="cap">
                        <div>{ph.caption || ph.title}</div>
                        {ph.location || ph.date_taken ? (
                          <div className="loc">{ph.location}{ph.date_taken ? (ph.location ? ' · ' : '') + ph.date_taken : ''}</div>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
