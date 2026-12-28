import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPost } from '@/lib/data';
import { renderHtml, readingTime, formatDateCn, extractToc, wordCount } from '@/lib/render';
import AdminBar from '@/components/AdminBar';
import Toc from '@/components/Toc';
import ReadingTracker from '@/components/ReadingTracker';
import AdminReadingBar from '@/components/AdminReadingBar';
import PrivateGate from '@/components/PrivateGate';

export const dynamic = 'force-dynamic';

export default async function PostDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id: idStr } = await params;
  const id = parseInt(idStr, 10);
  // 用 includePrivate 读取，私密文章的访问控制交给前端 PrivateGate 判断
  const post = await getPost(id, true);
  if (!post) notFound();

  const tocItems = extractToc(post.text);
  const tags = (post.tags || '').split(/[,，]/).map((t) => t.trim()).filter(Boolean);
  const isPrivate = post.visibility === 'private';

  return (
    <PrivateGate isPrivate={isPrivate}>
    <main className="post-layout">
      <AdminBar postId={id} />
      {tocItems.length > 0 ? (
        <aside className="toc-side">
          <Toc items={tocItems} />
        </aside>
      ) : null}
      <article className="post card" style={{ padding: '36px' }}>
        <div className="cat">
          {post.category ? post.category.name : ''}
          {isPrivate ? <span className="gb-private-tag" style={{ marginLeft: '8px' }}>🔒 私密</span> : null}
        </div>
        <h1>{post.title}</h1>
        <div className="meta">
          <span>{formatDateCn(post.date_added)}</span>
          <span>{wordCount(post.text)} 字</span>
          <span>{readingTime(post.text)} 分钟</span>
          <span>by Peixuan Li</span>
        </div>
        {tags.length > 0 ? (
          <div className="post-tags">
            {tags.map((t) => <span className="post-tag" key={t}>{t}</span>)}
          </div>
        ) : null}
        {post.cover ? <figure className="post-cover"><img src={post.cover} alt={post.title} /></figure> : null}
        <div className="body" dangerouslySetInnerHTML={{ __html: renderHtml(post.text) }} />
        <AdminReadingBar postId={id} />
      </article>
      <div className="post-nav">
        <Link className="btn" href="/" data-i18n="post.back">← 返回</Link>
      </div>
      <ReadingTracker postId={id} />
    </main>
    </PrivateGate>
  );
}
