import { getPhotos } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function Album() {
  const photos = await getPhotos();

  return (
    <div className="page">
      <div className="page-inner">
        <div className="page-head">
          <h1>相册</h1>
          <div className="sub">一些想记住的瞬间。共 {photos.length} 张。</div>
        </div>
        <div className="photo-grid">
          {photos.length ? photos.map((ph) => (
            <div className="photo-item" key={ph.id}>
              <img src={ph.image} alt={ph.title} />
              <div className="cap">
                <div>{ph.caption || ph.title}</div>
                {ph.location ? <div className="loc">{ph.location}{ph.date_taken ? ' · ' + ph.date_taken : ''}</div> : null}
              </div>
            </div>
          )) : <div className="card">还没有照片。</div>}
        </div>
      </div>
    </div>
  );
}
