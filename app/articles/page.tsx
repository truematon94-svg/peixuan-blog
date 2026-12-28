import Link from 'next/link';
import { getPosts, getCategoryStats, getPublishHeatmap } from '@/lib/data';
import { formatDateDot, readingTime, wordCount } from '@/lib/render';
import DonutChart from '@/components/DonutChart';
import Heatmap from '@/components/Heatmap';
import AdminBar from '@/components/AdminBar';
import BackButton from '@/components/BackButton';

export const dynamic = 'force-dynamic';

export default async function Articles() {
  const [posts, categoryStats, heatmap] = await Promise.all([
    getPosts(),
    getCategoryStats(),
    getPublishHeatmap(),
  ]);

  return (
    <div className="page">
      <div className="layout-block"></div>
      <div className="page-inner">
        <div className="page-head">
          <h1 data-i18n="articles.title">博客</h1>
        </div>

        <AdminBar />

        <div className="articles-layout">
          <aside className="articles-side">
            <div className="card chart-card">
              <div className="card-title" data-i18n="articles.category">分类占比</div>
              <DonutChart data={categoryStats} />
            </div>
            <div className="card chart-card">
              <div className="card-title" data-i18n="articles.heatmap">发布热力</div>
              <Heatmap data={heatmap} />
            </div>
          </aside>

          <div className="posts-list">
            {posts.length ? posts.map((post) => (
              <Link className="post-row" key={post.id} href={`/posts/${post.id}`}>
                {post.cover ? (
                  <img className="thumb-cover" src={post.cover} alt={post.title} loading="lazy" />
                ) : (
                  <div className="thumb">{post.category ? post.category.name.slice(0, 1) : '文'}</div>
                )}
                <div className="info">
                  <div className="t">{post.title}</div>
                  <div className="meta">
                    <span>{formatDateDot(post.date_added)}</span>
                    <span>{wordCount(post.text)} 字</span>
                    <span>{readingTime(post.text)} 分钟</span>
                  </div>
                  {post.tags ? (
                    <div className="post-tags post-tags-mini">
                      {(post.tags || '').split(/[,，]/).map((t) => t.trim()).filter(Boolean).slice(0, 4).map((t) => (
                        <span className="post-tag" key={t}>{t}</span>
                      ))}
                    </div>
                  ) : null}
                </div>
                {post.category ? <span className="cat">{post.category.name}</span> : null}
              </Link>
            )) : <div className="card" data-i18n="articles.noPosts">还没有文章。</div>}
          </div>
        </div>
        <div style={{ marginTop: '16px' }}>
          <BackButton />
        </div>
      </div>
    </div>
  );
}
