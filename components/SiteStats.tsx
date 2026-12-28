'use client';

import { useEffect, useRef, useState } from 'react';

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

function fmt(n: number): string {
  if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + 'w';
  return String(n);
}

function Stat({ value, label }: { value: number; label: string }) {
  const v = useCountUp(value);
  return (
    <div className="site-stat">
      <div className="site-stat-num">{fmt(v)}</div>
      <div className="site-stat-lbl">{label}</div>
    </div>
  );
}

// 分类占比环图（纯 SVG，复用强调色）
const PALETTE = ['var(--accent)', 'var(--accent-2)', '#8b5cf6', '#6d28d9', '#a5b4fc', '#c4b5fd', '#7c3aed'];

function CategoryDonut({ data }: { data: { name: string; count: number }[] }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  if (total === 0) return null;
  const R = 34;
  const C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="ss-donut-wrap">
      <svg viewBox="0 0 90 90" className="ss-donut">
        <circle cx="45" cy="45" r={R} fill="none" stroke="var(--border-soft)" strokeWidth="11" />
        {data.map((d, i) => {
          const frac = d.count / total;
          const dash = frac * C;
          const el = (
            <circle
              key={d.name}
              cx="45"
              cy="45"
              r={R}
              fill="none"
              stroke={PALETTE[i % PALETTE.length]}
              strokeWidth="11"
              strokeDasharray={`${dash} ${C - dash}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
              transform="rotate(-90 45 45)"
            />
          );
          offset += dash;
          return el;
        })}
        <text x="45" y="47" textAnchor="middle" className="ss-donut-num">{total}</text>
        <text x="45" y="60" textAnchor="middle" className="ss-donut-lbl">篇</text>
      </svg>
      <ul className="ss-legend">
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

export default function SiteStats({
  totalPosts,
  totalWords,
  totalMessages,
  siteDays,
  categoryStats,
}: {
  totalPosts: number;
  totalWords: number;
  totalMessages: number;
  siteDays: number;
  categoryStats: { name: string; count: number }[];
}) {
  return (
    <section className="card site-stats reveal">
      <div className="site-stats-row">
        <Stat value={totalPosts} label="随笔" />
        <span className="site-stat-sep" />
        <Stat value={totalWords} label="总字数" />
        <span className="site-stat-sep" />
        <Stat value={totalMessages} label="留言" />
        <span className="site-stat-sep" />
        <Stat value={siteDays} label="建站天数" />
      </div>
      {categoryStats.length > 0 ? <CategoryDonut data={categoryStats} /> : null}
    </section>
  );
}
