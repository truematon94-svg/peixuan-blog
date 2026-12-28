'use client';

import { useState } from 'react';
import BackButton from '@/components/BackButton';
import FootprintMap from '@/components/FootprintMap';

export const dynamic = 'force-dynamic';

// 电影海报（纯图片瀑布，无标题文字）
const POSTERS = [
  '/static/space/movies/01_lalaland.jpg',
  '/static/space/movies/02_bladerunner2049.jpg',
  '/static/space/movies/03_grandbudapest.jpg',
  '/static/space/movies/04_inception.jpg',
  '/static/space/movies/05_interstellar.jpg',
  '/static/space/movies/07_shawshank.jpg',
  '/static/space/movies/08_godfather.jpg',
  '/static/space/movies/09_darkknight.jpg',
  '/static/space/movies/10_matrix.jpg',
  '/static/space/movies/11_pulpfiction.jpg',
  '/static/space/movies/12_fightclub.jpg',
  '/static/space/movies/13_jurassicpark.jpg',
  '/static/space/movies/14_schindler.jpg',
  '/static/space/movies/15_forrestgump.jpg',
  '/static/space/movies/16_lotr.jpg',
  '/static/space/movies/17_starwars.jpg',
  '/static/space/movies/18_silence.jpg',
  '/static/space/movies/19_12angrymen.jpg',
  '/static/space/movies/20_godfather2.jpg',
  '/static/space/movies/21_goodfellas.jpg',
  '/static/space/movies/22_seven.jpg',
  '/static/space/movies/23_spiritedaway.jpg',
  '/static/space/movies/24_parasite.jpg',
  // 用户自供海报
  ...Array.from({ length: 33 }, (_, i) => `/static/space/movies/user/u_${String(i + 1).padStart(2, '0')}.jpg`),
];

// 音乐（14 首，唱机读碟，点击换碟）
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

// 自担墙（爱豆照片，乱序贴纸）
const IDOLS = Array.from({ length: 17 }, (_, i) => `/static/space/idols/idol_${String(i + 1).padStart(2, '0')}.jpg`);

export default function SpacePage() {
  const [activeSong, setActiveSong] = useState(0);

  return (
    <div className="space-stage">
      {/* 背景墙面 + 光晕 */}
      <div className="space-bg" aria-hidden="true">
        <div className="space-bg-light a" />
        <div className="space-bg-light b" />
        <div className="space-bg-grid" />
      </div>

      <div className="space-inner">
        {/* 抬头 */}
        <header className="space-hero">
          <span className="path-badge">/space</span>
          <h1 className="space-hero-title">自留地</h1>
          <p className="space-hero-sub">一面属于我的墙，唱片、海报、拍立得，和走过的路，都钉在这儿。</p>
        </header>

        {/* ===== 真实空间：两侧墙(海报廊道) + 地面(地图地毯) ===== */}
        <div className="collage">
          {/* 地面地板：透视网格，暗示脚下地面 */}
          <div className="collage-floor" aria-hidden="true" />

          {/* ---- 上层：两侧海报廊道（侧式，越靠两侧越侧转） ---- */}
          <div className="poster-river">
            {POSTERS.map((img, i) => {
              const n = POSTERS.length;
              const side = Math.ceil(n / 2);
              const isLeft = i % 2 === 0;
              const idx = Math.floor(i / 2);
              // 深度：该侧最外(0) → 中间(1)
              const depth = idx / Math.max(1, side - 1);
              // 水平：左列从边缘向中间靠，右列从边缘向中间靠，中间留白
              const x = isLeft ? 1 + depth * 30 : 99 - depth * 30;
              // 垂直：沿墙错落（上半区），用稳定的交错避免整齐堆叠
              const y = 8 + ((i * 47) % 100) / 100 * 55;
              return (
                <div
                  className="poster"
                  key={img}
                  style={{
                    '--depth': depth,
                    '--x': `${x}%`,
                    '--y': `${y}%`,
                    '--side': isLeft ? 1 : -1,
                  } as React.CSSProperties}
                >
                  <div className="poster-img" style={{ backgroundImage: `url(${img})` }} />
                </div>
              );
            })}
          </div>

          {/* ---- 中层过渡：左唱机 / 右自担墙（左右分置，互不遮挡） ---- */}
          <div className="collage-mid">
            <div className="collage-turntable">
              <div className="tt-player">
                <div className="tt-platter">
                  <div className="tt-record" style={{ backgroundImage: `url(${MUSIC[activeSong].img})` }}>
                    <div className="tt-label">
                      <span className="tt-label-title">{MUSIC[activeSong].title}</span>
                      <span className="tt-label-artist">{MUSIC[activeSong].artist}</span>
                    </div>
                    <div className="tt-hole" />
                  </div>
                </div>
                <div className="tt-tonearm">
                  <div className="tt-arm" />
                  <div className="tt-head" />
                </div>
                <div className="tt-knob" />
              </div>
              <div className="tt-now">
                <span className="tt-eq"><i /><i /><i /><i /></span>
                <div className="tt-now-meta">
                  <div className="tt-now-title">{MUSIC[activeSong].title}</div>
                  <div className="tt-now-artist">{MUSIC[activeSong].artist}</div>
                </div>
              </div>
              <div className="tt-queue">
                {MUSIC.map((s, i) => (
                  <button
                    key={s.title}
                    type="button"
                    className={`tt-queue-item${i === activeSong ? ' active' : ''}`}
                    onClick={() => setActiveSong(i)}
                  >
                    <span className="tt-q-num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="tt-q-cover" style={{ backgroundImage: `url(${s.img})` }} />
                    <span className="tt-q-meta">
                      <span className="tt-q-title">{s.title}</span>
                      <span className="tt-q-artist">{s.artist}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="corkboard">
              {IDOLS.map((p, i) => (
                <div
                  className="idol-pola"
                  key={p}
                  style={{
                    '--depth': 0.82 + ((i * 13) % 20) / 24,
                    '--tilt': ((i % 7) - 3) * 2.2,
                    '--x': ((i * 37) % 92) - 46,
                    '--y': ((i * 23) % 72) - 36,
                    '--tape': (i % 3) + 1,
                  } as React.CSSProperties}
                >
                  <span className="idol-tape" />
                  <img src={p} alt="自担" loading="lazy" />
                  <span className="idol-tape b" />
                </div>
              ))}
            </div>
          </div>

          {/* ---- 下层：地图地毯（俯视梯形，躺在地上） ---- */}
          <div className="collage-map">
            <FootprintMap />
          </div>
        </div>

        <div className="space-back">
          <BackButton />
        </div>
      </div>
    </div>
  );
}
