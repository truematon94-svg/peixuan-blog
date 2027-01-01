export const seasons = {
  origin: '初生',
  winter: '冬季',
  spring: '春季',
  summer: '夏季',
  autumn: '秋季',
} as const;

export type Season = Exclude<keyof typeof seasons, 'origin'>;
export type Mode = 'light' | 'dark';

// 顺序与节日插画的行列一致，日期按北京时间计算。
export const festivals = [
  { id: 'new-year', name: '元旦', title: 'New Year’s Day', season: 'winter', color: '#5168aa', accent: '#efd292' },
  { id: 'anniversary', name: '博客上线周年', title: 'Blog Anniversary', season: 'winter', color: '#3c6c98', accent: '#e8ca87' },
  { id: 'eve', name: '除夕', title: 'Lunar New Year’s Eve', season: 'winter', color: '#a63c30', accent: '#ffcc80' },
  { id: 'spring-festival', name: '春节', title: 'Spring Festival', season: 'winter', color: '#aa2c2c', accent: '#ffdb8f' },
  { id: 'valentine', name: '情人节', title: 'Valentine’s Day', season: 'winter', color: '#b14f6b', accent: '#ffc4d3' },
  { id: 'lantern', name: '元宵节', title: 'Lantern Festival', season: 'winter', color: '#ae492d', accent: '#ffcf85' },
  { id: 'trees', name: '植树节', title: 'Arbor Day', season: 'spring', color: '#357452', accent: '#b3e4ae' },
  { id: 'easter', name: '复活节', title: 'Easter', season: 'spring', color: '#826499', accent: '#edd4ff' },
  { id: 'fools', name: '愚人节', title: 'April Fools’ Day', season: 'spring', color: '#3f6fa6', accent: '#f8cf78' },
  { id: 'qingming', name: '清明节', title: 'Qingming', season: 'spring', color: '#437569', accent: '#ade2cc' },
  { id: 'books', name: '世界读书日', title: 'World Book Day', season: 'spring', color: '#736048', accent: '#ecd29d' },
  { id: 'children', name: '儿童节', title: 'Children’s Day', season: 'summer', color: '#38799c', accent: '#ffdd86' },
  { id: 'dragon-boat', name: '端午节', title: 'Dragon Boat Festival', season: 'summer', color: '#28735c', accent: '#a9e6c7' },
  { id: 'qixi', name: '七夕', title: 'Qixi Festival', season: 'summer', color: '#7658a0', accent: '#d9c7ff' },
  { id: 'birthday', name: '生日', title: 'My Birthday', season: 'autumn', color: '#af5570', accent: '#f8bfcb' },
  { id: 'mid-autumn', name: '中秋节', title: 'Mid-Autumn Festival', season: 'autumn', color: '#83652e', accent: '#ffe4a1' },
  { id: 'national', name: '国庆节', title: 'National Day', season: 'autumn', color: '#b33d33', accent: '#ffd780' },
  { id: 'chongyang', name: '重阳节', title: 'Double Ninth Festival', season: 'autumn', color: '#94612d', accent: '#f9d48b' },
  { id: 'halloween', name: '万圣节', title: 'Halloween', season: 'autumn', color: '#914915', accent: '#ffa451' },
  { id: 'thanksgiving', name: '感恩节', title: 'Thanksgiving', season: 'autumn', color: '#965134', accent: '#f2bf87' },
  { id: 'solstice', name: '冬至', title: 'Winter Solstice', season: 'winter', color: '#526d93', accent: '#c8e1ff' },
  { id: 'christmas-eve', name: '平安夜', title: 'Christmas Eve', season: 'winter', color: '#816435', accent: '#ffe0a8' },
  { id: 'christmas', name: '圣诞节', title: 'Christmas', season: 'winter', color: '#a2393e', accent: '#ffb9ae' },
  { id: 'countdown', name: '跨年夜', title: 'New Year’s Eve', season: 'winter', color: '#535497', accent: '#ffd889' },
] as const;

export type FestivalId = typeof festivals[number]['id'];
export type ThemeScene = { season: keyof typeof seasons; festival: FestivalId | ''; year: number };
export type ThemePreview = ThemeScene & { mode: Mode };

export function festivalPicture(id: FestivalId, mode: Mode) {
  return '/static/themes/' + id + (mode === 'light' ? '_light' : '') + '.webp';
}

export function seasonForMonth(month: number): Season {
  if (month < 3 || month === 12) return 'winter';
  if (month <= 5) return 'spring';
  return month <= 8 ? 'summer' : 'autumn';
}

export function shanghaiTime(now: Date) {
  return new Date(now.getTime() + 8 * 3600000);
}

export function timeTheme(now: Date) {
  const local = shanghaiTime(now);
  const hour = local.getUTCHours();
  const mode: Mode = hour >= 19 || hour < 6 ? 'dark' : 'light';
  const isNewYearsEve = local.getUTCMonth() === 11 && local.getUTCDate() === 31;
  const nextHour = hour < 6 ? 6 : isNewYearsEve && hour < 18 ? 18 : hour < 19 ? 19 : 24;
  const next = new Date(local);
  next.setUTCHours(nextHour, 0, 0, 0);
  return { mode, delay: next.getTime() - local.getTime() };
}
