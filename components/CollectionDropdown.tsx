'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

const ITEMS = [
  { href: '/collection', label: '书斋' },
  // { href: '/space', label: '个人空间' }, // 暂不公开，待与用户确认设计后再上线
  { href: '/changelog', label: '版本更新记录' },
];

export default function CollectionDropdown() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  return (
    <div className="more-wrap" ref={wrapRef}>
      <button
        className="nav-login more-trigger"
        onClick={() => setOpen((v) => !v)}
        type="button"
        aria-expanded={open}
      >
        <span>更多</span>
        <span className="more-caret">{open ? '▲' : '▼'}</span>
      </button>

      <div className={open ? 'more-panel open' : 'more-panel'}>
        {ITEMS.map((it) => (
          <Link key={it.href} href={it.href} className="more-item" onClick={() => setOpen(false)}>
            {it.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
