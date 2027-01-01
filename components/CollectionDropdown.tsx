'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

export const SPACE_LINK = { href: '/space', label: '马桶小窝' };

export const MORE_LINKS = [
  { href: '/collection', label: '书斋' },
  SPACE_LINK,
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
    <div
      className="more-wrap"
      ref={wrapRef}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          wrapRef.current?.querySelector('button')?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        className="nav-login more-trigger"
        onClick={() => setOpen((v) => !v)}
        type="button"
        aria-expanded={open}
        aria-controls="more-links"
      >
        <span>更多</span>
        <span className="more-caret">{open ? '▲' : '▼'}</span>
      </button>

      <div id="more-links" className={open ? 'more-panel open' : 'more-panel'} inert={!open}>
        {MORE_LINKS.map((it) => (
          <Link key={it.href} href={it.href} className="more-item" onClick={() => setOpen(false)}>
            {it.href === '/changelog' ? <><span>版本</span><span>更新记录</span></> : it.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
