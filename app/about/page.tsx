import Link from 'next/link';
import { getSiteProfile } from '@/lib/data';
import BackButton from '@/components/BackButton';

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const profile = await getSiteProfile();

  return (
    <div className="page">
      <div className="page-inner narrow">
        <div className="page-head">
          <span className="path-badge">/about</span>
          <h1>关于我</h1>
          <div className="sub" style={{ color: 'var(--ink-3)', fontSize: '.85rem', marginTop: '6px' }}>
            About me · 我是谁，我在做什么
          </div>
        </div>

        <div className="card about-card">
          <div className="about-hero">
            <img className="avatar" src="/static/blogs/img/avatar.jpg" alt="Peixuan Li" />
            <div>
              <div className="name" style={{ fontSize: '1.4rem', fontWeight: 600, fontFamily: 'var(--serif)' }}>
                Peixuan Li<span className="zh" style={{ fontSize: '1rem', color: 'var(--ink-3)' }}>（李沛轩）</span>
              </div>
              <div className="sign" style={{ color: 'var(--ink-2)', marginTop: '4px' }}>
                What the model misses is where I look.
              </div>
            </div>
          </div>

          <div className="about-body">
            {profile.body.split(/\n+/).filter((p) => p.trim()).map((para, i) => (
              <p key={i}>{para.trim()}</p>
            ))}
          </div>

          <div className="about-actions" style={{ marginTop: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link className="btn btn-primary" href="/cv">查看简历</Link>
            <Link className="btn" href="/stack">技术栈</Link>
          </div>
        </div>

        <div style={{ marginTop: '16px' }}>
          <BackButton />
        </div>
      </div>
    </div>
  );
}
