import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAlbumPost } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function AlbumDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getAlbumPost(Number(id));
  if (!post) notFound();

  return (
    <div className="page">
      <div className="page-inner narrow">
        <div className="page-head">
          <Link className="back-link" href="/album">← 返回相册</Link>
        </div>

        <article className="card album-detail">
          {post.caption ? <p className="album-detail-text">{post.caption}</p> : null}

          <div className="album-detail-meta">
            {post.category_name ? <span className="album-meta-chip">{post.category_name}</span> : null}
            {post.location ? <span>{post.location}</span> : null}
            {post.date_taken ? <span>{post.date_taken}</span> : null}
          </div>

          <div className="album-detail-grid">
            {post.photos.map((ph) => (
              <div className="album-detail-photo" key={ph.id}>
                <img src={ph.image} alt={post.caption || '相册照片'} loading="lazy" decoding="async" />
              </div>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
