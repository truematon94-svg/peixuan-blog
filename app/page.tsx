import Link from 'next/link';
import { getPosts, getEducations, getStats, getCategories, getPapers, getTags, getNews, getSiteProfile, getAlbumHomeCards, getPublicStats, getPublishHeatmap } from '@/lib/data';
import { formatDateDot } from '@/lib/render';
import WeatherClock from '@/components/WeatherClock';
import Hero from '@/components/Hero';
import SiteStats from '@/components/SiteStats';
import ChangelogPopup from '@/components/ChangelogPopup';
import { CardOrnament, FestivalGreeting } from '@/components/FestivalDetails';
import { shanghaiTime } from '@/lib/theme';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [posts, educations, albumCats, stats, categories, papers, tags, news, profile, pubStats, heatmap] = await Promise.all([
    getPosts(6),
    getEducations(),
    getAlbumHomeCards(),
    getStats(),
    getCategories(),
    getPapers(),
    getTags(),
    getNews(),
    getSiteProfile(),
    getPublicStats(),
    getPublishHeatmap(),
  ]);

  return (
    <>
      <Hero />
      <ChangelogPopup />
      <div className="layout">
        {/* 左栏 */}
        <aside className="left-col">
          <div className="card profile-card reveal">
            <CardOrnament card="profile" />
            <img className="avatar" src="/static/blogs/img/avatar.jpg" alt="Peixuan Li" />
            <div className="name">Peixuan Li<span className="zh">（李沛轩）</span></div>
            <div className="sign">
              <span lang="en">Residual tells the truth.</span>
              <span>（残差中藏有真相）</span>
            </div>
            <div className="socials">
              <a href="https://github.com/truematon94-svg" target="_blank" rel="noopener" title="GitHub" aria-label="GitHub">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" /></svg>
              </a>
              <a className="xhs" href="https://www.xiaohongshu.com/user/profile/60bb880a000000002002b824" target="_blank" rel="noopener" title="小红书" aria-label="小红书">
                <span className="xhs-word">红</span>
              </a>
              <a className="copy-email" href="mailto:truematon94@126.com" data-email="truematon94@126.com" title="邮箱" aria-label="邮箱">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
              </a>
              <a href="/static/blogs/files/resume.pdf" target="_blank" rel="noopener" title="简历" aria-label="简历">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M8 13h8M8 17h5" /></svg>
              </a>
            </div>
            <div className="stats">
              <div className="stat"><div className="num">4</div><div className="lbl" data-i18n="home.projects">项目</div></div>
              <div className="stat"><div className="num">{stats.totalPosts}</div><div className="lbl" data-i18n="home.postsStat">随笔</div></div>
              <div className="stat"><div className="num">{stats.photosCount || 4}</div><div className="lbl" data-i18n="home.photosStat">照片</div></div>
            </div>
          </div>

          <div className="card side-card reveal">
            <CardOrnament card="education" />
            <div className="card-title" data-i18n="home.edu">教育经历</div>
            <div className="edu-timeline">
              {educations.length ? educations.map((e) => (
                <div className="edu-node" key={e.id}>
                  <div className="edu-dot"></div>
                  <div className="edu-content">
                    <div className="edu-time">{e.start_date}{e.end_date ? ' — ' + e.end_date : ''}</div>
                    <div className="edu-school">
                      <span className="edu-name">{e.school}</span>
                      {e.degree ? <span className="edu-badge">{e.degree}</span> : null}
                    </div>
                    {e.college ? <div className="edu-college">{e.college}</div> : null}
                    <div className="edu-major">{e.major}</div>
                    {e.description ? <div className="edu-desc">{e.description}</div> : null}
                  </div>
                </div>
              )) : <div className="edu-node"><div className="edu-content"><div className="edu-name" data-i18n="home.noEdu">暂无教育经历</div></div></div>}
            </div>
          </div>

          <SiteStats
            today={shanghaiTime(new Date()).toISOString().slice(0, 10)}
            totalWords={pubStats.totalWords}
            totalMessages={pubStats.totalMessages}
            siteDays={pubStats.siteDays}
            totalReadSeconds={pubStats.totalReadSeconds}
            heatmap={heatmap}
          />
        </aside>

        {/* 中栏 */}
        <main className="main-col">
          <section className="card intro-card reveal">
            <CardOrnament card="intro" />
            <h1>{profile.title}</h1>
            <FestivalGreeting />
            {profile.body.split(/\n+/).filter((p) => p.trim()).map((para, i) => (
              <p key={i}>{para.trim()}</p>
            ))}
            <div className="tags">
              {tags.length ? tags.map((t) => (
                <span className="tag" key={t.id}>{t.name}</span>
              )) : null}
            </div>
          </section>

          <section className="card reveal">
            <div className="section-head">
              <h2 data-i18n="home.papers">论文与代表研究</h2>
              <CardOrnament card="research" />
              <span className="en">Research</span>
              <a className="more" href="/research" data-i18n="home.allResearch">全部科研 →</a>
            </div>
            <div className="papers">
              {papers.length ? papers.map((p) => (
                <a className="paper" key={p.id} href={p.link || '#'} target="_blank" rel="noopener">
                  <div className="thumb">{p.title ? p.title.slice(0, 1) : '研'}</div>
                  <div className="info">
                    <h3>{p.title}</h3>
                    <div className="meta">{p.tag ? <span className="tag">{p.tag}</span> : null}{p.period}</div>
                    <div className="abs">{p.abstract}</div>
                  </div>
                </a>
              )) : <div className="card" data-i18n="home.noPapers">还没有研究项目。</div>}
            </div>
          </section>

          <section className="card reveal">
            <div className="section-head">
              <h2 data-i18n="home.posts">最新随笔</h2>
              <CardOrnament card="notes" />
              <span className="en">Posts</span>
              <a className="more" href="/articles" data-i18n="home.allPosts">全部文章 →</a>
            </div>
            <div className="posts">
              {posts.length ? posts.map((post) => (
                <Link className="post-row" key={post.id} href={`/posts/${post.id}`}>
                  <span className="date">{formatDateDot(post.date_added)}</span>
                  <span className="t">{post.title}</span>
                  {post.category ? <span className="cat">{post.category.name}</span> : null}
                </Link>
              )) : <div className="card" data-i18n="home.noPosts">还没有文章。</div>}
            </div>
          </section>
        </main>

        {/* 右栏 */}
        <aside className="side-col">
          <WeatherClock />
          <div className="card reveal">
            <div className="card-title"><span data-i18n="home.photos">影像手记</span><CardOrnament card="gallery" /> <a className="more" href="/album" data-i18n="home.viewAll">查看全部 →</a></div>
            {albumCats.length === 0 ? (
              <div style={{ fontSize: '.84rem', color: 'var(--ink-3)' }}>作者还没更新呢，睡一觉起来就发啦 ^^</div>
            ) : (
              <div className="home-album">
                {albumCats.map((c: any) => (
                  <div className="home-album-col" key={c.id}>
                    <div className="home-album-col-head">
                      <span className="home-album-col-title">{c.name}</span>
                      <Link className="home-album-col-more" href="/album">查看全部 →</Link>
                    </div>
                    <div className="home-album-cards">
                      {c.cards.length === 0 ? (
                        <div style={{ fontSize: '.8rem', color: 'var(--ink-3)' }}>还没更新呢，睡一觉起来作者就发啦 ^^</div>
                      ) : c.cards.slice(0, 3).map((card: any) => (
                        <Link className="home-album-card" key={card.id} href={`/album/${card.id}`}>
                          <div className="home-album-card-cover">
                            <img src={card.cover} alt={card.caption} loading="lazy" decoding="async" />
                            {card.count > 1 ? <span className="album-card-badge">{card.count} 张</span> : null}
                          </div>
                          <div className="home-album-card-info">
                            {card.caption ? <div className="home-album-card-text">{card.caption}</div> : null}
                            <div className="home-album-card-foot">
                              <span>{[card.date_taken, card.location].filter(Boolean).join(' · ') || ' '}</span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card reveal">
            <div className="card-title"><span data-i18n="home.news">个人新闻</span><CardOrnament card="news" /> <a className="more" href="/news" data-i18n="home.allNews">全部新闻 →</a></div>
            {news.length === 0 ? (
              <div style={{ fontSize: '.84rem', color: 'var(--ink-3)' }}>还没有新闻，等有好消息第一时间更新 ^^</div>
            ) : (
              <div className="home-news">
                {news.slice(0, 7).map((n) => (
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
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
