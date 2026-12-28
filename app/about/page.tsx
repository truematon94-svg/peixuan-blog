import Link from 'next/link';
import { getSiteProfile, getTags } from '@/lib/data';
import BackButton from '@/components/BackButton';

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const profile = await getSiteProfile();
  const tags = await getTags();

  const aboutTags = (profile.about_tags || '')
    .split(/[,，]/)
    .map((t) => t.trim())
    .filter(Boolean);

  const aboutSite = profile.about_site || '';
  const aboutMe = profile.body || '';

  return (
    <div className="page">
      <div className="page-inner">
        <div className="page-head">
          <span className="path-badge">/about</span>
          <h1>关于我</h1>
        </div>

        <div className="about-layout">
          {/* 左栏：名片 + 个人标签 */}
          <aside className="about-side">
            <div className="card about-card">
              <img className="avatar" src={profile.avatar} alt="Peixuan Li" />
              <div className="name">Peixuan Li<span className="zh">（李沛轩）</span></div>
              {profile.signature ? <div className="sign">{profile.signature}</div> : null}
              <div className="about-socials">
                <a href="https://github.com/truematon94-svg" target="_blank" rel="noopener" title="GitHub">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" /></svg>
                </a>
                <a className="xhs" href="https://www.xiaohongshu.com/user/profile/60bb880a000000002002b824" target="_blank" rel="noopener" title="小红书">
                  <span className="xhs-word">红</span>
                </a>
                <a className="copy-email" href="mailto:truematon94@126.com" title="邮箱">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
                </a>
              </div>
            </div>

            <div className="card about-card">
              <div className="card-title">个人标签</div>
              {aboutTags.length ? (
                <div className="tags">
                  {aboutTags.map((t) => <span className="tag" key={t}>{t}</span>)}
                </div>
              ) : tags.length ? (
                <div className="tags">
                  {tags.map((t) => <span className="tag" key={t.id}>{t.name}</span>)}
                </div>
              ) : (
                <div className="about-empty">还没设置标签。</div>
              )}
            </div>
          </aside>

          {/* 右栏：关于本站 + 关于我 */}
          <div className="about-main">
            <div className="card about-section">
              <h2 className="about-section-title">关于本站</h2>
              {aboutSite ? (
                aboutSite.split(/\n+/).filter((p) => p.trim()).map((para, i) => (
                  <p key={i}>{para.trim()}</p>
                ))
              ) : (
                <div className="about-empty">还没有填写关于本站的介绍。</div>
              )}
            </div>

            <div className="card about-section">
              <h2 className="about-section-title">关于我</h2>
              {aboutMe.split(/\n+/).filter((p) => p.trim()).map((para, i) => (
                <p key={i}>{para.trim()}</p>
              ))}
            </div>

            <div className="about-actions">
              <Link className="btn btn-primary" href="/cv">查看简历</Link>
              <Link className="btn" href="/stack">技术栈</Link>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '16px' }}>
          <BackButton />
        </div>
      </div>
    </div>
  );
}
