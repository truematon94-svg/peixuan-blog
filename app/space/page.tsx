'use client';

import { useEffect, useState } from 'react';
import { getCollections } from '@/lib/data';
import type { CollectionItem } from '@/lib/data';
import CollectionCard from '@/components/CollectionCard';
import BackButton from '@/components/BackButton';

export const dynamic = 'force-dynamic';

const TABS = [
  { key: 'movie', label: '片单' },
  { key: 'music', label: '歌单' },
  { key: 'star', label: '心动墙' },
  { key: 'travel', label: '足迹' },
  { key: 'drama', label: '追剧' },
];

export default function SpacePage() {
  const [tab, setTab] = useState('movie');
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const all = await getCollections();
      setItems(all);
      setLoading(false);
    })();
  }, []);

  const list = items.filter((it) => it.type === tab);

  return (
    <div className="page">
      <div className="page-inner">
        <div className="page-head">
          <span className="path-badge">/space</span>
          <h1>个人空间</h1>
        </div>

        <div className="space-tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={tab === t.key ? 'space-tab active' : 'space-tab'}
              onClick={() => setTab(t.key)}
              type="button"
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="card" style={{ padding: '30px', color: 'var(--ink-3)' }}>加载中…</div>
        ) : list.length === 0 ? (
          <div className="card" style={{ padding: '30px', color: 'var(--ink-3)' }}>这里还空着，慢慢来。</div>
        ) : (
          <div className="col-grid">
            {list.map((it) => <CollectionCard item={it} key={it.id} />)}
          </div>
        )}

        <div style={{ marginTop: '16px' }}>
          <BackButton />
        </div>
      </div>
    </div>
  );
}
