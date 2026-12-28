-- ===== 关于我页面扩展（site_profile 加字段）=====
-- 执行时间：2026-12-28
-- 说明：为"关于我"页面扩展可编辑字段，全部增量，不影响已有数据。

alter table site_profile add column if not exists avatar text not null default '/static/blogs/img/avatar.jpg';
alter table site_profile add column if not exists signature text not null default '';
alter table site_profile add column if not exists about_site text not null default '';
alter table site_profile add column if not exists about_tags text not null default '';
alter table site_profile add column if not exists about_me text not null default '';
alter table site_profile add column if not exists hobbies text not null default '';
alter table site_profile add column if not exists recent text not null default '';
alter table site_profile add column if not exists mood text not null default '';

-- 填入新的"此刻的我"贴纸标签（替换旧的量化金融技术标签）
update site_profile
set about_tags = '深夜写作者,冬日情结,季节记忆,念旧但向前,音乐爱好者,softspot,Sullyoonism'
where id = 1 and coalesce(about_tags, '') = '';
