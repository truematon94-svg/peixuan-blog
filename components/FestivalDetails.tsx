'use client';

import type { CSSProperties } from 'react';
import { festivals, type FestivalId } from '@/lib/theme';
import { useSiteTheme } from '@/components/ThemeProvider';
import { playOrnament, type Gesture } from '@/components/OrnamentMotion';

// 每组六件摆设按节日排列，独立于导航栏图标的顺序。
const arrangements: Record<string, FestivalId[]> = {
  winter: ['new-year', 'anniversary', 'eve', 'spring-festival', 'valentine', 'lantern'],
  spring: ['trees', 'easter', 'fools', 'qingming', 'books', 'children'],
  summer: ['dragon-boat', 'qixi', 'birthday', 'mid-autumn', 'national', 'chongyang'],
  autumn: ['halloween', 'thanksgiving', 'solstice', 'christmas-eve', 'christmas', 'countdown'],
};

const greetings: Record<FestivalId, string> = {
  'new-year': '新岁初晴，万事可期',
  anniversary: '又一年，写给来时的自己',
  eve: '围炉守岁，灯火可亲',
  'spring-festival': '新春如意，岁岁安康',
  valentine: '愿相爱的人常相见',
  lantern: '灯火圆满，月色温柔',
  trees: '今天种下明年的树荫',
  easter: '春光里，万物新生',
  fools: '今天，允许一个小玩笑',
  qingming: '清风细雨，遥寄思念',
  books: '翻开一页，走进另一种人生',
  children: '愿你一直好奇',
  'dragon-boat': '粽叶清香，端午安康',
  qixi: '星河两岸，终有相逢',
  birthday: '又长一岁，继续好奇',
  'mid-autumn': '桂花正香，月满人间',
  national: '山河锦绣，家国安宁',
  chongyang: '登高望远，愿家人安康',
  halloween: '今晚，给南瓜点一盏灯',
  thanksgiving: '谢谢你来读我的文字',
  solstice: '长夜将尽，日光渐长',
  'christmas-eve': '愿今夜平安，灯火温暖',
  christmas: '圣诞快乐，愿你有个好冬天',
  countdown: '把这一年，轻轻合上',
};

type Card = 'profile' | 'intro' | 'education' | 'research' | 'notes' | 'gallery' | 'news';
type Slot = Exclude<Card, 'profile' | 'intro'>;

// 每行先指定三个卡片，再依次给头像、三张卡片、介绍卡的物件安排动作。
const cardDetails: Record<FestivalId, [Slot, Slot, Slot, Gesture, Gesture, Gesture, Gesture, Gesture | null]> = {
  'new-year': ['education', 'notes', 'gallery', ['sun', 50, 72], ['toast'], ['crown', 50, 42], ['gift', 50, 34], ['fan', 45, 62]],
  'anniversary': ['research', 'notes', 'news', ['diary', 18, 52], ['type', 51, 39], ['letter', 48, 46], ['ink', 23, 85], null],
  'eve': ['notes', 'education', 'gallery', ['fire', 50, 25], ['steam', 52, 42], ['envelopes', 50, 55], ['fruit', 65, 56], ['fruit', 39, 48]],
  'spring-festival': ['gallery', 'education', 'news', ['tassel', 51, 55], ['lion', 50, 62], ['paper', 50, 52], ['gold', 50, 36], ['bells', 49, 46]],
  'valentine': ['gallery', 'notes', 'news', ['heart', 50, 48], ['rose', 55, 27], ['letter', 50, 53], ['truffle', 50, 42], ['letter', 37, 56]],
  'lantern': ['gallery', 'notes', 'education', ['lantern', 50, 42], ['steam', 49, 40], ['lantern', 50, 42], ['lotus', 50, 51], ['lantern', 48, 42]],
  'trees': ['education', 'gallery', 'research', ['sprout', 49, 48], ['water', 15, 33], ['leaves', 42, 67], ['soil', 21, 76], ['roots', 50, 67]],
  'easter': ['education', 'gallery', 'news', ['egg', 55, 39], ['ears', 47, 38], ['nest', 54, 40], ['daffodil', 53, 34], ['nest', 50, 50]],
  'fools': ['notes', 'research', 'news', ['bells', 48, 49], ['cards', 53, 74], ['mirror', 44, 38], ['wand', 86, 16], ['bells', 28, 62]],
  'qingming': ['education', 'gallery', 'news', ['willow', 50, 35], ['steam', 52, 48], ['umbrella', 78, 16], ['flower', 49, 32], ['willow', 43, 45]],
  'books': ['notes', 'research', 'education', ['page', 50, 52], ['bookmark', 54, 14], ['lenses', 50, 50], ['stack', 51, 35], ['stack', 45, 37]],
  'children': ['education', 'news', 'gallery', ['plane', 52, 51], ['top', 51, 54], ['train', 44, 24], ['balloons', 50, 35], ['sail', 48, 48]],
  'dragon-boat': ['gallery', 'notes', 'education', ['ribbon', 57, 51], ['oars', 58, 58], ['sachet', 50, 26], ['reeds', 51, 45], ['drums', 54, 60]],
  'qixi': ['news', 'gallery', 'notes', ['wings', 46, 47], ['pendant', 48, 38], ['fan', 50, 71], ['thread', 50, 55], ['birds', 51, 42]],
  'birthday': ['news', 'education', 'gallery', ['flame', 57, 14], ['gift', 50, 33], ['hat', 48, 25], ['sprinkles', 49, 38], ['flame', 36, 18]],
  'mid-autumn': ['education', 'gallery', 'notes', ['blossom', 47, 48], ['mooncake', 48, 47], ['rabbit', 54, 46], ['moon', 46, 45], ['fan', 48, 67]],
  'national': ['education', 'gallery', 'news', ['silk', 55, 50], ['star', 49, 54], ['rose', 53, 44], ['tassel', 51, 44], ['flag', 31, 16]],
  'chongyang': ['research', 'news', 'gallery', ['flower', 47, 31], ['staff', 46, 86], ['berries', 63, 39], ['steam', 50, 36], ['flower', 48, 41]],
  'halloween': ['gallery', 'education', 'notes', ['pumpkin', 51, 55], ['bat', 49, 53], ['witch', 49, 39], ['cat', 43, 23], ['pumpkin', 48, 60]],
  'thanksgiving': ['notes', 'gallery', 'news', ['wheat', 49, 36], ['pie', 51, 40], ['fruit', 51, 52], ['leaves', 49, 45], ['wheat', 55, 34]],
  'solstice': ['gallery', 'research', 'notes', ['frost', 47, 48], ['spoon', 58, 41], ['snow', 48, 50], ['steam', 23, 37], ['steam', 50, 32]],
  'christmas-eve': ['news', 'education', 'gallery', ['lights', 51, 44], ['flame', 48, 22], ['bell', 50, 33], ['stocking', 49, 35], ['lights', 49, 56]],
  'christmas': ['education', 'notes', 'news', ['lights', 51, 45], ['bauble', 49, 49], ['cookie', 48, 47], ['gift', 50, 37], ['bauble', 45, 48]],
  'countdown': ['news', 'research', 'gallery', ['watch', 51, 60], ['streamer', 54, 47], ['sand', 50, 49], ['disco', 51, 54], ['clock', 50, 46]],
};

