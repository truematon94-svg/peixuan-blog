'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { getAlbumPosts, type AlbumPost } from '@/lib/data';
import { ALBUM_UPDATES, annualFootprints, currentAlbumYear } from '@/lib/album';

type Feature = {
  type: string;
  properties: { name?: string; adcode?: number };
  geometry: { type: string; coordinates: any };
};

function geoPath(feature: Feature, bounds: { minX: number; minY: number; maxX: number; maxY: number }) {
  // GeoJSON 坐标 -> SVG 坐标（含 1 度边界留白）
  const toXY = (lon: number, lat: number) => {
    const pad = 1;
    const w = bounds.maxX - bounds.minX;
    const h = bounds.maxY - bounds.minY;
    const x = ((lon - (bounds.minX - pad)) / (w + pad * 2)) * 1000;
    const y = ((bounds.maxY + pad - lat) / (h + pad * 2)) * 900;
    return [x, y];
  };

  const geom = feature.geometry;
  if (!geom) return '';
  const parts: string[] = [];
  const polygon = (rings: any[][]) => {
    rings.forEach((ring) => {
      let d = '';
      ring.forEach((pt, i) => {
        const [x, y] = toXY(pt[0], pt[1]);
        d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
      });
      d += 'Z';
      parts.push(d);
    });
  };
  if (geom.type === 'Polygon') polygon(geom.coordinates);
  else if (geom.type === 'MultiPolygon') geom.coordinates.forEach(polygon);
  return parts.join(' ');
}

export default function FootprintMap() {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [year, setYear] = useState('');
  const [posts, setPosts] = useState<AlbumPost[] | null>(null);
  const [bounds, setBounds] = useState({ minX: 0, minY: 0, maxX: 1, maxY: 1 });
  const [loaded, setLoaded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/static/space/china_full.json');
        const gj = await res.json();
        const feats: Feature[] = gj.features || [];
        setFeatures(feats);

        // 计算边界（用于等比缩放 + 南海诸岛小图）
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        const walk = (coords: any) => {
          if (typeof coords[0] === 'number') {
            const [x, y] = coords;
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
            return;
          }
          (coords as any[]).forEach(walk);
        };
        feats.forEach((f) => walk(f.geometry.coordinates));
        setBounds({ minX, minY, maxX, maxY });
        setLoaded(true);
      } catch (e) {
        console.error('加载地图数据失败', e);
      }
    })();
  }, []);

  useEffect(() => {
    let request = 0;
    async function refresh() {
      if (document.hidden) return;
      const latest = ++request;
      setYear(currentAlbumYear());
      const albums = await getAlbumPosts();
      if (request === latest) setPosts(albums);
    }

    // 相册发布后同步已打开的页面，切回页面或跨年时重新读取。
    const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(ALBUM_UPDATES) : null;
    channel?.addEventListener('message', refresh);
    document.addEventListener('visibilitychange', refresh);
    const timer = window.setInterval(refresh, 60000);
    refresh();
    return () => {
      request++;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      channel?.close();
    };
  }, []);

  const paths = useMemo(() => features.map((feature) => ({
    name: feature.properties.name || '南海诸岛',
    d: geoPath(feature, bounds),
  })), [features, bounds]);

  const regions = useMemo(
    () => annualFootprints(posts ?? [], year, paths.map(({ name }) => name)),
    [posts, year, paths]
  );
  const selectedPosts = active ? regions.get(active) : undefined;

  function renderMap(interactive: boolean) {
    return (
      <svg viewBox="0 0 1000 900" className="fp-svg" aria-label="中国足迹地图">
        {paths.map(({ name, d }) => {
          const visited = regions.has(name);
          const clickable = interactive && visited;
          const selected = clickable && active === name;
          const toggle = () => setActive(selected ? null : name);
          return (
            <path
              key={name}
              d={d}
              className={`fp-province${visited ? ' on' : ''}${selected ? ' active' : ''}`}
              tabIndex={clickable ? 0 : undefined}
              role={clickable ? 'button' : undefined}
              aria-label={clickable ? name : undefined}
              onClick={clickable ? toggle : undefined}
              onKeyDown={clickable ? (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  toggle();
                }
              } : undefined}
            >
              {interactive && <title>{name}</title>}
            </path>
          );
        })}
      </svg>
    );
  }

  return (
    <>
      <button
        type="button"
        className="space-rug"
        aria-label="查看足迹地图"
        onClick={() => dialog.current?.showModal()}
      >
        {loaded && renderMap(false)}
      </button>
      <dialog
        className="space-viewer footprint-wrap"
        ref={dialog}
        aria-label="足迹地图"
        onClose={() => setActive(null)}
        onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}
      >
        <div className="footprint-body">
          <button type="button" className="space-close" aria-label="关闭地图" onClick={() => dialog.current?.close()}>×</button>
          <div className="footprint-map">
            <h2>{year} 年足迹地图</h2>
            {loaded ? renderMap(true) : <p>地图加载中…</p>}
          </div>
          <div className="footprint-side">
            {selectedPosts ? (
              <>
                <h3>{active}</h3>
                <div className="fp-grid">
                  {selectedPosts.map((post) => post.photos.filter((photo) => photo.image).map((photo) => (
                    <Link key={photo.id} href={`/album/${post.id}`} onClick={() => dialog.current?.close()}>
                      <img src={photo.image} alt={post.caption || post.location} loading="lazy" decoding="async" />
                      <span>{post.location}</span>
                    </Link>
                  )))}
                </div>
              </>
            ) : (
              <p>{!posts || !loaded ? '正在读取相册…' : regions.size ? '点击高亮省份查看照片' : '今年还没有足迹'}</p>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
