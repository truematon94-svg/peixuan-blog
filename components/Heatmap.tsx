// GitHub 风格文章发布热力图（纯 SVG，数据驱动）
// 展示过去 12 个月的日历网格，颜色深浅 = 当天文章数

function levelFor(count: number): number {
  if (count === 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count === 3) return 3;
  return 4;
}

export default function Heatmap({ data }: { data: { date: string; count: number }[] }) {
  const countMap = new Map(data.map((d) => [d.date, d.count]));

  // 过去 52 周，从上周日开始对齐（GitHub 风格：周日起）
  const today = new Date();
  const days: { date: string; week: number; dow: number }[] = [];
  const weeks = 52;
  const startDow = today.getDay(); // 0=周日
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - (weeks - 1) * 7 - startDow);

  for (let w = 0; w < weeks; w++) {
    for (let d = 0; d < 7; d++) {
      const dt = new Date(startDate);
      dt.setDate(startDate.getDate() + w * 7 + d);
      if (dt > today) break;
      const y = dt.getFullYear();
      const m = String(dt.getMonth() + 1).padStart(2, '0');
      const dd = String(dt.getDate()).padStart(2, '0');
      days.push({ date: `${y}-${m}-${dd}`, week: w, dow: d });
    }
  }

  const cell = 11;
  const gap = 3;
  const cellStep = cell + gap;
  const W = weeks * cellStep;
  const H = 7 * cellStep;

  // 月份标签（每个自然月第一周顶部标一次）
  const monthLabels: { week: number; label: string }[] = [];
  let lastMonth = -1;
  for (const d of days) {
    if (d.dow !== 0) continue; // 只看每周首列
    const m = parseInt(d.date.slice(5, 7), 10);
    if (m !== lastMonth) {
      monthLabels.push({ week: d.week, label: `${m}月` });
      lastMonth = m;
    }
  }

  return (
    <div className="heatmap-wrap">
      <div className="heatmap-scroll">
        <svg viewBox={`0 0 ${W} ${H + 16}`} className="heatmap-svg" role="img" aria-label="文章发布热力图">
          {monthLabels.map((ml, i) => (
            <text key={i} x={Math.min(ml.week * cellStep, W - 32)} y={H + 12} className="heatmap-month" textAnchor="start">
              {ml.label}
            </text>
          ))}
          {days.map((d) => {
            const c = countMap.get(d.date) || 0;
            const lv = levelFor(c);
            return (
              <rect
                key={d.date}
                x={d.week * cellStep}
                y={d.dow * cellStep}
                width={cell}
                height={cell}
                rx={2.5}
                className={`heat-cell lv${lv}`}
              >
                <title>{`${d.date}：${c} 篇`}</title>
              </rect>
            );
          })}
        </svg>
      </div>
      <div className="heatmap-legend">
        <span>少</span>
        {[0, 1, 2, 3, 4].map((lv) => (
          <span key={lv} className={`heat-cell lv${lv}`} style={{ display: 'inline-block' }}></span>
        ))}
        <span>多</span>
      </div>
    </div>
  );
}
