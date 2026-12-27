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

export async function getPosts(limit?: number): Promise<Post[]> {
  let posts: any[];
  if (!hasSupabase) {
    posts = seed.posts as any[];
  } else {
    let q = supabase!.from('posts').select('*').order('date_added', { ascending: false });
    if (limit) q = q.limit(limit);
    const { data, error } = await q;
    posts = (data as any[]) || [];
  }
  if (limit) posts = posts.slice(0, limit);
  return posts.map(attachCategory);
}

export async function getPost(id: number): Promise<Post | null> {
  let post: any;
  if (!hasSupabase) {
    post = (seed.posts as any[]).find((p) => p.id === id) || null;
  } else {
    const { data, error } = await supabase!.from('posts').select('*').eq('id', id).single();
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
  let photos: any[];
  if (!hasSupabase) {
    photos = seed.photos as any[];
  } else {
    let q = supabase!.from('photos').select('*').order('order', { ascending: false });
    if (limit) q = q.limit(limit);
    const { data, error } = await q;
    photos = (data as Photo[]) || [];
  }
  if (limit) photos = photos.slice(0, limit);
  return photos;
}

export async function getMessages(showPrivate: boolean = false): Promise<Message[]> {
  if (!hasSupabase) return [];
  let q = supabase!.from('messages').select('*').order('created_at', { ascending: false });
  // 普通访客只看公开留言；博主登录后传 true 看全部
  if (!showPrivate) q = q.eq('private', false);
  const { data, error } = await q;
  return (data as Message[]) || [];
}

export async function addMessage(m: { name: string; contact: string; message: string; private: boolean; parent_id?: number | null }): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('messages').insert({
    name: m.name,
    contact: m.contact,
    message: m.message,
    private: m.private,
    parent_id: m.parent_id ?? null,
  });
  return !error;
}

export async function deleteMessage(id: number): Promise<boolean> {
  if (!hasSupabase) return false;
  const { error } = await supabase!.from('messages').delete().eq('id', id);
  return !error;
}

// 统计
export async function getStats() {
  const posts = await getPosts();
  const totalPosts = posts.length;
  const totalWords = posts.reduce((s, p) => s + (p.text ? p.text.length : 0), 0);
  const photos = await getPhotos();
  return { totalPosts, totalWords, photosCount: photos.length, papersCount: 2 };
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
