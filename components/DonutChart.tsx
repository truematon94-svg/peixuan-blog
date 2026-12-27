// 环形成分占比图（纯 SVG，数据驱动）
const PALETTE = [
  'var(--accent-2)',   // 青
  'var(--accent)',     // 深青蓝
  '#8b5cf6',           // 紫
  '#d97706',           // 橙
  '#4a7c94',           // 蓝灰
  '#e11d48',           // 玫红
  '#2aa198',           // 青绿
];

export default function DonutChart({ data }: { data: { name: string; count: number }[] }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  if (total === 0) {
    return <div className="chart-empty">暂无数据</div>;
  }
  const R = 56;
  const C = 2 * Math.PI * R;
  let offset = 0;

  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 160 160" className="donut-svg">
        <circle cx="80" cy="80" r={R} fill="none" stroke="var(--border-soft)" strokeWidth="18" />
        {data.map((d, i) => {
          const frac = d.count / total;
          const dash = frac * C;
          const el = (
            <circle
              key={d.name}
              cx="80"
              cy="80"
              r={R}
              fill="none"
              stroke={PALETTE[i % PALETTE.length]}
              strokeWidth="18"
              strokeDasharray={`${dash} ${C - dash}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
              transform="rotate(-90 80 80)"
            />
          );
          offset += dash;
          return el;
        })}
        <text x="80" y="76" textAnchor="middle" className="donut-num">{total}</text>
        <text x="80" y="94" textAnchor="middle" className="donut-lbl">篇</text>
      </svg>
      <ul className="donut-legend">
        {data.map((d, i) => (
          <li key={d.name}>
            <span className="dot" style={{ background: PALETTE[i % PALETTE.length] }}></span>
            <span className="name">{d.name}</span>
            <span className="cnt">{d.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
