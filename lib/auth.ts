'use client';

// 浏览器端 Supabase 认证辅助
import { supabase, hasSupabase } from './supabase';

export async function signIn(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
  if (!hasSupabase || !supabase) return { ok: false, error: '未配置 Supabase' };
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function signUp(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
  if (!hasSupabase || !supabase) return { ok: false, error: '未配置 Supabase' };
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function signOut(): Promise<void> {
  if (!hasSupabase || !supabase) return;
  await supabase.auth.signOut();
}

export async function getSessionUser() {
  if (!hasSupabase || !supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user;
}
