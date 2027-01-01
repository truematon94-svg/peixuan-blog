// 数据访问层：优先 Supabase，未配置时回退到种子数据（本地预览用）
import { supabase, hasSupabase } from './supabase';
import seed from './seed-data.json';

export type Category = { id: number; name: string };
export type Post = {
  id: number;
  title: string;
  text: string;
  date_added: string;
  category_id: number | null;
  is_featured: number;
  cover: string;
  tags: string;
  visibility: string;
  category?: Category | null;
};
export type Education = {
  id: number;
  school: string;
  college: string;
  major: string;
  degree: string;
  start_date: string;
  end_date: string;
  description: string;
  order: number;
};
export type Photo = {
  id: number;
  title: string;
  image: string;
  caption: string;
  location: string;
  date_taken: string;
  category: string;
  order: number;
};
// 相册动态（朋友圈风格）：一条动态 = 一段文案 + 一组图
export type AlbumPost = {
  id: number;
  caption: string;
  category_id: number | null;
  category_name: string;
  location: string;
  date_taken: string;
  created_at: string;
  photos: { id: number; image: string; sort_order: number }[];
};
export type AlbumCategory = {
  id: number;
  name: string;
  order: number;
};
export type Message = {
  id: number;
  name: string;
  contact: string;
  message: string;
  private: boolean;
  parent_id: number | null;
  created_at: string;
  is_author: boolean;
  like_count: number;
  is_read: boolean;
};
export type Paper = {
  id: number;
  title: string;
  tag: string;
  period: string;
  abstract: string;
  link: string;
  order: number;
};
export type Tag = {
  id: number;
  name: string;
  order: number;
};
export type News = {
  id: number;
  title: string;
  tag: string;
  date: string;
  descr: string;
  link: string;
  order: number;
};
export type SiteProfile = {
  id: number;
  title: string;
  body: string;
  avatar: string;
  signature: string;
  about_site: string;
  about_tags: string;
  about_me: string;
  hobbies: string;
  recent: string;
  mood: string;
};
// 版本更新记录
export type Changelog = {
  id: number;
  version: string;
  title: string;
  date: string;
  body: string;
  admin_note: string;
  created_at: string;
};
// 个性化收藏（书斋/片单/歌单/心动墙/足迹/追剧等，type 区分）
export type CollectionItem = {
  id: number;
  type: string; // book / movie / music / star / travel / drama
  title: string;
  subtitle: string; // 作者 / 导演 / 歌手 / 领域 等
  category: string; // 分类（书斋可分类）
  note: string; // 一句话点评
  cover: string; // 封面 URL
  link: string; // 跳转链接
  rating: string; // 评分（可选）
  order: number;
};
// 友链
export type FriendLink = {
  id: number;
  name: string;
  url: string;
  descr: string;
  avatar: string;
  status: string; // pending / approved
  created_at: string;
};

function catById(id: number | null): Category | null {
  if (id == null) return null;
  const c = (seed.categories as Category[]).find((x) => x.id === id);
  return c || null;
}

function attachCategory(post: any): Post {
  return { ...post, category: catById(post.category_id) };
}

export async function getCategories(): Promise<Category[]> {
  if (!hasSupabase) return seed.categories as Category[];
  const { data, error } = await supabase!.from('categories').select('*').order('id');
  return (data as Category[]) || [];
}

export async function getPosts(limit?: number, includePrivate = false): Promise<Post[]> {
  let posts: any[];
  if (!hasSupabase) {
    posts = seed.posts as any[];
  } else {
    let q = supabase!.from('posts').select('*').order('date_added', { ascending: false });
    if (!includePrivate) q = q.eq('visibility', 'public');
    if (limit) q = q.limit(limit);
    const { data, error } = await q;
    posts = (data as any[]) || [];
  }
  if (limit) posts = posts.slice(0, limit);
  return posts.map(attachCategory);
}

