import Link from 'next/link';
import { getArchive } from '@/lib/data';
import { formatDateDot } from '@/lib/render';
import BackButton from '@/components/BackButton';

export const dynamic = 'force-dynamic';

export default async function ArchivePage() {
  const groups = await getArchive();

  return (
    <div className="page">
      <div className="page-inner narrow">
        <div className="page-head">
          <span className="path-badge">/archive</span>
          <h1>归档</h1>
          <div className="sub" style={{ color: 'var(--ink-3)', fontSize: '.85rem', marginTop: '6px' }}>
            按年份整理的文章索引。
          </div>
        </div>

        {groups.length === 0 ? (
          <div className="card" style={{ padding: '30px', color: 'var(--ink-3)' }}>还没有文章。</div>
        ) : (
          groups.map((g) => (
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
