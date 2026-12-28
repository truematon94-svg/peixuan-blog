'use client';

import { useEffect, useState } from 'react';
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

// 单个收藏卡片
function ItemCard({ item }: { item: CollectionItem }) {
  const inner = (
    <>
      {item.cover ? (
        <div className="hp-item-cover"><img src={item.cover} alt={item.title} loading="lazy" /></div>
      ) : (
        <div className="hp-item-cover hp-item-cover-fallback">{item.title.slice(0, 1) || '·'}</div>
      )}
      <div className="hp-item-info">
        <div className="hp-item-title">{item.title}</div>
        {item.subtitle ? <div className="hp-item-sub">{item.subtitle}</div> : null}
        {item.rating ? <div className="hp-item-rating">{item.rating}</div> : null}
        {item.note ? <div className="hp-item-note">{item.note}</div> : null}
      </div>
    </>
  );
  if (item.link) {
    return <a className="hp-item" href={item.link} target="_blank" rel="noopener">{inner}</a>;
  }
  return <div className="hp-item">{inner}</div>;
}

export default function HomePanel() {
  const [open, setOpen] = useState<SectionKey | null>(null);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [changelogs, setChangelogs] = useState<Changelog[]>([]);
  const [spaceTab, setSpaceTab] = useState('movie');

  useEffect(() => {
    (async () => {
      const [cols, logs] = await Promise.all([getCollections(), getChangelogs()]);
      setCollections(cols);
      setChangelogs(logs);
    })();
  }, []);

  const books = collections.filter((c) => c.type === 'book');
  const spaceItems = collections.filter((c) => c.type === spaceTab);

  function toggle(key: SectionKey) {
    setOpen((prev) => (prev === key ? null : key));
  }

  return (
    <div className="home-panel card reveal">
      {(['books', 'space', 'changelog'] as SectionKey[]).map((key) => {
        const meta = SECTION_META[key];
        const isOpen = open === key;
        return (
          <div className="hp-section" key={key}>
            <button className="hp-section-head" onClick={() => toggle(key)} type="button">
              <span className="hp-section-title">
                <span className="hp-section-icon">{meta.icon}</span>
                {meta.title}
              </span>
              <span className="hp-chevron">{isOpen ? '▾' : '▸'}</span>
            </button>
            {isOpen ? (
              <div className="hp-section-body">
                {key === 'books' && (
                  books.length ? (
                    <div className="hp-grid">
                      {books.map((b) => <ItemCard item={b} key={b.id} />)}
                    </div>
                  ) : <div className="hp-empty">书斋还空着，等我读完再来补 ^^</div>
                )}
                {key === 'space' && (
                  <div className="hp-space">
                    <div className="hp-space-tabs">
                      {SPACE_TABS.map((t) => (
                        <button
                          key={t.key}
                          className={spaceTab === t.key ? 'hp-space-tab active' : 'hp-space-tab'}
                          onClick={() => setSpaceTab(t.key)}
                          type="button"
                        >
                          <span>{t.icon}</span>{t.label}
                        </button>
                      ))}
                    </div>
                    {spaceItems.length ? (
                      <div className="hp-grid">
                        {spaceItems.map((it) => <ItemCard item={it} key={it.id} />)}
                      </div>
                    ) : (
                      <div className="hp-empty">{TYPE_LABEL[spaceTab]}还没内容，慢慢来 ^^</div>
                    )}
                  </div>
                )}
                {key === 'changelog' && (
                  changelogs.length ? (
                    <div className="hp-changelog">
                      {changelogs.map((c) => (
                        <div className="hp-changelog-row" key={c.id}>
                          <span className="hp-changelog-ver">v{c.version}</span>
                          <span className="hp-changelog-title">{c.title}</span>
                          <span className="hp-changelog-date">{c.date}</span>
                        </div>
                      ))}
                      <div className="hp-changelog-admin-note">（管理员功能更新说明，请登录后查看）</div>
                    </div>
                  ) : <div className="hp-empty">还没有更新记录。</div>
                )}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