export async function getPost(id: number, includePrivate = false): Promise<Post | null> {
  let post: any;
  if (!hasSupabase) {
    post = (seed.posts as any[]).find((p) => p.id === id) || null;
  } else {
    let q = supabase!.from('posts').select('*').eq('id', id);
    if (!includePrivate) q = q.eq('visibility', 'public');
    const { data, error } = await q.single();
    post = data || null;
  }
  if (!post) return null;
  return attachCategory(post);
}

export async function deletePost(id: number): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('posts').delete().eq('id', id);
  return !error;
}

export async function getEducations(): Promise<Education[]> {
  if (!hasSupabase) return seed.educations as Education[];
  const { data, error } = await supabase!.from('educations').select('*').order('order', { ascending: false });
  return (data as Education[]) || [];
}

export async function getPhotos(limit?: number): Promise<Photo[]> {
  // 兼容旧接口：返回空数组（相册已改为动态结构，旧 photos 表不再使用）
  return [];
}

export async function getMessages(showPrivate: boolean = false, order: 'asc' | 'desc' = 'desc'): Promise<Message[]> {
  if (!hasSupabase) return [];
  let q = supabase!.from('messages').select('*').order('created_at', { ascending: order === 'asc' });
  // 普通访客只看公开留言；博主登录后传 true 看全部
  if (!showPrivate) q = q.eq('private', false);
  const { data, error } = await q;
  return (data as Message[]) || [];
}

export async function addMessage(m: { name: string; contact: string; message: string; private: boolean; parent_id?: number | null; is_author?: boolean }): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('messages').insert({
    name: m.name,
    contact: m.contact,
    message: m.message,
    private: m.private,
    parent_id: m.parent_id ?? null,
    is_author: m.is_author ?? false,
  });
  return !error;
}

export async function deleteMessage(id: number): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('messages').delete().eq('id', id);
  return !error;
}

// 标记某条留言为已读（博主后台查看后调用）
export async function markMessageRead(id: number): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('messages').update({ is_read: true }).eq('id', id);
  return !error;
}

// 全部标记已读
export async function markAllMessagesRead(): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('messages').update({ is_read: true }).eq('is_read', false);
  return !error;
}

// 点赞 / 取消点赞（visitorKey 用于标识访客，避免重复点赞）
export async function toggleLike(messageId: number, visitorKey: string): Promise<{ liked: boolean; count: number } | null> {
  if (!hasSupabase) return null;
  // 查是否已点赞
  const { data: existing } = await supabase!
    .from('message_likes')
    .select('id')
    .eq('message_id', messageId)
    .eq('visitor_key', visitorKey)
    .maybeSingle();

  if (existing) {
    // 已点赞 → 取消
    await supabase!.from('message_likes').delete().eq('id', existing.id);
    const { data: msg } = await supabase!.from('messages').select('like_count').eq('id', messageId).single();
    const next = Math.max(0, ((msg as any)?.like_count ?? 1) - 1);
    await supabase!.from('messages').update({ like_count: next }).eq('id', messageId);
    return { liked: false, count: next };
  } else {
    // 未点赞 → 点赞
    await supabase!.from('message_likes').insert({ message_id: messageId, visitor_key: visitorKey });
    const { data: msg } = await supabase!.from('messages').select('like_count').eq('id', messageId).single();
    const next = ((msg as any)?.like_count ?? 0) + 1;
    await supabase!.from('messages').update({ like_count: next }).eq('id', messageId);
    return { liked: true, count: next };
  }
}

// 查询当前访客已点赞的留言 id 列表
export async function getLikedMessageIds(visitorKey: string): Promise<number[]> {
  if (!hasSupabase) return [];
  const { data } = await supabase!
    .from('message_likes')
    .select('message_id')
    .eq('visitor_key', visitorKey);
  return (data as any[] || []).map((r) => r.message_id);
}

// 统计
export async function getStats() {
  const posts = await getPosts();
  const totalPosts = posts.length;
  const totalWords = posts.reduce((s, p) => s + (p.text ? p.text.length : 0), 0);
  const albumPosts = await getAlbumPosts();
  const photosCount = albumPosts.reduce((s, p) => s + p.photos.length, 0);
  return { totalPosts, totalWords, photosCount, papersCount: 2 };
}