export function CardOrnament({ card }: { card: Card }) {
  const { scene } = useSiteTheme();
  const id = scene.festival;
  if (!id) return null;
  const [first, second, third, ...actions] = cardDetails[id];
  const index = ['profile', first, second, third, 'intro'].indexOf(card);
  const action = actions[index];
  if (!action) return null;

  const row = festivals.findIndex(festival => festival.id === id);
  const intro = card === 'intro';
  const sheet = intro ? 'intro-' + (Math.floor(row / 12) + 1) : 'card-set-' + (Math.floor(row / 4) + 1);
  const column = intro ? row % 4 : index;
  const line = intro ? Math.floor(row % 12 / 4) : row % 4;
  const style = {
    backgroundImage: 'url(/static/themes/' + sheet + '.webp)',
    backgroundPosition: column * 100 / 3 + '% ' + line * (intro ? 50 : 100 / 3) + '%',
  };
  const [motion] = action;
  return (
    <span
      key={id}
      aria-hidden="true"
      className={'card-ornament ornament-' + card}
      data-motion={motion}
      data-festival={id}
      style={style}
      onPointerEnter={event => playOrnament(event.currentTarget, action)}
    >
      {motion === 'toast' && <><i /><i /></>}
    </span>
  );
}

export function FestivalGreeting() {
  const { scene } = useSiteTheme();
  const id = scene.festival;
  if (!id) return null;
  const year = id === 'anniversary' ? scene.year - 2027 : 0;
  return (
    <span className="festival-greeting">
      {id === 'anniversary' && year > 0 ? '博客上线 ' + year + ' 周年，写给来时的自己' : greetings[id]}
    </span>
  );
}

// 每个场景以房间里的一个实际落点为中心。吊饰、边角和窗帘上的装饰独立于落地物件。
type Layout = {
  place: 'cabinet' | 'floor' | 'ledge' | 'corner';
  x: number;
  size: number;
  foot: number;
  trim?: boolean;
  hang?: 'star' | 'silk' | 'lantern' | 'plane' | 'butterfly' | 'crystal' | 'wheat' | 'bat' | 'wreath';
  count?: number;
  detail?: 'lights' | 'moon' | 'knots' | 'leaves' | 'flowers' | 'snow';
};

