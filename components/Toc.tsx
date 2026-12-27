'use client';

import { useEffect, useState } from 'react';
import type { TocItem } from '@/lib/render';

export default function Toc({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    if (items.length === 0) return;

    const headingEls = items
      .map((it) => document.getElementById(it.id))
      .filter((el): el is HTMLElement => !!el);
    if (headingEls.length === 0) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        let current = headingEls[0].id;
        for (const el of headingEls) {
          if (el.getBoundingClientRect().top <= 120) {
            current = el.id;
          } else {
            break;
          }
        }
        // 若已滚到底部附近，高亮最后一个
        if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 40) {
          current = headingEls[headingEls.length - 1].id;
        }
        setActiveId(current);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav className="toc" aria-label="文章目录">
      <div className="toc-title">目录</div>
      <ul className="toc-list">
        {items.map((it) => (
          <li key={it.id} className={it.level >= 3 ? 'toc-sub' : ''}>
            <a
              href={'#' + it.id}
              className={activeId === it.id ? 'toc-link active' : 'toc-link'}
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById(it.id);
                if (el) {
                  const y = el.getBoundingClientRect().top + window.scrollY - 90;
                  window.scrollTo({ top: y, behavior: 'smooth' });
                  history.replaceState(null, '', '#' + it.id);
                }
              }}
            >
              {it.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