// 分类占比统计（供环形图使用）
export async function getCategoryStats() {
  const posts = await getPosts();
  const map = new Map<string, number>();
  for (const p of posts) {
    const name = p.category ? p.category.name : '未分类';
    map.set(name, (map.get(name) || 0) + 1);
  }
  return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
}

// 文章发布热力图（按日期统计篇数，供 GitHub 风格日历热力图使用）
export async function getPublishHeatmap() {
  const posts = await getPosts();
  const map = new Map<string, number>();
  for (const p of posts) {
    // date_added 是 ISO 或 "YYYY-MM-DD HH:mm:ss"，统一取日期部分 YYYY-MM-DD
    const d = (p.date_added || '').trim().slice(0, 10);
    if (d) map.set(d, (map.get(d) || 0) + 1);
  }
  return Array.from(map.entries()).map(([date, count]) => ({ date, count }));
}

// ===== 论文与研究 =====
export async function getPapers(): Promise<Paper[]> {
  if (!hasSupabase) return [];
  const { data, error } = await supabase!.from('papers').select('*').order('order', { ascending: false });
  return (data as Paper[]) || [];
}

export async function upsertPaper(p: Partial<Paper> & { id?: number }): Promise<boolean> {
  if (!hasSupabase) return false;
  const row = { title: p.title || '', tag: p.tag || '', period: p.period || '', abstract: p.abstract || '', link: p.link || '', order: p.order ?? 0 };
  if (p.id) {
    const { error } = await supabase!.from('papers').update(row).eq('id', p.id);
    return !error;
  }
  const { error } = await supabase!.from('papers').insert(row);
  return !error;
}

export async function deletePaper(id: number): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('papers').delete().eq('id', id);
  return !error;
}

// ===== 标签 =====
export async function getTags(): Promise<Tag[]> {
  if (!hasSupabase) return [];
  const { data, error } = await supabase!.from('tags').select('*').order('order', { ascending: false });
  return (data as Tag[]) || [];
}

export async function addTag(name: string): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('tags').insert({ name });
  return !error;
}

export async function deleteTag(id: number): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('tags').delete().eq('id', id);
  return !error;
}

// ===== 个人新闻（奖学金 / 实习 / 竞赛获奖 / 留学 offer 等）=====
export async function getNews(): Promise<News[]> {
  if (!hasSupabase) return [];
  try {
    const { data, error } = await supabase!.from('news').select('*');
    const list = (data as News[]) || [];
    // 默认最新优先：先按日期倒序（date 形如 2026.11 / 2026，字符串倒序即时间倒序），
    // 日期相同或为空时按 order 倒序，最后按 id 倒序兜底
    return list.sort((a, b) => {
      const da = (a.date || '').trim();
      const db = (b.date || '').trim();
      if (da !== db) return db.localeCompare(da);
      if ((a.order ?? 0) !== (b.order ?? 0)) return (b.order ?? 0) - (a.order ?? 0);
      return (b.id ?? 0) - (a.id ?? 0);
    });
  } catch (err) {
    console.error('getNews 失败:', err);
    return [];
  }
}

export async function upsertNews(n: Partial<News> & { id?: number }): Promise<boolean> {
  if (!hasSupabase) return false;
  const row = { title: n.title || '', tag: n.tag || '', date: n.date || '', descr: n.descr || '', link: n.link || '', order: n.order ?? 0 };
  if (n.id) {
    const { error } = await supabase!.from('news').update(row).eq('id', n.id);
    return !error;
  }
  const { error } = await supabase!.from('news').insert(row);
  return !error;
}

export async function deleteNews(id: number): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('news').delete().eq('id', id);
  return !error;
}

