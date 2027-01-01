import type { CollectionItem } from './data';

export const bookGroups = [
  { name: '形式科学', subjects: ['数学', '统计学', '逻辑学', '计算机科学', '人工智能', '数据科学'] },
  { name: '自然科学', subjects: ['物理学', '化学', '天文学', '地球科学', '生物学', '生态学', '环境科学'] },
  { name: '工程与应用', subjects: ['工程学', '电子与通信', '材料科学', '建筑学', '医学', '药学', '农业科学'] },
  { name: '社会科学', subjects: ['经济学', '金融学', '管理学', '心理学', '社会学', '政治学', '法学', '教育学', '人类学'] },
  { name: '人文与艺术', subjects: ['哲学', '历史', '文学', '语言学', '艺术', '传记'] },
  { name: '小说与闲读', subjects: ['小说', '科幻小说', '悬疑推理', '散文随笔', '诗歌', '漫画', '旅行', '生活'] },
];

export function bookCategory(book: CollectionItem) {
  return book.category?.trim() || '未分类';
}

export function categoriesForBooks(books: CollectionItem[]) {
  const known = new Set(bookGroups.flatMap(group => group.subjects));
  const extra = Array.from(new Set(books.map(bookCategory))).filter(name => !known.has(name));
  return extra.length ? [...bookGroups, { name: '其他分类', subjects: extra }] : bookGroups;
}
