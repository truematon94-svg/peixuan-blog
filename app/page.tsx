import Link from 'next/link';
import { getPosts, getEducations, getPhotos, getStats, getCategories } from '@/lib/data';
import { formatDateDot } from '@/lib/render';
import WeatherClock from '@/components/WeatherClock';
import Hero from '@/components/Hero';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [posts, educations, photos, stats, categories] = await Promise.all([
    getPosts(6),
    getEducations(),
    getPhotos(6),
    getStats(),
    getCategories(),
  ]);

  return (
    <>
      <Hero />
      <div className="layout">
        {/* 左栏 */}
        <aside className="left-col">
          <div className="card profile-card reveal">
            <img className="avatar" src="/static/blogs/img/avatar.jpg" alt="Peixuan Li" />
            <div className="name">Peixuan Li<span className="zh">（李沛轩）</span></div>
            <div className="sign">What the model misses is where I look.</div>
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
        </aside>

        {/* 中栏 */}
        <main className="main-col">
          <section className="card intro-card reveal">
            <h1>你好，我是李沛轩。</h1>
            <p>深圳大学经济学院金融学（创新班）在读，同时修读数学科学学院数学与应用数学双学位，预计 2029 年毕业。方向是量化策略与量化研究，日常在因子挖掘、多因子组合和机器学习选股之间来回折腾。</p>
            <p>GPA 4.17 / 4.50，专业排名第一；拿过 2026 美国大学生数学建模竞赛（MCM/ICM）H 奖和全国大学生数学建模竞赛省级奖项。</p>
            <p>做过的方向：用 MASTER 等八类机器学习模型做沪深 300 选股，复现 SUE / PEAD 业绩超预期与日频量价反转因子，以及沪深 300 多因子组合与约束型指数增强。喜欢把「策略复现 → 样本外验证 → 因子衰减」这一整套流程跑通，看看一个 alpha 到底能活多久——因为比起模型在样本内多好看，我更在意它在样本外还剩多少。</p>
            <p>工具栈上，Python 是主力，pandas / NumPy / PyTorch / LightGBM 用得最熟，配 SQL 取数、LaTeX 写论文、Zotero 管文献，Git / GitHub 做版本管理。</p>
            <p>不写代码的时候，我听音乐、一个人去旅行，或找一家安静的咖啡馆坐一下午。</p>
            <div className="tags">
              <span className="tag">量化研究</span>
              <span className="tag">多因子</span>
              <span className="tag">机器学习</span>
              <span className="tag">Python</span>
              <span className="tag">PyTorch</span>
              <span className="tag">LightGBM</span>
            </div>
          </section>

          <section className="card reveal">
            <div className="section-head">
              <h2 data-i18n="home.papers">论文与代表研究</h2>
              <span className="en">Research</span>
              <a className="more" href="/research" data-i18n="home.allResearch">全部科研 →</a>
            </div>
            <div className="papers">
              <a className="paper" href="https://github.com/truematon94-svg/a-share-ml-return-prediction" target="_blank" rel="noopener">
                <div className="thumb">机</div>
                <div className="info">
                  <h3>市场感知与多股票关联的机器学习选股研究</h3>
                  <div className="meta"><span className="tag">个人项目</span>2026.11 至今</div>
                  <div className="abs">在沪深 300 日频面板上统一信息集，比较 OLS、Ridge、LightGBM、XGBoost、MLP、Transformer 与 MASTER 八类模型，并以冻结锁箱检验真实可交易收益。</div>
                </div>
              </a>
              <a className="paper" href="https://github.com/truematon94-svg/csi300-multifactor-alpha-enhancement" target="_blank" rel="noopener">
                <div className="thumb">因</div>
                <div className="info">
                  <h3>沪深 300 多因子 Alpha 与约束型指数增强</h3>
                  <div className="meta"><span className="tag">个人项目</span>2026.11</div>
                  <div className="abs">构建 9 个价值、质量、成长、动量、低波与流动性因子，完成中性化与 RankICIR 检验，并在个股主动权重、行业偏离与换手约束下做指数增强回测。</div>
                </div>
              </a>
              <a className="paper" href="https://github.com/truematon94-svg/a-share-sue-pead-replication" target="_blank" rel="noopener">
                <div className="thumb">事</div>
                <div className="info">
                  <h3>A 股事件因子复现与样本外衰减研究</h3>
                  <div className="meta"><span className="tag">个人项目</span>2026.11</div>
                  <div className="abs">复现 SUE / PEAD 业绩超预期与公告后漂移因子，RankIC 与研报基本一致；将研究窗口外推至 2021–2025，检验信号在样本外的衰减。</div>
                </div>
              </a>
            </div>
          </section>

          <section className="card reveal">
            <div className="section-head">
              <h2 data-i18n="home.posts">最新随笔</h2>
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
            <div className="card-title"><span data-i18n="home.photos">最新影像</span> <a className="more" href="/album" data-i18n="home.viewAll">查看全部 →</a></div>
            <div className="photo-mini">
              {photos.length ? photos.map((ph) => (
                <Link key={ph.id} href="/album">
                  <img src={ph.image} alt={ph.title} loading="lazy" decoding="async" />
                  <span className="cap">{ph.caption || ph.title}</span>
                </Link>
              )) : <div style={{ fontSize: '.84rem', color: 'var(--ink-3)' }}>还没有照片。</div>}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