// ===== 首页介绍（site_profile 单行表）=====
export const DEFAULT_SITE_PROFILE: SiteProfile = {
  id: 1,
  title: '你好，我是李沛轩。',
  body: '深圳大学经济学院金融学（创新班）在读，同时修读数学科学学院数学与应用数学双学位，预计 2029 年毕业。方向是量化策略与量化研究，日常在因子挖掘、多因子组合和机器学习选股之间来回折腾。\n\nGPA 4.17 / 4.50，专业排名第一；拿过 2026 美国大学生数学建模竞赛（MCM/ICM）H 奖和全国大学生数学建模竞赛省级奖项。\n\n做过的方向：用 MASTER 等八类机器学习模型做沪深 300 选股，复现 SUE / PEAD 业绩超预期与日频量价反转因子，以及沪深 300 多因子组合与约束型指数增强。喜欢把「策略复现 → 样本外验证 → 因子衰减」这一整套流程跑通，看看一个 alpha 到底能活多久——因为比起模型在样本内多好看，我更在意它在样本外还剩多少。\n\n工具栈上，Python 是主力，pandas / NumPy / PyTorch / LightGBM 用得最熟，配 SQL 取数、LaTeX 写论文、Zotero 管文献，Git / GitHub 做版本管理。\n\n不写代码的时候，我听音乐、一个人去旅行，或找一家安静的咖啡馆坐一下午。',
  avatar: '/static/blogs/img/avatar.jpg',
  signature: 'What the model misses is where I look.',
  about_site: '',
  about_tags: '深夜写作者,冬日情结,季节记忆,念旧但向前,音乐爱好者,softspot,Sullyoonism',
  about_me: '',
  hobbies: '',
  recent: '',
  mood: '',
};

export async function getSiteProfile(): Promise<SiteProfile> {
  if (!hasSupabase) return DEFAULT_SITE_PROFILE;
  const { data, error } = await supabase!.from('site_profile').select('*').eq('id', 1).maybeSingle();
  if (error || !data) return DEFAULT_SITE_PROFILE;
  return {
    id: data.id,
    title: data.title || '',
    body: data.body || '',
    avatar: data.avatar || '/static/blogs/img/avatar.jpg',
    signature: data.signature || '',
    about_site: data.about_site || '',
    about_tags: data.about_tags || '',
    about_me: data.about_me || '',
    hobbies: data.hobbies || '',
    recent: data.recent || '',
    mood: data.mood || '',
  };
}

export async function saveSiteProfile(p: Partial<SiteProfile>): Promise<boolean> {
  if (!hasSupabase) return false;
  const row: Record<string, unknown> = { id: 1, updated_at: new Date().toISOString() };
  if (p.title !== undefined) row.title = p.title;
  if (p.body !== undefined) row.body = p.body;
  if (p.avatar !== undefined) row.avatar = p.avatar;
  if (p.signature !== undefined) row.signature = p.signature;
  if (p.about_site !== undefined) row.about_site = p.about_site;
  if (p.about_tags !== undefined) row.about_tags = p.about_tags;
  if (p.about_me !== undefined) row.about_me = p.about_me;
  if (p.hobbies !== undefined) row.hobbies = p.hobbies;
  if (p.recent !== undefined) row.recent = p.recent;
  if (p.mood !== undefined) row.mood = p.mood;
  const { error } = await supabase!.from('site_profile').upsert(row);
  return !error;
}

// ===== 教育经历（增删改）=====
export async function upsertEducation(e: Partial<Education> & { id?: number }): Promise<boolean> {
  if (!hasSupabase) return false;
  const row = {
    school: e.school || '',
    college: e.college || '',
    major: e.major || '',
    degree: e.degree || '',
    start_date: e.start_date || '',
    end_date: e.end_date || '',
    description: e.description || '',
    order: e.order ?? 0,
  };
  if (e.id) {
    const { error } = await supabase!.from('educations').update(row).eq('id', e.id);
    return !error;
  }
  const { error } = await supabase!.from('educations').insert(row);
  return !error;
}

export async function deleteEducation(id: number): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('educations').delete().eq('id', id);
  return !error;
}

// ===== 相册动态（朋友圈风格）=====
export async function getAlbumCategories(): Promise<AlbumCategory[]> {
  if (!hasSupabase) return [];
  try {
    const { data, error } = await supabase!
      .from('album_categories')
      .select('*')
      .order('order', { ascending: false });
    return (data as AlbumCategory[]) || [];
  } catch (err) {
    console.error('getAlbumCategories 失败:', err);
    return [];
  }
}

