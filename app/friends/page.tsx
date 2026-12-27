export default function Friends() {
  return (
    <div className="page">
      <div className="page-inner">
        <div className="page-head">
          <span className="path-badge">/friends</span>
          <h1 data-i18n="friends.title">友链</h1>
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
          <span data-i18n="friends.hint">想交换友链？把你的博客地址发到</span> <a href="mailto:truematon94@126.com">truematon94@126.com</a>。
        </div>
      </div>
    </div>
  );
}
