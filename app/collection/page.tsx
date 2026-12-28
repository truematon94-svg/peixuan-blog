import { getCollections } from '@/lib/data';
import CollectionCard from '@/components/CollectionCard';
import BackButton from '@/components/BackButton';

export const dynamic = 'force-dynamic';

export default async function CollectionPage() {
  const items = await getCollections('book');
  // 按 category 分组
  const groups = new Map<string, typeof items>();
  for (const it of items) {
    const cat = it.category?.trim() || '未分类';
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat)!.push(it);
  }

  return (
    <div className="page">
      <div className="page-inner">
        <div className="page-head">
          <span className="path-badge">/collection</span>
          <h1>书斋</h1>
        </div>

        {items.length === 0 ? (
          <div className="card" style={{ padding: '30px', color: 'var(--ink-3)' }}>书斋还空着，等我读完再来补。</div>
        ) : (
          Array.from(groups.entries()).map(([cat, list]) => (
            <div key={cat} className="col-group">
              {groups.size > 1 ? <div className="col-group-title">{cat}</div> : null}
              <div className="col-grid">
                {list.map((it) => <CollectionCard item={it} key={it.id} />)}
              </div>
            </div>
          ))
        )}

        <div style={{ marginTop: '16px' }}>
          <BackButton />
        </div>
      </div>
    </div>
  );
}
