// Supabase Storage 图片上传封装
// 上传到 blog-images 桶，返回公开 URL
import { supabase, hasSupabase } from './supabase';

const BUCKET = 'blog-images';

// 上传图片到 Storage，返回公开 URL（失败返回 null）
export async function uploadImage(
  file: File,
  folder: string = 'posts'
): Promise<string | null> {
  if (!hasSupabase || !supabase) return null;

  // 生成唯一文件名，避免同名覆盖
  const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
  const safeExt = ext ? '.' + ext : '';
  const stamp = Date.now();
  const rand = Math.random().toString(36).slice(2, 8);
  const path = `${folder}/${stamp}-${rand}${safeExt}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { cacheControl: '3600', upsert: false });

  if (error) {
    console.error('上传图片失败:', error.message);
    return null;
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data?.publicUrl || null;
}

// 从 Storage 删除图片（按公开 URL 反推路径）
export async function deleteImage(publicUrl: string): Promise<boolean> {
  if (!hasSupabase || !supabase) return false;
  const marker = `/public/${BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return false;
  const path = publicUrl.slice(idx + marker.length);
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  return !error;
}