const rooms: Record<FestivalId, Layout> = {
  'new-year': { place: 'cabinet', x: 10.8, size: 6.3, foot: 89, hang: 'star', count: 6, detail: 'lights' },
  anniversary: { place: 'cabinet', x: 10.8, size: 6.5, foot: 91, detail: 'moon' },
  eve: { place: 'ledge', x: 5, size: 11, foot: 89, hang: 'silk', count: 2, detail: 'knots' },
  'spring-festival': { place: 'floor', x: 4, size: 14, foot: 90, trim: true, hang: 'silk', count: 2 },
  valentine: { place: 'corner', x: 11, size: 11, foot: 86, hang: 'crystal', count: 3 },
  lantern: { place: 'floor', x: -20, size: 11, foot: 86, hang: 'lantern', count: 7 },
  trees: { place: 'floor', x: -22, size: 14, foot: 98, hang: 'butterfly', count: 2 },
  easter: { place: 'floor', x: -20, size: 10, foot: 97, detail: 'flowers' },
  fools: { place: 'corner', x: -20, size: 12, foot: 100, hang: 'crystal', count: 2 },
  qingming: { place: 'ledge', x: 5, size: 11, foot: 93, detail: 'flowers' },
  books: { place: 'corner', x: -20, size: 9, foot: 86, hang: 'crystal', count: 1 },
  children: { place: 'floor', x: -22, size: 13, foot: 89, hang: 'plane', count: 5 },
  'dragon-boat': { place: 'ledge', x: -21, size: 12, foot: 97, detail: 'knots' },
  qixi: { place: 'corner', x: -20, size: 10, foot: 94, detail: 'moon', hang: 'star', count: 3 },
  birthday: { place: 'corner', x: -21, size: 10, foot: 94, hang: 'star', count: 4, detail: 'lights' },
  'mid-autumn': { place: 'floor', x: 2, size: 11, foot: 90, detail: 'flowers' },
  national: { place: 'ledge', x: 5, size: 11, foot: 90, detail: 'knots', hang: 'star', count: 3 },
  chongyang: { place: 'corner', x: 10, size: 11, foot: 89, detail: 'leaves' },
  halloween: { place: 'floor', x: -22, size: 15, foot: 89, hang: 'bat', count: 6, detail: 'leaves' },
  thanksgiving: { place: 'floor', x: 4, size: 13, foot: 100, hang: 'wheat', count: 2, detail: 'leaves' },
  solstice: { place: 'ledge', x: 5, size: 10, foot: 88, detail: 'snow' },
  'christmas-eve': { place: 'corner', x: -20, size: 10, foot: 93, hang: 'wreath', count: 1, detail: 'lights' },
  christmas: { place: 'floor', x: -23, size: 17, foot: 91, trim: true, detail: 'snow' },
  countdown: { place: 'cabinet', x: 10.8, size: 6.3, foot: 90, detail: 'moon', hang: 'crystal', count: 5 },
};

const hanging = ['star', 'silk', 'lantern', 'plane', 'butterfly', 'crystal', 'wheat', 'bat', 'wreath'];
const details = ['lights', 'moon', 'knots', 'leaves', 'flowers', 'snow'];

export function FestivalRoom() {
  const { scene } = useSiteTheme();
  const id = scene.festival;
  if (!id) return null;
  const [sheet, group] = Object.entries(arrangements).find(([, ids]) => ids.includes(id))!;
  const index = group.indexOf(id);
  const room = rooms[id];
  const hook = room.hang ? hanging.indexOf(room.hang) : -1;
  const detail = room.detail ? details.indexOf(room.detail) : -1;
  const style = {
    '--arrangement': 'url(/static/themes/props-' + sheet + '.webp)',
    '--arrangement-position': index % 3 * 50 + '% ' + (index < 3 ? 0 : 100) + '%',
    '--position': room.x + 'cqw',
    '--size': room.size + 'cqw',
    '--foot': room.foot / 100,
    '--hanger': hook % 3 * 50 + '% ' + Math.floor(hook / 3) * 50 + '%',
    '--detail': detail % 3 * 50 + '% ' + (detail < 3 ? 0 : 100) + '%',
  } as CSSProperties;
  return (
    <div className={'festival-room place-' + room.place} style={style} aria-hidden="true">
      {room.trim && <span className="holiday-garland" />}
      {room.place === 'ledge' && <span className="window-ledge" />}
      {id === 'mid-autumn' && <span className="room-furniture tea-table" />}
      {id === 'books' && <span className="room-furniture reading-table" />}
      {id === 'birthday' && <span className="room-furniture birthday-seat" />}
      {room.hang && <div className={'hanging hanging-' + room.hang}>
        {Array.from({ length: room.count ?? 1 }, (_, i) => (
          <span key={i} style={{ '--i': i } as CSSProperties} />
        ))}
      </div>}
      {room.detail && <span className={'room-detail detail-' + room.detail} />}
      <span className="holiday-still-life" />
    </div>
  );
}
