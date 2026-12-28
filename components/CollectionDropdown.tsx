'use client';

import { useEffect, useRef, useState } from 'react';
import { getCollections, getChangelogs } from '@/lib/data';
import type { CollectionItem, Changelog } from '@/lib/data';

type SectionKey = 'books' | 'space' | 'changelog';

const SECTION_META: Record<SectionKey, { icon: string; title: string }> = {
  books: { icon: '📚', title: '书斋' },
  space: { icon: '🎈', title: '个人空间' },
  changelog: { icon: '📜', title: '版本更新记录' },
};

const SPACE_TABS: { key: string; label: string; icon: string }[] = [
  { key: 'movie', label: '片单', icon: '🎬' },
  { key: 'music', label: '歌单', icon: '🎵' },
  { key: 'star', label: '心动墙', icon: '⭐' },
  { key: 'travel', label: '足迹', icon: '✈️' },
  { key: 'drama', label: '追剧', icon: '📺' },
];

const TYPE_LABEL: Record<string, string> = {
  book: '书斋',
  movie: '片单',
  music: '歌单',
  star: '心动墙',
  travel: '足迹',
  drama: '追剧',
};

function ItemCard({ item }: { item: CollectionItem }) {
  const inner = (
    <>
      {item.cover ? (
        <div className="cd-item-cover"><img src={item.cover} alt={item.title} loading="lazy" /></div>
      ) : (
        <div className="cd-item-cover cd-item-cover-fallback">{item.title.slice(0, 1) || '·'}</div>
      )}
      <div className="cd-item-info">
        <div className="cd-item-title">{item.title}</div>
        {item.subtitle ? <div className="cd-item-sub">{item.subtitle}</div> : null}
        {item.rating ? <div className="cd-item-rating">{item.rating}</div> : null}
        {item.note ? <div className="cd-item-note">{item.note}</div> : null}
      </div>
    </>
  );
  if (item.link) {
    return <a className="cd-item" href={item.link} target="_blank" rel="noopener">{inner}</a>;
  }
  return <div className="cd-item">{inner}</div>;
}

export default function CollectionDropdown() {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<SectionKey | null>(null);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [changelogs, setChangelogs] = useState<Changelog[]>([]);
  const [spaceTab, setSpaceTab] = useState('movie');
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      const [cols, logs] = await Promise.all([getCollections(), getChangelogs()]);
      setCollections(cols);
      setChangelogs(logs);
    })();
  }, []);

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

  const books = collections.filter((c) => c.type === 'book');
  const spaceItems = collections.filter((c) => c.type === spaceTab);

  function toggleSection(key: SectionKey) {
    setSection((prev) => (prev === key ? null : key));
  }

  return (
    <div className="cd-wrap" ref={wrapRef}>
      <button
        className="nav-login cd-trigger"
        onClick={() => setOpen((v) => !v)}
        type="button"
        aria-expanded={open}
      >
        <span>收藏夹</span>
        <span className="cd-caret">{open ? '▲' : '▼'}</span>
      </button>

      {open ? (
        <div className="cd-panel">
          {(['books', 'space', 'changelog'] as SectionKey[]).map((key) => {
            const meta = SECTION_META[key];
            const isOpen = section === key;
            return (
              <div className="cd-section" key={key}>
                <button className="cd-section-head" onClick={() => toggleSection(key)} type="button">
                  <span className="cd-section-title">
                    <span className="cd-section-icon">{meta.icon}</span>
                    {meta.title}
                  </span>
                  <span className="cd-chevron">{isOpen ? '▾' : '▸'}</span>
                </button>
                {isOpen ? (
                  <div className="cd-section-body">
                    {key === 'books' && (
                      books.length ? (
                        <div className="cd-grid">
                          {books.map((b) => <ItemCard item={b} key={b.id} />)}
                        </div>
                      ) : <div className="cd-empty">书斋还空着，等我读完再来补 ^^</div>
                    )}
                    {key === 'space' && (
                      <div className="cd-space">
                        <div className="cd-space-tabs">
                          {SPACE_TABS.map((t) => (
                            <button
                              key={t.key}
                              className={spaceTab === t.key ? 'cd-space-tab active' : 'cd-space-tab'}
                              onClick={() => setSpaceTab(t.key)}
                              type="button"
                            >
                              <span>{t.icon}</span>{t.label}
                            </button>
                          ))}
                        </div>
                        {spaceItems.length ? (
                          <div className="cd-grid">
                            {spaceItems.map((it) => <ItemCard item={it} key={it.id} />)}
                          </div>
                        ) : (
                          <div className="cd-empty">{TYPE_LABEL[spaceTab]}还没内容，慢慢来 ^^</div>
                        )}
                      </div>
                    )}
                    {key === 'changelog' && (
                      changelogs.length ? (
                        <div className="cd-changelog">
                          {changelogs.map((c) => (
                            <div className="cd-changelog-row" key={c.id}>
                              <span className="cd-changelog-ver">v{c.version}</span>
                              <span className="cd-changelog-title">{c.title}</span>
                              <span className="cd-changelog-date">{c.date}</span>
                            </div>
                          ))}
                          <div className="cd-changelog-admin-note">（管理员功能更新说明，请登录后查看）</div>
                        </div>
                      ) : <div className="cd-empty">还没有更新记录。</div>
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
