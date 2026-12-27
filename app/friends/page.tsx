export default function Friends() {
  return (
    <div className="page">
      <div className="page-inner">
        <div className="page-head">
          <span className="path-badge">/friends</span>
          <h1>友链</h1>
          <div className="sub">朋友们的博客，以及我常逛的地方。</div>
        </div>

        <div className="friend-list">
          <a className="friend" href="https://github.com/AbelTomato/AbelTomato.github.io" target="_blank" rel="noopener">
            <div className="avatar"><img src="/static/blogs/img/abel-avatar.png" alt="AbelTomato" /></div>
            <div className="info">
              <div className="n">AbelTomato</div>
              <div className="d">朋友的博客。</div>
            </div>
            <span className="go">→</span>
          </a>
        </div>

        <div className="hint">
          想交换友链？把你的博客地址发到 <a href="mailto:truemon94@126.com">truemon94@126.com</a>。
        </div>
      </div>
    </div>
  );
}
