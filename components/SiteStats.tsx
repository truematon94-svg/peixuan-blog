'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

// 数字从 0 滚动到目标值的动效
function useCountUp(target: number, duration = 1200) {
  const [val, setVal] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}

function fmtNum(n: number): string {
  if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + 'w';
  return String(n);
}

function Stat({ value, label }: { value: number; label: string }) {
  const v = useCountUp(value);
  return (
    <div className="site-stat">
      <div className="site-stat-num">{fmtNum(v)}</div>
      <div className="site-stat-lbl">{label}</div>
    </div>
  );
}

// 阅读时长格式化：秒 → "Xh" / "Xm"
function ReadTimeStat({ seconds }: { seconds: number }) {
  const total = Math.round(seconds / 60); // 转为分钟做滚动
  const v = useCountUp(total);
  const display = v >= 60 ? (v / 60 >= 10 ? Math.round(v / 60) + 'h' : (v / 60).toFixed(1).replace(/\.0$/, '') + 'h') : v + 'm';
  return (
    <div className="site-stat">
      <div className="site-stat-num">{display}</div>
      <div className="site-stat-lbl">阅读时长</div>
    </div>
  );
}

// 写作热力图（GitHub 贡献日历风格）：过去 26 周，每天一篇 = 一个格子
function WriteHeatmap({ data, today }: { data: { date: string; count: number }[]; today: string }) {
  const cells = useMemo(() => {
    // 生成最近 26 周（182 天）的格子，从周日起排列
    const days = [];
    // 往前推到最近的周日（列对齐）
    const start = new Date(today);
    start.setUTCDate(start.getUTCDate() - start.getUTCDay() - 25 * 7);
    const map = new Map<string, number>();
    for (const d of data) map.set(d.date, d.count);

    for (let i = 0; i < 26 * 7; i++) {
      const d = new Date(start);
      d.setUTCDate(d.getUTCDate() + i);
      const key = d.toISOString().slice(0, 10);
      const count = map.get(key) || 0;
      days.push({ date: d, key, count, future: key > today });
    }
    return days;
  }, [data, today]);

  // 按列（周）分组成 7 行 × 26 列
  const weeks = useMemo(() => {
    const w = [];
    for (let c = 0; c < 26; c++) {
      w.push(cells.slice(c * 7, c * 7 + 7));
    }
    return w;
  }, [cells]);

  const level = (count: number) => {
    if (count === 0) return 0;
    if (count === 1) return 1;
    if (count === 2) return 2;
    if (count === 3) return 3;
    return 4;
  };

  const monthLabels = useMemo(() => {
    const labels: { idx: number; label: string }[] = [];
    let lastMonth = '';
    weeks.forEach((col, idx) => {
      const first = col.find((c) => !c.future) || col[0];
      const m = first.date.getUTCMonth();
      if (m !== lastMonth) {
        labels.push({ idx, label: `${m + 1}月` });
        lastMonth = m;
      }
    });
    return labels;
  }, [weeks]);

  const hasData = data.length > 0;

  return (
    <div className="ss-heatmap">
      <div className="ss-heatmap-head">
        <span className="ss-heatmap-title">写作足迹</span>
        <span className="ss-heatmap-hint">{hasData ? '过去半年 · 每天一篇' : '还没有记录'}</span>
      </div>
      <div className="heatmap-scroll ss-heatmap-scroll">
        <div>
          <div className="ss-heatmap-grid">
            {weeks.map((col, ci) => (
              <div className="ss-heatmap-week" key={ci}>
                {col.map((c) => (
                  <div
                    key={c.key}
                    className={`ss-cell lv${level(c.count)}${c.future ? ' future' : ''}`}
                    title={c.future ? '' : `${c.key} · ${c.count} 篇`}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="ss-heatmap-months">
            {monthLabels.map((m) => (
              <span key={m.idx} style={{ gridColumnStart: m.idx + 1 }}>{m.label}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="ss-heatmap-legend">
        <span>少</span>
        {[0, 1, 2, 3, 4].map((l) => <div key={l} className={`ss-cell lv${l}`} />)}
        <span>多</span>
      </div>
    </div>
  );
}

export default function SiteStats({
  today,
  totalWords,
  totalMessages,
  siteDays,
  totalReadSeconds,
  heatmap,
}: {
  today: string;
  totalWords: number;
  totalMessages: number;
  siteDays: number;
  totalReadSeconds: number;
  heatmap: { date: string; count: number }[];
}) {
  return (
    <section className="card site-stats reveal">
      <div className="site-stats-row">
        <Stat value={totalWords} label="总字数" />
        <span className="site-stat-sep" />
        <Stat value={totalMessages} label="留言" />
        <span className="site-stat-sep" />
        <Stat value={siteDays} label="建站天数" />
        <span className="site-stat-sep" />
        <ReadTimeStat seconds={totalReadSeconds} />
      </div>
      <WriteHeatmap data={heatmap} today={today} />
    </section>
  );
}
