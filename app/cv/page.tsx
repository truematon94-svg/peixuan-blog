import { getEducations } from '@/lib/data';
import BackButton from '@/components/BackButton';

export const dynamic = 'force-dynamic';

export default async function CV() {
  const educations = await getEducations();

  return (
    <div className="page">
      <div className="page-inner narrow">
        <div className="cv-head">
          <img className="avatar" src="/static/blogs/img/avatar.jpg" alt="头像" />
          <div>
            <h1>Peixuan Li</h1>
            <div className="tagline">maths &amp; stats &amp; fin</div>
            <div className="contact">
              <a href="https://github.com/truematon94-svg" target="_blank">GitHub</a>
              <a className="copy-email" data-email="truematon94@gmail.com" href="javascript:void(0)">truematon94@gmail.com</a>
              <a href="https://www.xiaohongshu.com/user/profile/60bb880a000000002002b824" target="_blank">小红书</a>
            </div>
          </div>
        </div>

        <div className="section">
          <h2 data-i18n="cv.edu">教育经历</h2>
          {educations.length ? educations.map((e) => (
            <div className="edu-item" key={e.id}>
              <div className="edu-time">{e.start_date}{e.end_date ? ' — ' + e.end_date : ''}</div>
              <div className="edu-body">
                <h3>{e.school}</h3>
                <div className="major">{e.major}{e.degree ? ' · ' + e.degree : ''}</div>
                {e.description ? <div className="desc">{e.description}</div> : null}
              </div>
            </div>
          )) : <p style={{ color: 'var(--ink-3)' }}>暂无教育经历。</p>}
        </div>

        <div className="section">
          <h2 data-i18n="cv.skills">技能</h2>
          <div className="skills">
            <span className="skill">Python</span>
            <span className="skill">NumPy</span>
            <span className="skill">PyTorch</span>
            <span className="skill">数学分析</span>
            <span className="skill">概率论与数理统计</span>
            <span className="skill">金融衍生品定价</span>
            <span className="skill">Django</span>
          </div>
        </div>

        <div className="section">
          <h2 data-i18n="cv.interests">兴趣方向</h2>
          <div className="skills">
            <span className="skill">量化金融</span>
            <span className="skill">统计学习</span>
            <span className="skill">随机过程</span>
            <span className="skill">机器学习</span>
          </div>
        </div>

        <div style={{ marginTop: '16px' }}>
          <BackButton />
        </div>
      </div>
    </div>
  );
}
