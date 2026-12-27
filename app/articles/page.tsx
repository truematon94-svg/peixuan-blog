import Link from 'next/link';
import { getPosts } from '@/lib/data';
import { formatDateDot, readingTime } from '@/lib/render';

export const dynamic = 'force-dynamic';

export default async function Articles() {
  const posts = await getPosts();

  return (
    <div className="page">
      <div className="layout-block"></div>
      <div className="page-inner">
        <div className="page-head">
          <h1>博客</h1>
          <div className="sub">数学、统计与金融的学习笔记。共 {posts.length} 篇。</div>
        </div>
        <div className="posts-list">
          {posts.length ? posts.map((post) => (
            <Link className="post-row" key={post.id} href={`/posts/${post.id}`}>
              <div className="thumb">{post.category ? post.category.name.slice(0, 1) : '文'}</div>
              <div className="info">
                <div className="t">{post.title}</div>
                <div className="meta">
                  <span>{formatDateDot(post.date_added)}</span>
                  <span>{readingTime(post.text)} min read</span>
                </div>
              </div>
              {post.category ? <span className="cat">{post.category.name}</span> : null}
            </Link>
          )) : <div className="card">还没有文章。</div>}
        </div>
      </div>
    </div>
  );
}
