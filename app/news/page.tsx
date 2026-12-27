import { getNews } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function NewsPage() {
  const news = await getNews();

  return (
    <div className="page">
      <div className="layout-block"></div>
      <div className="page-inner">
        <div className="page-head">
          <h1 data-i18n="home.news">个人新闻</h1>
          <div className="sub" style={{ color: 'var(--ink-3)', fontSize: '.85rem', marginTop: '6px' }}>
            奖学金、实习、竞赛获奖、留学 offer 等个人进展。
          </div>
        </div>

        {news.length === 0 ? (
          <div className="card" style={{ padding: '30px', color: 'var(--ink-3)' }}>
            还没有新闻，等有好消息第一时间更新 ^^
          </div>
        ) : (
          <div className="card reveal">
            <div className="home-news">
              {news.map((n) => (
                <a className="home-news-row" key={n.id} href={n.link || undefined} target={n.link ? '_blank' : undefined} rel={n.link ? 'noopener' : undefined}>
                  <span className="home-news-node">
                    <span className="home-news-dot"></span>
                  </span>
                  <span className="home-news-body">
                    <span className="home-news-date">{n.date}</span>
                    <span className="home-news-text">
                      {n.tag ? <span className="home-news-tag">{n.tag}</span> : null}
                      {n.title}
                    </span>
                    {n.descr ? <span className="home-news-desc">{n.descr}</span> : null}
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
