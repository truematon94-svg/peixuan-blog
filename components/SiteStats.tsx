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

export default function SiteStats({
  totalPosts,
  totalWords,
  totalMessages,
  siteDays,
}: {
  totalPosts: number;
  totalWords: number;
  totalMessages: number;
  siteDays: number;
}) {
  return (
    <section className="card site-stats reveal">
      <Stat value={totalPosts} label="随笔" />
      <span className="site-stat-sep" />
      <Stat value={totalWords} label="总字数" />
      <span className="site-stat-sep" />
      <Stat value={totalMessages} label="留言" />
      <span className="site-stat-sep" />
      <Stat value={siteDays} label="建站天数" />
    </section>
  );
}
