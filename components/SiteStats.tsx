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
function fmtReadTime(seconds: number): string {
  if (seconds <= 0) return '0m';
  const m = Math.round(seconds / 60);
  if (m < 60) return m + 'm';
  const h = m / 60;
  return (h >= 10 ? Math.round(h) : h.toFixed(1).replace(/\.0$/, '')) + 'h';
}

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

// 横向条形图（分类篇数），区别于博客页的环图
function CategoryBars({ data }: { data: { name: string; count: number }[] }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  if (total === 0) return null;
  const max = Math.max(...data.map((d) => d.count));
  return (
    <div className="ss-bars">
      {data.map((d) => (
        <div className="ss-bar-row" key={d.name}>
          <span className="ss-bar-name">{d.name}</span>
          <div className="ss-bar-track">
            <div className="ss-bar-fill" style={{ width: `${(d.count / max) * 100}%` }} />
          </div>
          <span className="ss-bar-cnt">{d.count}</span>
        </div>
      ))}
    </div>
  );
}

export default function SiteStats({
  totalWords,
  totalMessages,
  siteDays,
  totalReadSeconds,
  categoryStats,
}: {
  totalWords: number;
  totalMessages: number;
  siteDays: number;
  totalReadSeconds: number;
  categoryStats: { name: string; count: number }[];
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
      {categoryStats.length > 0 ? <CategoryBars data={categoryStats} /> : null}
    </section>
  );
}