export async function addAlbumCategory(name: string): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('album_categories').insert({ name });
  return !error;
}

export async function deleteAlbumCategory(id: number): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('album_categories').delete().eq('id', id);
  return !error;
}

export async function getAlbumPosts(): Promise<AlbumPost[]> {
  if (!hasSupabase) return [];
  try {
    const { data: posts, error } = await supabase!
      .from('album_posts')
      .select('*, album_photos(*), album_categories(name)')
      .order('created_at', { ascending: false });
    if (error || !posts) return [];
    return (posts as any[])
      .map((p) => ({
        id: p.id,
        caption: p.caption || '',
        category_id: p.category_id ?? null,
        category_name: p.album_categories?.name || '未分类',
        location: p.location || '',
        date_taken: p.date_taken || '',
        created_at: p.created_at,
        photos: (p.album_photos || [])
          .map((ph: any) => ({ id: ph.id, image: ph.image, sort_order: ph.sort_order ?? 0 }))
          .sort((a: any, b: any) => a.sort_order - b.sort_order),
      }))
      // 按拍摄日期倒序（最新在前）；日期格式为 YYYY.MM.DD，字符串倒序即时间倒序
      .sort((a: any, b: any) => (b.date_taken || '').localeCompare(a.date_taken || ''));
  } catch (err) {
    console.error('getAlbumPosts 失败:', err);
    return [];
  }
}

export async function getAlbumPost(id: number): Promise<AlbumPost | null> {
  if (!hasSupabase) return null;
  const { data: p, error } = await supabase!
    .from('album_posts')
    .select('*, album_photos(*), album_categories(name)')
    .eq('id', id)
    .single();
  if (error || !p) return null;
  return {
    id: p.id,
    caption: p.caption || '',
    category_id: p.category_id ?? null,
    category_name: p.album_categories?.name || '未分类',
    location: p.location || '',
    date_taken: p.date_taken || '',
    created_at: p.created_at,
    photos: (p.album_photos || [])
      .map((ph: any) => ({ id: ph.id, image: ph.image, sort_order: ph.sort_order ?? 0 }))
      .sort((a: any, b: any) => a.sort_order - b.sort_order),
  };
}

// 主页最新影像：每个分类各取最新动态的第一张图
export async function getAlbumHomeCards(): Promise<AlbumCategory[]> {
  if (!hasSupabase) return [];
  const cats = await getAlbumCategories();
  const posts = await getAlbumPosts();
  return cats.map((c) => {
    const matched = posts.filter((p) => p.category_id === c.id);
    return {
      ...c,
      cards: matched.map((p) => ({
        id: p.id,
        cover: p.photos[0]?.image || '',
        caption: p.caption,
        count: p.photos.length,
        date_taken: p.date_taken,
        location: p.location,
      })),
    } as AlbumCategory & { cards: any[] };
  });
}

// 创建一条动态（含多张图）
export async function createAlbumPost(p: {
  caption: string;
  category_id: number | null;
  location: string;
  date_taken: string;
  images: string[];
}): Promise<boolean> {
  if (!hasSupabase) return false;
  try {
    const { data: post, error: e1 } = await supabase!
      .from('album_posts')
      .insert({
        caption: p.caption,
        category_id: p.category_id,
        location: p.location,
        date_taken: p.date_taken,
      })
      .select('id')
      .single();
    if (e1 || !post) return false;

    const rows = p.images.map((image, i) => ({ post_id: post.id, image, sort_order: i }));
    if (rows.length) {
      const { error: e2 } = await supabase!.from('album_photos').insert(rows);
      if (e2) {
        // 回滚：删掉已建的空动态
        await supabase!.from('album_posts').delete().eq('id', post.id);
        return false;
      }
    }
    return true;
  } catch (err) {
    console.error('createAlbumPost 失败:', err);
    return false;
  }
}

