const GROUPS = [
  {
    id: 'lang', icon: '⌨️', iconBg: '#e6f0f4', iconColor: '#4a7c94', title: '编程语言',
    items: [
      { name: 'Python', badge: '主力', d: '日常数据处理、量化回测与建模的首选语言。' },
      { name: 'SQL', badge: '常用', d: '从数据库取数、清洗与聚合。' },
      { name: 'Matlab', badge: '课程', d: '数值计算与矩阵运算。' },
      { name: 'Mathematica', badge: '符号', d: '符号计算、公式推导与代数运算。' },
      { name: 'R', badge: '课程', d: '统计建模与可视化。' },
      { name: 'Stata', badge: '课程', d: '计量经济与面板数据分析。' },
    ],
  },
  {
    id: 'writing', icon: '📝', iconBg: '#f3eee2', iconColor: '#8a6d3b', title: '学术写作',
    items: [
      { name: 'LaTeX', badge: '排版', d: '论文与公式排版。' },
      { name: 'Zotero', badge: '文献', d: '文献管理与引用，配合 LaTeX 写论文。' },
      { name: 'Litmaps', badge: '文献图谱', d: '文献引用网络可视化与相关论文推荐。' },
      { name: 'Origin', badge: '科研绘图', d: '实验数据可视化与科研图表制作。' },
    ],
  },
  {
    id: 'data', icon: '📊', iconBg: '#e3f4f2', iconColor: '#2aa198', title: '数据 & 量化',
    items: [
      { name: 'pandas', badge: '数据处理', d: '表格数据的读取、清洗与变换。' },
      { name: 'NumPy', badge: '数值', d: '数组与向量化计算。' },
      { name: 'SciPy', badge: '科学计算', d: '优化、数值积分与统计分布。' },
      { name: 'statsmodels', badge: '统计', d: '回归、面板与时序建模。' },
      { name: 'SPSS', badge: '统计软件', d: '描述统计、回归与问卷数据分析。' },
      { name: 'Matplotlib', badge: '可视化', d: '数据图表与科研配图绘制。' },
      { name: 'Backtrader', badge: '回测框架', d: '本地量化策略编写与回测。' },
      { name: 'Tushare', badge: '数据源', d: 'A 股行情与财务数据接口。' },
      { name: '聚宽 JoinQuant', badge: '回测平台', d: '在线量化研究环境。' },
      { name: 'CSMAR', badge: '学术数据', d: '财经学术研究数据库。' },
    ],
  },
  {
    id: 'ml', icon: '🧠', iconBg: '#f0e9fb', iconColor: '#8b5cf6', title: '机器学习',
    items: [
      { name: 'PyTorch', badge: '深度学习', d: '神经网络建模与训练。' },
      { name: 'LightGBM', badge: '树模型', d: '梯度提升，选股与因子建模。' },
      { name: 'XGBoost', badge: '树模型', d: '集成学习分类与回归。' },
      { name: 'scikit-learn', badge: '通用', d: '经典机器学习算法实现。' },
    ],
  },
  {
    id: 'eng', icon: '🛠️', iconBg: '#fdf1e2', iconColor: '#d97706', title: '工程 & 工具',
    items: [
      { name: 'Next.js', badge: 'Web', d: '这个网站的前端框架，基于 React + TypeScript。' },
      { name: 'React', badge: '前端', d: '组件化 UI 开发。' },
      { name: 'TypeScript', badge: '前端', d: '类型安全的前端开发。' },
      { name: 'Supabase', badge: '后端', d: '这个网站的数据、认证与存储后端。' },
      { name: 'Vercel', badge: '部署', d: '静态与全栈应用的托管与自动部署。' },
      { name: 'Git / GitHub', badge: '版本管理', d: '代码托管、协作与 Vercel 自动部署。' },
      { name: '数据库管理', badge: '数据库', d: 'Navicat / DBeaver 可视化连接与管理。' },
      { name: 'Jupyter', badge: '交互', d: '探索性分析与演示。' },
      { name: 'Markdown', badge: '写作', d: '轻量标记语言，博客与笔记书写。' },
      { name: 'Excel', badge: '办公', d: '快速数据处理与建模。' },
    ],
  },
  {
    id: 'fin', icon: '💹', iconBg: '#e6f2e6', iconColor: '#2e7d32', title: '金融理论',
    items: [
      { name: '期权定价', badge: '衍生品', d: 'Black-Scholes 与 Merton 跳扩散模型。' },
      { name: '因子模型', badge: '资产定价', d: 'Fama-French 多因子与截面收益。' },
      { name: '随机过程', badge: '数学', d: '布朗运动、鞅与伊藤引理。' },
    ],
  },
];

const TOC = [
  { id: 'lang', color: '#4a7c94', label: '编程语言' },
  { id: 'data', color: '#2aa198', label: '数据 & 量化' },
  { id: 'writing', color: '#8a6d3b', label: '学术写作' },
  { id: 'ml', color: '#8b5cf6', label: '机器学习' },
  { id: 'fin', color: '#2e7d32', label: '金融理论' },
  { id: 'eng', color: '#d97706', label: '工程 & 工具' },
];

export default function Stack() {
  return (
    <div className="page">
      <div className="stack-wrap">
        <aside className="toc">
          <div className="card">
            <div className="toc-title" data-i18n="stack.toc">目录</div>
            {TOC.map((t) => (
              <a key={t.id} href={'#' + t.id}><span className="dot" style={{ background: t.color }}></span>{t.label}</a>
            ))}
          </div>
        </aside>

        <div className="stack-main">
          <div className="stack-head">
            <span className="path-badge">/stack</span>
            <h1 data-i18n="stack.title">我的技术栈</h1>
          </div>

          {GROUPS.map((g) => (
            <div className="group" id={g.id} key={g.id}>
              <div className="group-head">
                <span className="gicon" style={{ background: g.iconBg, color: g.iconColor }}>{g.icon}</span>
                <h2>{g.title}</h2>
              </div>
              <div className="grid">
                {g.items.map((it) => (
                  <div className="cell" key={it.name}>
                    <div className="top"><span className="name">{it.name}</span><span className="badge">{it.badge}</span></div>
                    <div className="d">{it.d}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
