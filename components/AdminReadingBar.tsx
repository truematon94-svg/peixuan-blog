'use client';

import { useEffect, useState } from 'react';
import { supabase, hasSupabase } from '@/lib/supabase';
import { getReadingStats } from '@/lib/data';

// 格式化时长：秒 → "X 分 Y 秒" 或 "Y 秒"
function fmtSeconds(s: number): string {
  if (s < 60) return s + ' 秒';
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return sec > 0 ? m + ' 分 ' + sec + ' 秒' : m + ' 分钟';
}

// 文章详情页底部的阅读统计条：仅管理员登录后可见
export default function AdminReadingBar({ postId }: { postId: number }) {
  const [visible, setVisible] = useState(false);
  const [stat, setStat] = useState<{ count: number; avg_seconds: number; total_seconds: number } | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!hasSupabase || !supabase) return;
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      const all = await getReadingStats();
      const mine = all.find((s) => s.post_id === postId);
      if (!mounted) return;
      setVisible(true);
      setStat(mine ? { count: mine.count, avg_seconds: mine.avg_seconds, total_seconds: mine.total_seconds } : null);
    })();
    return () => { mounted = false; };
  }, [postId]);

  if (!visible) return null;

  return (
    <div className="reading-bar">
      <div className="reading-bar-title">📊 阅读统计（仅你可见）</div>
      {stat ? (
        <div className="reading-bar-stats">
          <span>阅读 <strong>{stat.count}</strong> 次</span>
          <span>平均停留 <strong>{fmtSeconds(stat.avg_seconds)}</strong></span>
          <span>总时长 <strong>{fmtSeconds(stat.total_seconds)}</strong></span>
        </div>
      ) : (
        <div className="reading-bar-empty">暂无阅读记录</div>
      )}
    </div>
  );
}