// 更新一条动态（重写文案与图）
export async function updateAlbumPost(
  id: number,
  p: { caption: string; category_id: number | null; location: string; date_taken: string; images: string[] }
): Promise<boolean> {
  if (!hasSupabase) return false;
  try {
    const { error: e1 } = await supabase!
      .from('album_posts')
      .update({ caption: p.caption, category_id: p.category_id, location: p.location, date_taken: p.date_taken })
      .eq('id', id);
    if (e1) return false;

    // 删除旧图，重插
    await supabase!.from('album_photos').delete().eq('post_id', id);
    const rows = p.images.map((image, i) => ({ post_id: id, image, sort_order: i }));
    if (rows.length) {
      const { error: e2 } = await supabase!.from('album_photos').insert(rows);
      if (e2) return false;
    }
    return true;
  } catch (err) {
    console.error('updateAlbumPost 失败:', err);
    return false;
  }
}

export async function deleteAlbumPost(id: number): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('album_posts').delete().eq('id', id);
  return !error;
}

// ===== 阅读统计（管理员查看读者停留时长）=====
export type ReadingStat = {
  post_id: number;
  title: string;
  count: number;
  avg_seconds: number;
  total_seconds: number;
};

// 上报一次阅读停留（读者离开文章时调用，匿名写入）
export async function recordReading(postId: number, seconds: number): Promise<boolean> {
  if (!hasSupabase) return false;
  // 忽略过短（<3秒，可能是误触/机器人）和异常长的记录
  const s = Math.round(seconds);
  if (s < 3 || s > 3600 * 12) return false;
  try {
    const { error } = await supabase!.from('reading_stats').insert({ post_id: postId, seconds: s });
    return !error;
  } catch (err) {
    console.error('recordReading 失败:', err);
    return false;
  }
}

// 获取所有文章的阅读统计汇总（每篇：次数、平均停留、总时长）
export async function getReadingStats(): Promise<ReadingStat[]> {
  if (!hasSupabase) return [];
  try {
    const { data, error } = await supabase!
      .from('reading_stats')
      .select('post_id, seconds, posts(title)');
    if (error || !data) return [];
    const map = new Map<number, { title: string; count: number; total: number }>();
    for (const row of data as any[]) {
      const pid = row.post_id as number;
      const sec = row.seconds as number;
      const title = row.posts?.title ?? '';
      const cur = map.get(pid) ?? { title, count: 0, total: 0 };
      cur.count += 1;
      cur.total += sec;
      if (!cur.title && title) cur.title = title;
      map.set(pid, cur);
    }
    return Array.from(map.entries()).map(([post_id, v]) => ({
      post_id,
      title: v.title || `文章 #${post_id}`,
      count: v.count,
      avg_seconds: Math.round(v.total / v.count),
      total_seconds: v.total,
    }));
  } catch (err) {
    console.error('getReadingStats 失败:', err);
    return [];
  }
}

// ===== 版本更新记录（changelogs）=====
export async function getChangelogs(): Promise<Changelog[]> {
  if (!hasSupabase) return [];
  try {
    const { data, error } = await supabase!.from('changelogs').select('*').order('date', { ascending: false });
    return (data as Changelog[]) || [];
  } catch (err) {
    console.error('getChangelogs 失败:', err);
    return [];
  }
}

export async function getLatestChangelog(): Promise<Changelog | null> {
  if (!hasSupabase) return null;
  try {
    const { data, error } = await supabase!
      .from('changelogs')
      .select('*')
      .order('date', { ascending: false })
      .order('id', { ascending: false })
      .limit(1)
      .maybeSingle();
    return (data as Changelog) || null;
  } catch (err) {
    console.error('getLatestChangelog 失败:', err);
    return null;
  }
}

export async function upsertChangelog(c: Partial<Changelog> & { id?: number }): Promise<boolean> {
  if (!hasSupabase) return false;
  const row = { version: c.version || '', title: c.title || '', date: c.date || '', body: c.body || '', admin_note: c.admin_note || '' };
  if (c.id) {
    const { error } = await supabase!.from('changelogs').update(row).eq('id', c.id);
    return !error;
  }
  const { error } = await supabase!.from('changelogs').insert(row);
  return !error;
}

export async function deleteChangelog(id: number): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('changelogs').delete().eq('id', id);
  return !error;
}

