'use client';

import { useRouter } from 'next/navigation';

// 通用返回按钮：退回浏览器上一页（history.back），无历史时回首页
export default function BackButton({ label = '← 返回' }: { label?: string }) {
  const router = useRouter();

  function goBack() {
    // 有历史则后退，否则回首页
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  }

  return (
    <button className="btn back-btn" onClick={goBack} type="button">
      {label}
    </button>
  );
}
