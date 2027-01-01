import { Lunar, Solar } from 'lunar-javascript';
import { seasonForMonth, shanghaiTime, type FestivalId, type ThemeScene } from './theme';

// 西方教会复活节的公历算法（Meeus/Jones/Butcher）。
function easter(year: number) {
  const a = year % 19;
  const century = Math.floor(year / 100);
  const remainder = year % 100;
  const leap = Math.floor(century / 4);
  const correction = Math.floor((century + 8) / 25);
  const epact = (19 * a + century - leap - Math.floor((century - correction + 1) / 3) + 15) % 30;
  const weekday = (32 + 2 * (century % 4) + 2 * Math.floor(remainder / 4) - epact - remainder % 4) % 7;
  const days = epact + weekday - 7 * Math.floor((a + 11 * epact + 22 * weekday) / 451) + 114;
  return Math.floor(days / 31) * 100 + days % 31 + 1;
}

// 日期写成 MMDD，起止日均包含。已公布的调休安排优先于通用节日规则。
const holidays: Record<number, { spring: [number, number]; qingming: [number, number]; dragon: [number, number]; moon: [number, number] }> = {
  2026: { spring: [215, 223], qingming: [404, 406], dragon: [619, 621], moon: [925, 927] },
  2027: { spring: [205, 213], qingming: [403, 405], dragon: [609, 609], moon: [915, 915] },
};

type Period = { id: FestivalId; start: number; end: number };
const dateCode = (date: { getMonth(): number; getDay(): number }) => date.getMonth() * 100 + date.getDay();

export function festivalPeriods(year: number): Period[] {
  const holiday = holidays[year];
  const lunar = (month: number, day: number) => Lunar.fromYmd(year, month, day).getSolar();
  const firstDay = lunar(1, 1);
  const eve = dateCode(firstDay.next(-1));
  const terms = Solar.fromYmd(year, 6, 1).getLunar().getJieQiTable();
  const single = (date: number): [number, number] => [date, date];
  const periods: Period[] = [];
  function add(id: FestivalId, [start, end]: [number, number]) {
    periods.push({ id, start, end });
  }

  add('new-year', [101, 103]);
  if (year >= 2027) add('anniversary', single(115));
  add('eve', single(eve));
  // 除夕单独展示，春节覆盖假期剩余日期。
  if (holiday && holiday.spring[0] < eve) add('spring-festival', [holiday.spring[0], dateCode(firstDay.next(-2))]);
  add('spring-festival', [dateCode(firstDay), holiday?.spring[1] ?? dateCode(firstDay.next(7))]);
  add('valentine', single(214));
  add('lantern', single(dateCode(lunar(1, 15))));
  add('trees', single(312));
  add('easter', single(easter(year)));
  add('fools', single(401));
  add('qingming', holiday?.qingming ?? single(dateCode(terms['清明'])));
  add('books', single(423));
  add('children', single(601));
  add('dragon-boat', holiday?.dragon ?? single(dateCode(lunar(5, 5))));
  add('qixi', single(dateCode(lunar(7, 7))));
  add('birthday', single(904));
  add('mid-autumn', holiday?.moon ?? single(dateCode(lunar(8, 15))));
  add('national', [1001, 1007]);
  add('chongyang', single(dateCode(lunar(9, 9))));
  add('halloween', single(1031));
  const firstThursday = (4 - new Date(Date.UTC(year, 10, 1)).getUTCDay() + 7) % 7;
  add('thanksgiving', single(1122 + firstThursday));
  add('solstice', single(dateCode(terms.DONG_ZHI)));
  add('christmas-eve', single(1224));
  add('christmas', single(1225));
  add('countdown', single(1231));
  return periods.sort((a, b) => a.start - b.start);
}

let cachedYear = 0;
let cachedPeriods: Period[] = [];

export function themeAt(now: Date): ThemeScene {
  const today = shanghaiTime(now);
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth() + 1;
  const date = month * 100 + today.getUTCDate();
  if (cachedYear !== year) {
    cachedPeriods = festivalPeriods(year);
    cachedYear = year;
  }
  // 同一天有多个主题时，单日节庆优先于长假。
  const active = cachedPeriods.filter(({ id, start, end }) =>
    start <= date && date <= end && (id !== 'countdown' || today.getUTCHours() >= 18)
  );
  const festival = active.find(p => p.start === p.end)?.id ?? active[0]?.id ?? '';
  return { season: seasonForMonth(month), festival, year };
}