// ===== 个性化收藏（书斋 / 片单 / 歌单 / 心动墙 / 足迹 / 追剧）=====
export async function getCollections(type?: string): Promise<CollectionItem[]> {
  if (!hasSupabase) return [];
  try {
    let q = supabase!.from('collections').select('*').order('order', { ascending: false }).order('id', { ascending: false });
    if (type) q = q.eq('type', type);
    const { data, error } = await q;
    if (error) {
      console.error('读取收藏失败:', error.code);
      return [];
    }
    return (data as CollectionItem[]) || [];
  } catch (err) {
    console.error('getCollections 失败:', err);
    return [];
  }
}

export async function upsertCollection(item: Partial<CollectionItem> & { id?: number }): Promise<boolean> {
  if (!hasSupabase) return false;
  const row = {
    type: item.type || 'book',
    title: item.title || '',
    subtitle: item.subtitle || '',
    category: item.category || '',
    note: item.note || '',
    cover: item.cover || '',
    link: item.link || '',
    rating: item.rating || '',
    order: item.order ?? 0,
  };
  if (item.id) {
    const { error } = await supabase!.from('collections').update(row).eq('id', item.id);
    return !error;
  }
  const { error } = await supabase!.from('collections').insert(row);
  return !error;
}

export async function deleteCollection(id: number): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('collections').delete().eq('id', id);
  return !error;
}

// ===== 友链 =====
export async function getFriendLinks(approvedOnly = true): Promise<FriendLink[]> {
  if (!hasSupabase) return [];
  try {
    let q = supabase!.from('friend_links').select('*').order('id', { ascending: true });
    if (approvedOnly) q = q.eq('status', 'approved');
    const { data, error } = await q;
    return (data as FriendLink[]) || [];
  } catch (err) {
    console.error('getFriendLinks 失败:', err);
    return [];
  }
}

export async function addFriendLink(l: { name: string; url: string; descr: string; avatar: string }): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('friend_links').insert({
    name: l.name,
    url: l.url,
    descr: l.descr,
    avatar: l.avatar,
    status: 'pending',
  });
  return !error;
}

export async function setFriendLinkStatus(id: number, status: 'approved' | 'pending'): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('friend_links').update({ status }).eq('id', id);
  return !error;
}

export async function deleteFriendLink(id: number): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('friend_links').delete().eq('id', id);
  return !error;
}

// ===== 归档（按年份分组）=====
export type ArchiveGroup = { year: string; posts: Post[] };

export async function getArchive(): Promise<ArchiveGroup[]> {
  const posts = await getPosts();
  const map = new Map<string, Post[]>();
  for (const p of posts) {
    const y = (p.date_added || '').trim().slice(0, 4) || '未知';
    if (!map.has(y)) map.set(y, []);
    map.get(y)!.push(p);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([year, list]) => ({ year, posts: list }));
}

// ===== 公开站点统计 =====
export async function getPublicStats() {
  const posts = await getPosts();
  const totalPosts = posts.length;
  const totalWords = posts.reduce((s, p) => s + (p.text ? p.text.length : 0), 0);
  let totalMessages = 0;
  if (hasSupabase) {
    try {
      const { count } = await supabase!.from('messages').select('*', { count: 'exact', head: true }).eq('private', false);
      totalMessages = count ?? 0;
    } catch (err) {}
  }
  // 建站天数：从最早一篇文章算起
  let siteDays = 0;
  if (posts.length) {
    const earliest = posts.map((p) => (p.date_added || '').trim().slice(0, 10)).filter(Boolean).sort()[0];
    if (earliest) {
      const diff = Date.now() - new Date(earliest).getTime();
      siteDays = Math.max(0, Math.floor(diff / 86400000));
    }
  }
  // 累计阅读时长（秒）：从 reading_stats 求和
  let totalReadSeconds = 0;
  if (hasSupabase) {
    try {
      const { data } = await supabase!.from('reading_stats').select('seconds');
      totalReadSeconds = ((data as any[]) || []).reduce((s, r) => s + (r.seconds || 0), 0);
    } catch (err) {}
  }
  return { totalPosts, totalWords, totalMessages, siteDays, totalReadSeconds };
}
