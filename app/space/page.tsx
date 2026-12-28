'use client';

import { useState } from 'react';
import BackButton from '@/components/BackButton';
import FootprintMap from '@/components/FootprintMap';

export const dynamic = 'force-dynamic';

// 电影画廊（先用已确认的海报撑起，后续可换成你指定的片单）
const MOVIES = [
  { title: '爱乐之城', en: 'La La Land', year: 2016, img: '/static/space/movies/01_lalaland.jpg', note: '爵士与梦想的洛杉矶' },
  { title: '银翼杀手2049', en: 'Blade Runner 2049', year: 2017, img: '/static/space/movies/02_bladerunner2049.jpg', note: '赛博雨夜美学' },
  { title: '布达佩斯大饭店', en: 'The Grand Budapest Hotel', year: 2014, img: '/static/space/movies/03_grandbudapest.jpg', note: '对称构图美学' },
  { title: '盗梦空间', en: 'Inception', year: 2010, img: '/static/space/movies/04_inception.jpg', note: '梦境嵌套' },
  { title: '星际穿越', en: 'Interstellar', year: 2014, img: '/static/space/movies/05_interstellar.jpg', note: '宇宙与亲情' },
  { title: '阿甘正传', en: 'Forrest Gump', year: 1994, img: '/static/space/movies/15_forrestgump.jpg', note: '时代漂流' },
];

// 音乐（14 首已核对，点击切歌高亮，暂不跳外链）
const MUSIC = [
  { title: 'CHIHIRO', artist: 'Billie Eilish', img: '/static/space/music/01_billie_chihiro.jpg' },
  { title: 'double take', artist: 'dhruv', img: '/static/space/music/02_dhruv_doubletake.jpg' },
  { title: 'Julie.', artist: 'Gallant', img: '/static/space/music/03_gallant_julie.jpg' },
  { title: 'Maybe', artist: 'Jay Sean', img: '/static/space/music/04_jaysean_maybe.jpg' },
  { title: 'All We Know', artist: 'Jay Sean', img: '/static/space/music/05_jaysean_allweknow.jpg' },
  { title: 'Say', artist: 'keshi', img: '/static/space/music/06_keshi_say.jpg' },
  { title: 'Soft Spot', artist: 'keshi', img: '/static/space/music/07_keshi_softspot.jpg' },
  { title: 'We Belong Together', artist: 'Mariah Carey', img: '/static/space/music/08_mariah_webelongtogether.jpg' },
  { title: 'Ride It', artist: 'Larissa Lambert ft. Jay Sean', img: '/static/space/music/09_larissa_rideit.jpg' },
  { title: '30 for 30', artist: 'SZA ft. Kendrick Lamar', img: '/static/space/music/10_sza_30for30.jpg' },
  { title: 'After Hours', artist: 'The Weeknd', img: '/static/space/music/11_weeknd_afterhours.jpg' },
  { title: "Fallin' Out", artist: 'Keyshia Cole', img: '/static/space/music/12_keyshia_fallinout.jpg' },
  { title: 'I Blame You', artist: 'Ledisi', img: '/static/space/music/13_ledisi_iblameyou.jpg' },
  { title: 'Call On Me', artist: 'Janet Jackson ft. Nelly', img: '/static/space/music/14_janet_callonme.jpg' },
];

// 自担墙（爱豆照片，按你放进文件夹的顺序）
const IDOLS = Array.from({ length: 17 }, (_, i) => `/static/space/idols/idol_${String(i + 1).padStart(2, '0')}.jpg`);

export default function SpacePage() {
  const [activeSong, setActiveSong] = useState(0);

  return (
    <div className="page">
      <div className="page-inner">
        {/* Hero */}
        <div className="space-hero">
          <span className="path-badge">/space</span>
          <h1 className="space-hero-title">自留地</h1>
          <p className="space-hero-sub">写给自己的一小块地方，音乐、电影，和那些不想忘掉的瞬间。</p>
        </div>

        {/* 电影画廊 —— 横向滚动 */}
        <section className="space-section">
          <div className="space-section-head">
            <h2 className="space-section-title">电影</h2>
            <span className="space-section-hint">横向滚动</span>
          </div>
          <div className="scroll-rail">
            {MOVIES.map((m) => (
              <figure className="movie-card" key={m.title}>
                <div className="movie-poster-wrap">
                  <img className="movie-poster" src={m.img} alt={m.title} loading="lazy" />
                </div>
                <figcaption className="movie-meta">
                  <div className="movie-title">{m.title}</div>
                  <div className="movie-sub">{m.en} · {m.year}</div>
                  <div className="movie-note">{m.note}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* 音乐 —— 横向滚动 + 切歌 */}
        <section className="space-section">
          <div className="space-section-head">
            <h2 className="space-section-title">在听</h2>
            <span className="space-section-hint">点击切歌</span>
          </div>
          <div className="scroll-rail music-rail">
            {MUSIC.map((s, i) => (
              <button
                key={s.title}
                type="button"
                className={`music-card${i === activeSong ? ' active' : ''}`}
                onClick={() => setActiveSong(i)}
              >
                <img className="music-cover" src={s.img} alt={s.title} loading="lazy" />
                <div className="music-meta">
                  <div className="music-title">{s.title}</div>
                  <div className="music-artist">{s.artist}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 自担墙 —— 爱豆照片 */}
        <section className="space-section">
          <div className="space-section-head">
            <h2 className="space-section-title">自担墙</h2>
            <span className="space-section-hint">我的爱豆</span>
          </div>
          <div className="scroll-rail idol-rail">
            {IDOLS.map((p) => (
              <div className="idol-card" key={p}>
                <img className="idol-img" src={p} alt="自担" loading="lazy" />
              </div>
            ))}
          </div>
        </section>

        {/* 足迹地图 */}
        <section className="space-section">
          <div className="space-section-head">
            <h2 className="space-section-title">足迹地图</h2>
            <span className="space-section-hint">我去过的地方</span>
          </div>
          <FootprintMap />
        </section>

        <div style={{ marginTop: '20px' }}>
          <BackButton />
        </div>
      </div>
    </div>
  );
}
