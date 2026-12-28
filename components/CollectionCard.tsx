import type { CollectionItem } from '@/lib/data';

// 单个收藏卡片（书斋/个人空间共用）
export default function CollectionCard({ item }: { item: CollectionItem }) {
  const inner = (
    <>
      {item.cover ? (
        <div className="col-card-cover"><img src={item.cover} alt={item.title} loading="lazy" /></div>
      ) : (
        <div className="col-card-cover col-card-cover-fallback">{item.title.slice(0, 1) || '·'}</div>
      )}
      <div className="col-card-info">
        <div className="col-card-title">{item.title}</div>
        {item.subtitle ? <div className="col-card-sub">{item.subtitle}</div> : null}
        {item.rating ? <div className="col-card-rating">{item.rating}</div> : null}
        {item.note ? <div className="col-card-note">{item.note}</div> : null}
      </div>
    </>
  );
  if (item.link) {
    return <a className="col-card" href={item.link} target="_blank" rel="noopener">{inner}</a>;
  }
  return <div className="col-card">{inner}</div>;
}
