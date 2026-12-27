'use client';

import { useEffect, useRef } from 'react';
import { recordReading } from '@/lib/data';

// 文章阅读时长埋点：记录进入时间，离开/隐藏/关闭时上报停留秒数（匿名）
export default function ReadingTracker({ postId }: { postId: number }) {
  const enteredAt = useRef<number>(Date.now());
  const reported = useRef(false);

  useEffect(() => {
    enteredAt.current = Date.now();
    reported.current = false;

    const report = () => {
      if (reported.current) return;
      reported.current = true;
      const seconds = Math.round((Date.now() - enteredAt.current) / 1000);
      if (seconds >= 3) {
        recordReading(postId, seconds);
      }
    };

    // 页面隐藏（切走）或关闭时上报
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') report();
    };
    const onBeforeUnload = () => report();

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('pagehide', onBeforeUnload);

    return () => {
      report();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('pagehide', onBeforeUnload);
    };
  }, [postId]);

  return null;
}
