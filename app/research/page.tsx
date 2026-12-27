export default function Research() {
  return (
    <div className="page">
      <div className="page-inner">
        <div className="page-head">
          <h1>科研</h1>
          <div className="sub">研究方向与兴趣。</div>
        </div>
        <div className="learning">
          <div className="icon">🌱</div>
          <h2>正在学习中</h2>
          <p>科研板块正在搭建，之后会在这里记录研究方向与进展。</p>
        </div>
        <div className="dirs">
          <div className="dir">
            <div className="name">金融数学</div>
            <div className="d">期权定价、随机过程、波动率建模</div>
          </div>
          <div className="dir">
            <div className="name">统计学习</div>
            <div className="d">判别分析、回归建模、统计推断</div>
          </div>
          <div className="dir">
            <div className="name">机器学习</div>
            <div className="d">分类算法、概率模型、数据驱动方法</div>
          </div>
        </div>
      </div>
    </div>
  );
}
