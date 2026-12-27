import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPost } from '@/lib/data';
import { renderHtml, readingTime, formatDateCn } from '@/lib/render';
import AdminBar from '@/components/AdminBar';

export const dynamic = 'force-dynamic';

export default async function PostDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id: idStr } = await params;
  const id = parseInt(idStr, 10);
  const post = await getPost(id);
  if (!post) notFound();

  return (
    <main className="main-col" style={{ gridColumn: '1 / -1', maxWidth: '760px', margin: '0 auto' }}>
      <AdminBar postId={id} />
      <article className="post card" style={{ padding: '36px' }}>
        <div className="cat">{post.category ? post.category.name : ''}</div>
        <h1>{post.title}</h1>
        <div className="meta">
          <span>{formatDateCn(post.date_added)}</span>
          <span>{readingTime(post.text)} min read</span>
          <span>by Peixuan Li</span>
        </div>
        {post.cover ? <figure className="post-cover"><img src={post.cover} alt={post.title} /></figure> : null}
        <div className="body" dangerouslySetInnerHTML={{ __html: renderHtml(post.text) }} />
      </article>
      <div className="post-nav">
        <Link className="btn" href="/" data-i18n="post.back">← 返回</Link>
      </div>
    </main>
  );
}
